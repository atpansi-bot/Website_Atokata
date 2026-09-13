/* generated — do not edit */
import database from "./database.json";
export type { Game, Publisher, Developer, Platform, Genre } from "@/lib/walkthruism/db/schema";
export default database as typeof database;
export const games = database.games;
export const publishers = database.publishers;
export const developers = database.developers;
export const platforms = database.platforms;
export const genres = database.genres;
