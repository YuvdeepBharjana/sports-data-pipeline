import axios from "axios";
import { ODDS_API_KEY } from "../config/env";
import { pool } from "../db/connection";

const ODDS_API_URL = "https://api.the-odds-api.com/v4/sports/soccer_epl/odds";

export async function fetchOdds(): Promise<void> {
  let eventsProcessed = 0;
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
            const team = outcome.name;
            const price = outcome.price;
            const teamInvalid = team == null || String(team).trim() === "";
            const priceInvalid = price == null || Number(price) < 1.01;

            if (teamInvalid || priceInvalid) {
              const reason = teamInvalid ? "MISSING_TEAM" : "INVALID_PRICE";
              await pool.query(
                `INSERT INTO rejected_odds (event_id, bookmaker_id, team, price, reason)
                 VALUES ($1, $2, $3, $4, $5)`,
                [event.id, bookmakerId, team, price, reason]
              );
              continue;
            }

            await pool.query(
              `INSERT INTO odds_snapshots (event_id, bookmaker_id, team, price)
               VALUES ($1, $2, $3, $4)`,
              [event.id, bookmakerId, team, price]
            );
          }
        }
      }

      eventsProcessed++;
      console.log("Stored odds for event:", event.id);
    }

    await pool.query(
      `INSERT INTO pipeline_runs (status, events_processed)
       VALUES ('success', $1)`,
      [eventsProcessed]
    );
  } catch (err) {
    const errorMessage = err instanceof Error ? err.message : String(err);
    await pool.query(
      `INSERT INTO pipeline_runs (status, error_message)
       VALUES ('failed', $1)`,
      [errorMessage]
    );
    throw err;
  }
}
