import cron from "node-cron";
import { fetchOdds } from "../ingestion/apiFetcher";

export function startScheduler() {
  cron.schedule("*/10 * * * *", async () => {
    console.log("Running scheduled ingestion...");
    try {
      await fetchOdds();
    } catch (err) {
      console.error(err);
    }
  });
}
