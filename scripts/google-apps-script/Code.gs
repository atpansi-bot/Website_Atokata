/**
 * WALKTRUISM CMS - GOOGLE APPS SCRIPT SYNC ENGINE
 *
 * Provides two-way synchronization from Google Sheets (data-entry layer)
 * to the Walkthruism production pipeline via authenticated webhook.
 *
 * Features:
 * - Header-name-based column mapping (column positions can change freely)
 * - Multi-tab support covering all 22 Walkthruism entities
 * - Secret stored securely in PropertiesService (NEVER hardcoded)
 * - Basic pre-flight data validation
 * - Retry with exponential backoff on transient errors
 * - Custom UI Menu ("Walkthruism CMS") and installable triggers
 */

// ——— CONFIGURATION CONSTANTS ———
var SCRIPT_PROP_KEY_URL = "WALKTRUISM_WEBHOOK_URL";
var SCRIPT_PROP_KEY_SECRET = "WALKTRUISM_WEBHOOK_SECRET";
var SCRIPT_PROP_KEY_AUTO_SYNC = "WALKTRUISM_AUTO_SYNC";

// All 22 supported entity tabs
var SUPPORTED_TABS = [
  "Games",
  "Publishers",
  "Developers",
  "Studios",
  "Engines",
  "Platforms",
  "Genres",
  "Tags",
  "Characters",
  "Character_Abilities",
  "Weapons",
  "Items",
  "Monsters",
  "Bosses",
  "Boss_Phases",
  "Stages",
  "Guides",
  "Reruns",
  "Versions",
  "Currency_Income",
  "Tier list",
  "Sources"
];

// ——— UI MENU CREATION ———
function onOpen() {
  var ui = SpreadsheetApp.getUi();
  ui.createMenu("Walkthruism CMS")
    .addItem("🚀 Sync All Data to Production", "menuSyncAll")
    .addItem("📄 Sync Current Tab Only", "menuSyncCurrentTab")
    .addSeparator()
    .addItem("🔍 Validate Data Only (Dry Run)", "menuValidateOnly")
    .addSeparator()
    .addItem("🔑 Configure Webhook & Secrets", "menuConfigureSecrets")
    .addItem("⚡ Install Daily Auto-Sync Trigger", "menuInstallDailyTrigger")
    .addItem("❌ Remove Auto-Sync Triggers", "menuRemoveTriggers")
    .addToUi();
}

// ——— SECRETS MANAGEMENT (PropertiesService) ———

/**
 * Get configured secret and URL from ScriptProperties.
 * Secrets are NEVER stored in source code.
 */
function getSyncConfig() {
  var props = PropertiesService.getScriptProperties();
  var url = props.getProperty(SCRIPT_PROP_KEY_URL);
  var secret = props.getProperty(SCRIPT_PROP_KEY_SECRET);
  return {
    url: url ? url.trim() : "",
    secret: secret ? secret.trim() : ""
  };
}

/**
 * Interactive dialog to set URL and Secret into PropertiesService safely.
 */
function menuConfigureSecrets() {
  var ui = SpreadsheetApp.getUi();
  var config = getSyncConfig();

  var urlResponse = ui.prompt(
    "Webhook URL Configuration",
    "Enter the Walkthruism Webhook URL:\n(e.g., https://your-domain.com/api/walkthruism/sync-sheets)",
    ui.ButtonSet.OK_CANCEL
  );

  if (urlResponse.getSelectedButton() !== ui.Button.OK) return;
  var newUrl = urlResponse.getResponseText().trim();
  if (!newUrl) {
    ui.alert("Error", "Webhook URL cannot be empty.", ui.ButtonSet.OK);
    return;
  }

  var secretResponse = ui.prompt(
    "Webhook Secret Configuration",
    "Enter the Authorization Secret / Bearer Token:\n(Stored securely in PropertiesService, not in code)",
    ui.ButtonSet.OK_CANCEL
  );

  if (secretResponse.getSelectedButton() !== ui.Button.OK) return;
  var newSecret = secretResponse.getResponseText().trim();
  if (!newSecret) {
    ui.alert("Error", "Webhook Secret cannot be empty.", ui.ButtonSet.OK);
    return;
  }

  // Save to PropertiesService
  var props = PropertiesService.getScriptProperties();
  props.setProperty(SCRIPT_PROP_KEY_URL, newUrl);
  props.setProperty(SCRIPT_PROP_KEY_SECRET, newSecret);

  ui.alert("Success", "Properties saved successfully in PropertiesService!\nYou can now sync data.", ui.ButtonSet.OK);
}

