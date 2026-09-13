export type { DataSourceAdapter, AdapterResult, GameRecord, SourceKind, SourceStatus } from "./types";
export { AdapterValidationError, AdapterUnavailableError } from "./types";
export { JsonAdapter } from "./json-adapter";
export { GitHubContentAdapter } from "./github-content-adapter";
export { GoogleSheetsAdapter } from "./google-sheets-adapter";
export { MarkdownAdapter } from "./markdown-adapter";
export { ExternalApiAdapter } from "./external-api-adapter";
export { resolveGameSources } from "./orchestrator";
export type { OrchestratorReport } from "./orchestrator";
