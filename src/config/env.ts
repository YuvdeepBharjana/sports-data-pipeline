import dotenv from "dotenv";

dotenv.config();

export const ODDS_API_KEY = process.env.ODDS_API_KEY;

if (!ODDS_API_KEY) {
  throw new Error("ODDS_API_KEY is missing. Set it in the .env file.");
}

export const DATABASE_URL = process.env.DATABASE_URL;
if (!DATABASE_URL) {
  throw new Error("DATABASE_URL is missing. Set it in the .env file.");
}
