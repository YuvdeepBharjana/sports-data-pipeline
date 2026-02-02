import { fetchOdds } from "./ingestion/apiFetcher";

async function main() {
  console.log("Starting sports data ingestion...");
  await fetchOdds();
}

main();
