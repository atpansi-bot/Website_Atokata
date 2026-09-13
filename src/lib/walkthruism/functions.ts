import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import {
  gamesByGenre,
  gamesByPlatform,
  getGameBySlug,
  getGuideBySlug,
  listGenres,
  listGuides,
  listPlatforms,
  searchGames,
  stats,
} from "./queries";

export const wtStats = createServerFn({ method: "GET" }).handler(async () => stats());

export const wtListGenres = createServerFn({ method: "GET" }).handler(async () => listGenres());

export const wtListPlatforms = createServerFn({ method: "GET" }).handler(async () => listPlatforms());

export const wtListGuides = createServerFn({ method: "GET" }).handler(async () => listGuides());

export const wtSearchGames = createServerFn({ method: "GET" })
  .validator(
    z.object({
      q: z.string().optional(),
      genre: z.string().optional(),
      platform: z.string().optional(),
      yearMin: z.number().int().optional(),
      yearMax: z.number().int().optional(),
      sort: z.enum(["title", "year", "metacritic"]).optional(),
    }),
  )
  .handler(async ({ data }) => searchGames(data));

export const wtGetGame = createServerFn({ method: "GET" })
  .validator(z.object({ slug: z.string().min(1).max(120) }))
  .handler(async ({ data }) => getGameBySlug(data.slug));

export const wtGetGuide = createServerFn({ method: "GET" })
  .validator(z.object({ slug: z.string().min(1).max(120) }))
  .handler(async ({ data }) => getGuideBySlug(data.slug));

export const wtGamesByGenre = createServerFn({ method: "GET" })
  .validator(z.object({ genreId: z.string().min(1).max(64) }))
  .handler(async ({ data }) => gamesByGenre(data.genreId));

export const wtGamesByPlatform = createServerFn({ method: "GET" })
  .validator(z.object({ platformId: z.string().min(1).max(64) }))
  .handler(async ({ data }) => gamesByPlatform(data.platformId));
