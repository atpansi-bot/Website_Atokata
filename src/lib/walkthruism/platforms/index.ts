export type { Platform, PlatformWithGames } from "./schema";
export {
  listPlatforms,
  getPlatform,
  resolvePlatformId,
  gameSlugsForPlatform,
  listPlatformsWithGames,
  getPlatformWithGames,
  platformsByFamily,
} from "./client";
