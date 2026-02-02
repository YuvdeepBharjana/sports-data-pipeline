import axios from "axios";
import { ODDS_API_KEY } from "../config/env";
import { pool } from "../db/connection";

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

    for (const event of response.data) {
      await pool.query(
        `INSERT INTO events (id, sport, home_team, away_team, commence_time)
         VALUES ($1, $2, $3, $4, $5)
         ON CONFLICT (id) DO NOTHING`,
        [event.id, event.sport_key, event.home_team, event.away_team, event.commence_time]
      );

      for (const bookmaker of event.bookmakers || []) {
        await pool.query(
          `INSERT INTO bookmakers (key, title) VALUES ($1, $2) ON CONFLICT (key) DO NOTHING`,
          [bookmaker.key, bookmaker.title]
        );
        const bookmakerResult = await pool.query(
          "SELECT id FROM bookmakers WHERE key = $1",
          [bookmaker.key]
        );
        const bookmakerId = bookmakerResult.rows[0].id;

        for (const market of bookmaker.markets || []) {
          for (const outcome of market.outcomes || []) {
            await pool.query(
              `INSERT INTO odds_snapshots (event_id, bookmaker_id, team, price)
               VALUES ($1, $2, $3, $4)`,
              [event.id, bookmakerId, outcome.name, outcome.price]
            );
          }
        }
      }

      console.log("Stored odds for event:", event.id);
    }
  } catch (err) {
    console.error("Failed to fetch odds:", err instanceof Error ? err.message : err);
  }
}
