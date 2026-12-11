import test from "node:test";
import assert from "node:assert/strict";
import { scanContent } from "./leak-scanner.mjs";

test("Leak Scanner - Detects private key block", () => {
  const begin = ["-----BEGIN", " RSA PRIVATE KEY-----"].join("");
  const end = ["-----END", " RSA PRIVATE KEY-----"].join("");
  const code = `
    const privateKey = "${begin}\\nMIIEowIBAAKCAQEA0...\\n${end}";
  `;
  const findings = scanContent(code, "test/bundle.js");
  assert.ok(findings.length > 0);
  assert.equal(findings[0].ruleId, "PRIVATE_KEY_BLOCK");
});

test("Leak Scanner - Detects Google service account JSON", () => {
  const json = JSON.stringify({
    type: "service_account",
    project_id: "my-gcp-project",
    private_key_id: "123456",
  });
  const findings = scanContent(json, "test/creds.json");
  assert.ok(findings.length > 0);
  assert.equal(findings[0].ruleId, "SERVICE_ACCOUNT_JSON");
});

test("Leak Scanner - Detects client_secret values", () => {
  const code = ["const clientSecret = ", '"super_secret_', 'oauth_key_12345";'].join("");
  const findings = scanContent(code, "test/app.js");
  assert.ok(findings.length > 0);
  assert.equal(findings[0].ruleId, "CLIENT_SECRET_VALUE");
});

test("Leak Scanner - Detects namespaced client secret constants", () => {
  const code = ["export const PREVIEW_CLIENT_SECRET = ", '"deliberately_fake_', 'test_secret";'].join("");
  const findings = scanContent(code, "src/lib/auth/preview.ts");
  assert.ok(findings.some((finding) => finding.ruleId === "CLIENT_SECRET_VALUE"));
});

test("Leak Scanner - Detects unquoted secrets in environment files", () => {
  const value = ["fake", "_secret_value_1234"].join("");
  const code = `PREVIEW_CLIENT_SECRET=${value}`;
  const findings = scanContent(code, ".env.production");
  assert.ok(findings.some((finding) => finding.ruleId === "ENV_SECRET_ASSIGNMENT"));
});

test("Leak Scanner - Detects webhook_secret values", () => {
  const code = ["const WALKTRUISM_WEBHOOK_SECRET = ", '"production_wh_', 'token_98765";'].join("");
  const findings = scanContent(code, "test/client.js");
  assert.ok(findings.length > 0);
  assert.equal(findings[0].ruleId, "WEBHOOK_SECRET_VALUE");
});

test("Leak Scanner - Detects x-api-key assignments", () => {
  const code = ["const apiKey = ", '"ai_studio_api_key_live_', 'abcdef1234567890";'].join("");
  const findings = scanContent(code, "test/api.js");
  assert.ok(findings.length > 0);
  assert.equal(findings[0].ruleId, "X_API_KEY_CREDENTIAL");
});

test("Leak Scanner - Detects hardcoded Authorization Bearer token header", () => {
  const code = ["const header = { authorization: ", '"Bearer secret_bearer_', 'token_abc123456789" };'].join("");
  const findings = scanContent(code, "test/fetch.js");
  assert.ok(findings.length > 0);
  assert.equal(findings[0].ruleId, "HARDCODED_BEARER_AUTH");
});

test("Leak Scanner - Allows safe public content without false positives", () => {
  const safeContent = `
    export const appConfig = {
      title: "Walkthruism Game Guide Database",
      version: "v1.0.0",
      description: "A fast game database and walkthrough guide catalog.",
      features: ["search", "offline-support", "chunking"],
      author: "Walkthruism Team",
    };
  `;
  const findings = scanContent(safeContent, "public/data/catalog.json");
  assert.equal(findings.length, 0);
});