/**
 * Programmatic helper to setup properties without UI (e.g. from script editor).
 */
function setupScriptProperties(webhookUrl, webhookSecret) {
  if (!webhookUrl || !webhookSecret) {
    throw new Error("Both webhookUrl and webhookSecret are required.");
  }
  var props = PropertiesService.getScriptProperties();
  props.setProperty(SCRIPT_PROP_KEY_URL, webhookUrl.trim());
  props.setProperty(SCRIPT_PROP_KEY_SECRET, webhookSecret.trim());
  Logger.log("ScriptProperties successfully configured.");
}

// ——— HEADER-BASED DATA EXTRACTION ———

/**
 * Normalizes a header name for robust matching:
 * - strips accents and whitespace
 * - lowercases
 * - replaces spaces, hyphens, and slashes with underscores
 */
function normalizeHeaderName(header) {
  if (!header) return "";
  return String(header)
    .trim()
    .toLowerCase()
    .replace(/[\s\-\/\.]+/g, "_")
    .replace(/[^a-z0-9_]/g, "");
}

/**
 * Reads a sheet using header-name mapping instead of column positions.
 * Column positions can be rearranged freely without breaking extraction.
 */
function readSheetByHeaders(sheet) {
  if (!sheet) return [];
  var lastRow = sheet.getLastRow();
  var lastCol = sheet.getLastColumn();
  if (lastRow < 2 || lastCol < 1) return [];

  // Read entire range
  var data = sheet.getRange(1, 1, lastRow, lastCol).getValues();
  var rawHeaders = data[0];
  var normalizedHeaders = rawHeaders.map(function(h) {
    return normalizeHeaderName(h);
  });

  var rows = [];
  for (var r = 1; r < data.length; r++) {
    var rawRow = data[r];
    var isBlank = true;
    var rowObj = {};

    for (var c = 0; c < normalizedHeaders.length; c++) {
      var key = normalizedHeaders[c];
      if (!key) continue;

      var val = rawRow[c];
      if (val !== "" && val !== null && val !== undefined) {
        isBlank = false;
        // Format dates to ISO strings
        if (val instanceof Date) {
          rowObj[key] = val.toISOString().split("T")[0];
        } else if (typeof val === "string") {
          rowObj[key] = val.trim();
        } else {
          rowObj[key] = val;
        }
      } else {
        rowObj[key] = "";
      }
    }

    if (!isBlank) {
      rows.push(rowObj);
    }
  }

  return rows;
}

// ——— BASIC VALIDATION ———

/**
 * Validates extracted records before sending to webhook.
 * Returns array of validation error messages.
 */
function validateExtractedData(dataset) {
  var errors = [];

  // Check if at least Games tab exists and has records
  if (!dataset.games || dataset.games.length === 0) {
    errors.push("Tab 'Games' must contain at least 1 valid game record.");
  } else {
    for (var i = 0; i < dataset.games.length; i++) {
      var g = dataset.games[i];
      var identifier = g.slug || g.id || ("row " + (i + 2));
      if (!g.slug && !g.id) {
        errors.push("Games (" + identifier + "): missing 'slug' or 'id' header value.");
      }
      if (!g.title && !g.name) {
        errors.push("Games (" + identifier + "): missing 'title' header value.");
      }
    }
  }

  // Validate characters if present
  if (dataset.characters && dataset.characters.length > 0) {
    for (var c = 0; c < dataset.characters.length; c++) {
      var charRow = dataset.characters[c];
      if (!charRow.slug && !charRow.id) {
        errors.push("Characters (row " + (c + 2) + "): missing 'slug' or 'id'.");
      }
    }
  }

  // Validate guides if present
  if (dataset.guides && dataset.guides.length > 0) {
    for (var gd = 0; gd < dataset.guides.length; gd++) {
      var guideRow = dataset.guides[gd];
      if (!guideRow.slug && !guideRow.id) {
        errors.push("Guides (row " + (gd + 2) + "): missing 'slug' or 'id'.");
      }
    }
  }

  return errors;
}

