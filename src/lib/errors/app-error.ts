/**
 * APP ERROR & SANITIZATION ENGINE
 *
 * Defines explicit error types:
 * - 404 (Not Found)
 * - 500 (Internal Server Error)
 * - DATA_UNAVAILABLE (Data Unavailable)
 * - ENTITY_NOT_FOUND (Entity Not Found)
 * - INVALID_QUERY (Invalid Query)
 * - INVALID_FILTER (Invalid Filter)
 * - CALCULATION_ERROR (Calculation Error)
 * - SOURCE_UNAVAILABLE (Source Unavailable)
 * - BUILD_VALIDATION_FAILURE (Build Validation Failure)
 *
 * Guaranteed Sanitization:
 * NEVER displays:
 * - Internal stack traces
 * - Filesystem paths
 * - Credentials
 * - Internal tokens
 * - Provider request headers
 */

export type AppErrorCode =
  | "NOT_FOUND" // 404
  | "INTERNAL_SERVER_ERROR" // 500
  | "DATA_UNAVAILABLE"
  | "ENTITY_NOT_FOUND"
  | "INVALID_QUERY"
  | "INVALID_FILTER"
  | "CALCULATION_ERROR"
  | "SOURCE_UNAVAILABLE"
  | "BUILD_VALIDATION_FAILURE";

export interface UserFriendlyError {
  code: AppErrorCode;
  title: string;
  message: string;
  statusCode: number;
  actionText?: string;
  actionHref?: string;
}

export class AppError extends Error {
  readonly code: AppErrorCode;
  readonly statusCode: number;

  constructor(code: AppErrorCode, message: string, statusCode = 500) {
    super(message);
    this.name = "AppError";
    this.code = code;
    this.statusCode = statusCode;
  }
}

export class EntityNotFoundError extends AppError {
  constructor(entityName = "Item", identifier?: string) {
    super(
      "ENTITY_NOT_FOUND",
      identifier
        ? `${entityName} "${identifier}" tidak ditemukan.`
        : `${entityName} tidak ditemukan dalam arsip basis data.`,
      404,
    );
  }
}

export class DataUnavailableError extends AppError {
  constructor(reason?: string) {
    super(
      "DATA_UNAVAILABLE",
      reason || "Data sedang tidak dapat diakses saat ini. Silakan coba sesaat lagi.",
      503,
    );
  }
}

export class InvalidQueryError extends AppError {
  constructor(message = "Format kueri pencarian tidak valid atau mengandung karakter terlarang.") {
    super("INVALID_QUERY", message, 400);
  }
}

export class InvalidFilterError extends AppError {
  constructor(message = "Filter kategori, genre, atau platform yang dipilih tidak valid.") {
    super("INVALID_FILTER", message, 400);
  }
}

export class CalculationError extends AppError {
  constructor(message = "Terjadi kesalahan perhitungan formula atau parameter input tidak rasional.") {
    super("CALCULATION_ERROR", message, 422);
  }
}

export class SourceUnavailableError extends AppError {
  constructor(message = "Sumber data eksternal tidak merespons atau sedang dalam pemeliharaan.") {
    super("SOURCE_UNAVAILABLE", message, 503);
  }
}

export class BuildValidationFailureError extends AppError {
  constructor(message = "Kegagalan validasi integritas dataset pada proses pra-kompilasi.") {
    super("BUILD_VALIDATION_FAILURE", message, 500);
  }
}

// ——— SANITIZATION ENGINE ———

