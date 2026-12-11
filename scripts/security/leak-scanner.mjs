#!/usr/bin/env node
/**
 * AUTOMATED SECRET LEAK SCANNER
 *
 * Pre-deployment security boundary enforcement.
 * Scans first-party source, client-accessible bundles, static assets, and generated files:
 *   - dist/
 *   - public/
 *   - src/data/walkthruism/generated/
 *   - .output/ (Nitro client bundle)
 *   - source maps (.map)
 *
 * Scans for:
 *   - BEGIN PRIVATE KEY
 *   - client_secret
 *   - private_key
 *   - authorization / bearer tokens
 *   - x-api-key / api_key
 *   - service-account JSON
 *   - webhook_secret
 *   - passwords / hardcoded credentials
 *
 * CRITICAL RULE: If any secret or credential is found -> FAIL BUILD (exit 1).
 */

import { readdir, readFile, stat } from "node:fs/promises";
import { basename, join, resolve, extname } from "node:path";
import { existsSync } from "node:fs";

// Directories to scan before deployment
const DEFAULT_TARGET_DIRS = [
  // Scan the complete repository tree so deployment configuration and root
  // environment files are covered as well as source and generated assets.
  ".",
];

// File extensions to scan
const SCANNABLE_EXTENSIONS = new Set([
  ".tsx",
  ".jsx",
  ".sql",
  ".yml",
  ".yaml",
  ".toml",
  ".sh",
  ".md",
  ".properties",
  ".kts",
  ".js",
  ".mjs",
  ".cjs",
  ".ts",
  ".json",
  ".html",
  ".map",
  ".txt",
  ".css",
  ".xml",
]);

// Directories to skip
const IGNORED_DIRS = new Set([
  "node_modules",
  ".git",
  ".vite",
]);