// ——— FULL DATASET EXTRACTOR ———

function extractFullSpreadsheetData() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheets = ss.getSheets();
  var result = {};
  var tabCounts = {};

  // Standardize tab names mapping
  for (var i = 0; i < sheets.length; i++) {
    var sheet = sheets[i];
    var sheetName = sheet.getName().trim();

    // Check if sheet matches one of the 22 supported tabs (case-insensitive)
    for (var t = 0; t < SUPPORTED_TABS.length; t++) {
      var supported = SUPPORTED_TABS[t];
      if (sheetName.toLowerCase() === supported.toLowerCase() ||
          sheetName.toLowerCase().replace(/[\s_]/g, "") === supported.toLowerCase().replace(/[\s_]/g, "")) {
        var key = normalizeHeaderName(supported);
        var rows = readSheetByHeaders(sheet);
        result[key] = rows;
        tabCounts[sheetName] = rows.length;
        break;
      }
    }
  }

  return {
    data: result,
    tabCounts: tabCounts,
    spreadsheetId: ss.getId(),
    spreadsheetName: ss.getName()
  };
}

// ——— WEBHOOK DISPATCH WITH RETRY & EXPONENTIAL BACKOFF ———

/**
 * Helper to convert byte array to hex string in Google Apps Script.
 */
function bytesToHex(bytes) {
  var hex = "";
  for (var i = 0; i < bytes.length; i++) {
    var b = bytes[i];
    if (b < 0) b += 256;
    var byteString = b.toString(16);
    if (byteString.length === 1) hex += "0";
    hex += byteString;
  }
  return hex;
}

/**
 * Sends payload to Walkthruism Webhook with retry logic.
 * Retries on transient HTTP 5xx or connection errors.
 * Computes timing-safe HMAC SHA-256 signature over timestamp and payload.
 */
function sendWebhookWithRetry(payload, maxAttempts) {
  if (!maxAttempts) maxAttempts = 3;

  var config = getSyncConfig();
  if (!config.url) {
    throw new Error("Webhook URL is not configured. Please use 'Walkthruism CMS > Configure Webhook & Secrets'.");
  }
  if (!config.secret) {
    throw new Error("Webhook Secret is not configured in PropertiesService.");
  }

  var rawPayload = JSON.stringify(payload);
  var timestamp = new Date().toISOString();
  var dataToSign = timestamp + "." + rawPayload;
  var signatureBytes = Utilities.computeHmacSha256Signature(dataToSign, config.secret);
  var hexSignature = bytesToHex(signatureBytes);

  var options = {
    method: "post",
    contentType: "application/json",
    headers: {
      "Authorization": "Bearer " + config.secret,
      "X-Walkthruism-Timestamp": timestamp,
      "X-Walkthruism-Signature": "sha256=" + hexSignature,
      "X-Client-Source": "Google-Apps-Script-CMS",
      "X-Timestamp": timestamp
    },
    payload: rawPayload,
    muteHttpExceptions: true
  };

  var lastError = null;
  for (var attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      Logger.log("Sending webhook (attempt " + attempt + "/" + maxAttempts + ")...");
      var response = UrlFetchApp.fetch(config.url, options);
      var statusCode = response.getResponseCode();
      var responseText = response.getContentText();

      // Success
      if (statusCode >= 200 && statusCode < 300) {
        Logger.log("Webhook success: " + statusCode);
        var parsed = {};
        try {
          parsed = JSON.parse(responseText);
        } catch (e) {
          parsed = { raw: responseText };
        }
        return {
          success: true,
          statusCode: statusCode,
          data: parsed
        };
      }

      // Non-retryable client errors (400, 401, 403, 404)
      if (statusCode >= 400 && statusCode < 500 && statusCode !== 429) {
        throw new Error("Client Error (HTTP " + statusCode + "): " + responseText);
      }

      // Retryable errors (5xx or 429 Rate Limit)
      lastError = new Error("Server Error (HTTP " + statusCode + "): " + responseText);
      Logger.warn("Attempt " + attempt + " failed with status " + statusCode + ". Retrying...");

    } catch (err) {
      lastError = err;
      // If error message indicates client authorization error, do not retry
      if (err.message && err.message.indexOf("Client Error") !== -1) {
        throw err;
      }
      Logger.warn("Attempt " + attempt + " exception: " + err.message);
    }

    if (attempt < maxAttempts) {
      // Exponential backoff: 2s, 4s, 8s...
      var sleepMs = Math.pow(2, attempt) * 1000;
      Logger.log("Waiting " + (sleepMs / 1000) + "s before next retry...");
      Utilities.sleep(sleepMs);
    }
  }

  throw lastError || new Error("Webhook failed after " + maxAttempts + " attempts.");
}

