import axios from "axios";
import { ODDS_API_KEY } from "../config/env";

const ODDS_API_URL = "https://api.the-odds-api.com/v4/sports/soccer_epl/odds";

export async function fetchOdds(): Promise<void> {
  try {
    const response = await axios.get(ODDS_API_URL, {
      params: {
        apiKey: ODDS_API_KEY,
        regions: "us",
        markets: "h2h",
        oddsFormat: "decimal",
      },
    });
    console.log("LIVE ODDS DATA (first event):");
    console.log(response.data[0]);
  } catch (err) {
    console.error("Failed to fetch odds:", err instanceof Error ? err.message : err);
  }
}