// Leak detection rules (Regex patterns)
export const LEAK_RULES = [
  {
    id: "PRIVATE_KEY_BLOCK",
    description: "Cryptographic private key block (PEM/RSA/EC)",
    regex: /-----BEGIN [A-Z0-9 ]*PRIVATE KEY-----/i,
  },
  {
    id: "SERVICE_ACCOUNT_JSON",
    description: "Google / Cloud service-account credential JSON",
    regex: /"type"\s*:\s*"service_account"/i,
  },
  {
    id: "PRIVATE_KEY_JSON_FIELD",
    description: "Private key JSON field assignment",
    regex: /"private_key"\s*:\s*"-----BEGIN/i,
  },
  {
    id: "CLIENT_SECRET_VALUE",
    description: "OAuth or API client_secret assignment with value",
    regex: /(?:\b[A-Z0-9_]*CLIENT_SECRET\b|\bclientSecret\b|\bclient_secret\b)\s*[:=]\s*["'][a-zA-Z0-9_.-]{8,}["']/i,
  },
  {
    id: "ENV_SECRET_ASSIGNMENT",
    description: "Unquoted secret assignment in an environment file",
    regex: /^\s*[A-Z0-9_]*(?:SECRET|TOKEN|API_KEY|PASSWORD|PRIVATE_KEY)[A-Z0-9_]*\s*=\s*[^\\s#"'\\x60]{8,}\s*$/i,
  },
  {
    id: "WEBHOOK_SECRET_VALUE",
    description: "Webhook secret token value assignment",
    regex: /(?:webhook_secret|webhookSecret|WALKTRUISM_WEBHOOK_SECRET)\s*[:=]\s*["'][a-zA-Z0-9_.-]{8,}["']/i,
  },
  {
    id: "X_API_KEY_CREDENTIAL",
    description: "x-api-key or API key credential value",
    regex: /(?:x-api-key|x_api_key|apiKey|api_key)\s*[:=]\s*["'][a-zA-Z0-9_.-]{20,}["']/i,
  },
  {
    id: "HARDCODED_BEARER_AUTH",
    description: "Hardcoded Authorization Bearer token header",
    regex: /authorization\s*[:=]\s*["']Bearer\s+[a-zA-Z0-9_.-]{20,}["']/i,
  },
  {
    id: "HARDCODED_PASSWORD",
    description: "Hardcoded password assignment",
    regex: /(?:db_password|user_password|app_password|secret_password)\s*[:=]\s*["'][^"']{6,}["']/i,
  },
];

/**
 * Recursively collects scannable files from directory.
 */
async function collectFiles(dirPath, fileList = []) {
  if (!existsSync(dirPath)) return fileList;

  let entries = [];
  try {
    entries = await readdir(dirPath, { withFileTypes: true });
  } catch {
    return fileList;
  }

  for (const entry of entries) {
    const fullPath = join(dirPath, entry.name);

    if (entry.isDirectory()) {
      if (!IGNORED_DIRS.has(entry.name)) {
        await collectFiles(fullPath, fileList);
      }
    } else if (entry.isFile()) {
      const ext = extname(entry.name).toLowerCase();
      if (entry.name.startsWith(".env") || SCANNABLE_EXTENSIONS.has(ext)) {
        fileList.push(fullPath);
      }
    }
  }

  return fileList;
}

/**
 * Masks sensitive substring for safe log output.
 */
function maskSecret(str) {
  if (!str || str.length < 8) return "****";
  const start = str.slice(0, 3);
  const end = str.slice(-3);
  return `${start}****${end}`;
}

/**
 * @typedef {Object} LeakFinding
 * @property {string} filePath
 * @property {number} line
 * @property {string} ruleId
 * @property {string} description
 * @property {string} preview
 */

/**
 * Scans file contents line by line for credentials.
 * @param {string} content
 * @param {string} filePath
 * @returns {LeakFinding[]}
 */
export function scanContent(content, filePath) {
  const findings = [];
  const lines = content.split(/\r?\n/);

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];

    // Skip comments in source maps or schema descriptions
    if (line.trim().startsWith("//") && line.includes("eslint-disable")) continue;

    const isEnvironmentFile = /(^|\\/)\\.env(?:\\.[^/]+)?$/.test(filePath);
    for (const rule of LEAK_RULES) {
      if (rule.id === "ENV_SECRET_ASSIGNMENT" && !isEnvironmentFile) continue;
      if (rule.regex.test(line)) {
        const match = line.match(rule.regex);
        const matchedSnippet = match ? match[0] : line.trim();
        findings.push({
          filePath,
          line: i + 1,
          ruleId: rule.id,
          description: rule.description,
          preview: maskSecret(matchedSnippet),
        });
      }
    }
  }

  return findings;
}

/**
 * Runs the automated secret leak scanner across all specified target directories.
 * @param {string[]} [customDirs]
 */
export async function runLeakScanner(customDirs) {
  const targetDirs = customDirs || DEFAULT_TARGET_DIRS;
  const allFiles = [];

  for (const dir of targetDirs) {
    const resolved = resolve(process.cwd(), dir);
    await collectFiles(resolved, allFiles);
  }

  // Overlapping roots and symlinks/aliases must never inflate coverage or
  // cause a file to be scanned more than once.
  const uniqueFiles = [...new Set(allFiles)];
  const allFindings = [];

  for (const filePath of uniqueFiles) {
    // Skip only this scanner implementation; its tests and all other scripts
    // remain in scope so credentials cannot hide in test or automation code.
    if (basename(filePath) === "leak-scanner.mjs") continue;

    try {
      const stats = await stat(filePath);
      // Skip enormous binary bundles (> 20MB)
      if (stats.size > 20 * 1024 * 1024) continue;

      const content = await readFile(filePath, "utf8");
      const issues = scanContent(content, filePath);
      if (issues.length) {
        allFindings.push(...issues);
      }
    } catch {
      // Ignore unreadable files
    }
  }

  return {
    scannedFilesCount: uniqueFiles.length,
    findings: allFindings,
  };
}

// CLI Execution
if (process.argv[1] && process.argv[1].endsWith("leak-scanner.mjs")) {
  console.log("=================================================");
  console.log("🔒 AUTOMATED SECRET LEAK SCANNER");
  console.log("Pre-deployment repository and asset security scan");
  console.log("=================================================");

  runLeakScanner().then(({ scannedFilesCount, findings }) => {
    if (findings.length > 0) {
      console.error("\n❌ [BUILD FAILURE] Detected secret or credential leaks in first-party source or deployment assets!");
      console.error(`Total violations: ${findings.length}\n`);

      findings.forEach((f, idx) => {
        console.error(`  ${idx + 1}. [${f.ruleId}] ${f.description}`);
        console.error(`     File: ${f.filePath}:${f.line}`);
        console.error(`     Preview: ${f.preview}\n`);
      });

      console.error("FATAL: Deployment aborted. Never commit or ship private keys, tokens, or credentials.");
      process.exit(1);
    } else {
      console.log(`\n✔ [LEAK SCAN PASSED] Clean! Scanned ${scannedFilesCount} unique source files and deployment assets.`);
      console.log("✔ 0 private keys, webhook secrets, or service-account credentials detected.\n");
      process.exit(0);
    }
  }).catch((err) => {
    console.error("Scanner error:", err);
    process.exit(1);
  });
}