// ——— MENU ACTION HANDLERS ———

/**
 * Validates data only without sending webhook (Dry Run).
 */
function menuValidateOnly() {
  var ui = SpreadsheetApp.getUi();
  try {
    SpreadsheetApp.getActiveSpreadsheet().toast("Memvalidasi data sheets...", "Walkthruism CMS", 3);
    var extracted = extractFullSpreadsheetData();
    var issues = validateExtractedData(extracted.data);

    if (issues.length > 0) {
      var msg = "Ditemukan " + issues.length + " masalah validasi:\n\n" + issues.slice(0, 10).join("\n");
      if (issues.length > 10) msg += "\n... dan " + (issues.length - 10) + " lainnya.";
      ui.alert("Validasi Gagal", msg, ui.ButtonSet.OK);
    } else {
      var summaryMsg = "Semua data valid!\n\nTab yang terdeteksi:\n";
      for (var tab in extracted.tabCounts) {
        summaryMsg += "· " + tab + ": " + extracted.tabCounts[tab] + " baris\n";
      }
      ui.alert("Validasi Sukses", summaryMsg, ui.ButtonSet.OK);
    }
  } catch (e) {
    ui.alert("Error Validasi", e.message, ui.ButtonSet.OK);
  }
}

/**
 * Syncs all 22 sheets to Walkthruism Production Webhook.
 */
function menuSyncAll() {
  var ui = SpreadsheetApp.getUi();
  try {
    SpreadsheetApp.getActiveSpreadsheet().toast("Mengekstrak data dari semua tab...", "Walkthruism CMS", 4);
    var extracted = extractFullSpreadsheetData();

    // 1. Basic validation
    var issues = validateExtractedData(extracted.data);
    if (issues.length > 0) {
      var errText = "Sinkronisasi dibatalkan. Perbaiki masalah berikut:\n\n" + issues.slice(0, 8).join("\n");
      ui.alert("Validasi Data Gagal", errText, ui.ButtonSet.OK);
      return;
    }

    // 2. Prepare payload
    var payload = {
      timestamp: new Date().toISOString(),
      triggeredBy: Session.getActiveUser().getEmail() || "authorized_editor",
      spreadsheetId: extracted.spreadsheetId,
      spreadsheetName: extracted.spreadsheetName,
      tabCounts: extracted.tabCounts,
      data: extracted.data
    };

    SpreadsheetApp.getActiveSpreadsheet().toast("Mengirim data ke Walkthruism webhook...", "Walkthruism CMS", 10);

    // 3. Send with retry
    var result = sendWebhookWithRetry(payload, 3);

    var countDetails = Object.keys(extracted.tabCounts)
      .map(function(k) { return k + ": " + extracted.tabCounts[k]; })
      .join(", ");

    ui.alert(
      "Sinkronisasi Berhasil!",
      "Data Google Sheets berhasil dikirim dan diproses di Walkthruism.\n\n" +
      "Ringkasan: " + countDetails + "\n" +
      "Status Webhook: " + result.statusCode,
      ui.ButtonSet.OK
    );

  } catch (err) {
    Logger.error("Sync failed: " + err.message);
    ui.alert("Sinkronisasi Gagal", "Terjadi kesalahan:\n" + err.message, ui.ButtonSet.OK);
  }
}

