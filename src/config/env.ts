const dotenv = require("dotenv");
dotenv.config();

const ODDS_API_KEY = process.env.ODDS_API_KEY;
if (!ODDS_API_KEY) {
  throw new Error("ODDS_API_KEY is required. Set it in .env or the environment.");
}

export { ODDS_API_KEY };