const LEAK_PATTERNS = [
  // Stack traces
  /\s+at\s+[\w$.<>]+\s+\(.*?\)/g,
  /\s+at\s+async\s+[\w$.<>]+\s+\(.*?\)/g,
  /\s+at\s+.*:\d+:\d+/g,
  /node:internal\/[\w/.-]+/g,
  /webpack:\/\/[^\s]+/g,

  // Absolute filesystem paths (Linux / Unix / Windows)
  /(?:\/[a-zA-Z0-9_\-.]+){3,}/g,
  /[A-Za-z]:\\[a-zA-Z0-9_\-\\.]+/g,

  // Credentials & Tokens
  /Bearer\s+[A-Za-z0-9_\-.]+/gi,
  /(?:password|client_secret|webhook_secret|api_key|token|auth)\s*[:=]\s*["']?[A-Za-z0-9_\-.]{6,}["']?/gi,
  /(?:ghp|gho|sk|tok|whsec)_[A-Za-z0-9_\-]+/gi,

  // Provider request headers
  /Authorization:\s*Basic\s+[A-Za-z0-9+/=]+/gi,
  /X-Walkthruism-[A-Za-z\-]+:\s*[A-Za-z0-9_\-.]+/gi,
  /X-[A-Za-z\-]+:\s*[A-Za-z0-9_\-.]+/gi,
];

/**
 * Removes stack traces, filesystem paths, tokens, credentials, and headers from any raw string.
 */
export function scrubSensitiveDetails(text: string): string {
  let clean = text;
  for (const pattern of LEAK_PATTERNS) {
    clean = clean.replace(pattern, "[TERLINDUNGI]");
  }
  return clean.trim();
}

/**
 * Maps any unknown error to a safe UserFriendlyError, guaranteeing zero leakage.
 */
export function sanitizeErrorForUser(error: unknown): UserFriendlyError {
  if (error instanceof AppError) {
    return {
      code: error.code,
      title: titleForCode(error.code),
      message: scrubSensitiveDetails(error.message),
      statusCode: error.statusCode,
      actionText: actionForCode(error.code).text,
      actionHref: actionForCode(error.code).href,
    };
  }

  // Check known error messages or standard 404 / 500
  const rawMsg = error instanceof Error ? error.message : typeof error === "string" ? error : "";
  const lowerMsg = rawMsg.toLowerCase();

  if (lowerMsg.includes("not found") || lowerMsg.includes("404")) {
    return {
      code: "NOT_FOUND",
      title: "Halaman Tidak Ditemukan",
      message: "Rute atau halaman yang Anda cari tidak tersedia di situs ini.",
      statusCode: 404,
      actionText: "Kembali ke Beranda",
      actionHref: "/",
    };
  }

  if (lowerMsg.includes("unavailable") || lowerMsg.includes("503") || lowerMsg.includes("timeout")) {
    return {
      code: "DATA_UNAVAILABLE",
      title: "Data Tidak Tersedia",
      message: "Data yang diminta belum dapat dimuat saat ini. Sistem menyediakan mode cadangan.",
      statusCode: 503,
      actionText: "Muat Ulang Halaman",
      actionHref: undefined,
    };
  }

  if (lowerMsg.includes("filter")) {
    return {
      code: "INVALID_FILTER",
      title: "Filter Tidak Valid",
      message: "Kombinasi parameter filter yang Anda pilih tidak sesuai dengan data katalog.",
      statusCode: 400,
      actionText: "Reset Filter",
      actionHref: "/walkthruism/games",
    };
  }

  if (lowerMsg.includes("calc") || lowerMsg.includes("formula")) {
    return {
      code: "CALCULATION_ERROR",
      title: "Kesalahan Perhitungan",
      message: "Parameter kalkulator berada di luar batas yang diperbolehkan.",
      statusCode: 422,
      actionText: "Reset Kalkulator",
      actionHref: "/walkthruism/calculator",
    };
  }

  // Fallback 500 Internal Error
  return {
    code: "INTERNAL_SERVER_ERROR",
    title: "Ada yang tidak beres",
    message: "Terjadi gangguan sistem internal. Tim telah diberitahu dan sedang menanganinya.",
    statusCode: 500,
    actionText: "Kembali ke Beranda",
    actionHref: "/",
  };
}

function titleForCode(code: AppErrorCode): string {
  switch (code) {
    case "NOT_FOUND":
      return "Halaman Tidak Ditemukan (404)";
    case "INTERNAL_SERVER_ERROR":
      return "Kesalahan Server Internal (500)";
    case "DATA_UNAVAILABLE":
      return "Data Tidak Tersedia";
    case "ENTITY_NOT_FOUND":
      return "Entitas Tidak Ditemukan";
    case "INVALID_QUERY":
      return "Kueri Pencarian Tidak Valid";
    case "INVALID_FILTER":
      return "Filter Tidak Valid";
    case "CALCULATION_ERROR":
      return "Kesalahan Perhitungan";
    case "SOURCE_UNAVAILABLE":
      return "Sumber Data Tidak Tersedia";
    case "BUILD_VALIDATION_FAILURE":
      return "Kegagalan Validasi Build";
  }
}

function actionForCode(code: AppErrorCode): { text: string; href?: string } {
  switch (code) {
    case "INVALID_FILTER":
      return { text: "Reset Filter", href: "/walkthruism/games" };
    case "INVALID_QUERY":
      return { text: "Retry Search", href: "/walkthruism/games" };
    case "CALCULATION_ERROR":
      return { text: "Reset Kalkulator", href: "/walkthruism/calculator" };
    case "ENTITY_NOT_FOUND":
      return { text: "Jelajahi Katalog", href: "/walkthruism/games" };
    case "DATA_UNAVAILABLE":
    case "SOURCE_UNAVAILABLE":
      return { text: "Kembali ke Beranda", href: "/" };
    default:
      return { text: "Kembali ke Beranda", href: "/" };
  }
}