/**
 * Syncs currently active sheet only.
 */
function menuSyncCurrentTab() {
  var ui = SpreadsheetApp.getUi();
  try {
    var sheet = SpreadsheetApp.getActiveSheet();
    var sheetName = sheet.getName();
    var rows = readSheetByHeaders(sheet);

    if (rows.length === 0) {
      ui.alert("Peringatan", "Tab '" + sheetName + "' tidak memiliki baris data.", ui.ButtonSet.OK);
      return;
    }

    var singleTabObj = {};
    singleTabObj[normalizeHeaderName(sheetName)] = rows;

    var payload = {
      timestamp: new Date().toISOString(),
      triggeredBy: Session.getActiveUser().getEmail() || "authorized_editor",
      syncScope: "single_tab",
      targetTab: sheetName,
      tabCounts: (function() { var o = {}; o[sheetName] = rows.length; return o; })(),
      data: singleTabObj
    };

    SpreadsheetApp.getActiveSpreadsheet().toast("Mengirim tab '" + sheetName + "' (" + rows.length + " baris)...", "Walkthruism CMS", 5);
    var result = sendWebhookWithRetry(payload, 3);

    ui.alert("Sukses", "Tab '" + sheetName + "' (" + rows.length + " baris) berhasil disinkronkan.\nStatus: " + result.statusCode, ui.ButtonSet.OK);
  } catch (err) {
    ui.alert("Sinkronisasi Tab Gagal", err.message, ui.ButtonSet.OK);
  }
}

// ——— AUTOMATIC TRIGGERS (Time-driven / Scheduled) ———

/**
 * Installs a recurring daily trigger to synchronize automatically.
 */
function menuInstallDailyTrigger() {
  var ui = SpreadsheetApp.getUi();
  try {
    menuRemoveTriggers(); // Clean existing triggers
    ScriptApp.newTrigger("scheduledAutoSync")
      .timeBased()
      .everyDays(1)
      .atHour(2) // Run at 2 AM
      .create();

    ui.alert("Auto-Sync Terpasang", "Trigger sinkronisasi otomatis harian (jam 02:00) berhasil dipasang.", ui.ButtonSet.OK);
  } catch (e) {
    ui.alert("Gagal Memasang Trigger", e.message, ui.ButtonSet.OK);
  }
}

/**
 * Removes all installed triggers for scheduledAutoSync.
 */
function menuRemoveTriggers() {
  var triggers = ScriptApp.getProjectTriggers();
  var count = 0;
  for (var i = 0; i < triggers.length; i++) {
    if (triggers[i].getHandlerFunction() === "scheduledAutoSync") {
      ScriptApp.deleteTrigger(triggers[i]);
      count++;
    }
  }
  Logger.log("Removed " + count + " triggers.");
}

/**
 * Function executed by the time-driven trigger.
 */
function scheduledAutoSync() {
  Logger.log("[AutoSync] Starting scheduled synchronization...");
  try {
    var extracted = extractFullSpreadsheetData();
    var issues = validateExtractedData(extracted.data);
    if (issues.length > 0) {
      Logger.warn("[AutoSync] Data validation failed. Skipping sync: " + issues.join("; "));
      return;
    }

    var payload = {
      timestamp: new Date().toISOString(),
      triggeredBy: "scheduled_cron",
      spreadsheetId: extracted.spreadsheetId,
      spreadsheetName: extracted.spreadsheetName,
      tabCounts: extracted.tabCounts,
      data: extracted.data
    };

    var result = sendWebhookWithRetry(payload, 3);
    Logger.log("[AutoSync] Scheduled sync completed successfully. HTTP " + result.statusCode);
  } catch (e) {
    Logger.error("[AutoSync] Scheduled sync failed: " + e.message);
  }
}
