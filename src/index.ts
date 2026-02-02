import "./db/connection";
import { createTables } from "./db/schema";
import { fetchOdds } from "./ingestion/apiFetcher";

async function main() {
  await createTables();
  await fetchOdds();
}

main();
