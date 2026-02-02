import { Pool } from "pg";
import { DATABASE_URL } from "../config/env";

const pool = new Pool({
  connectionString: DATABASE_URL,
  ssl: false,
});

pool
  .query("SELECT 1")
  .then(() => {
    console.log("Postgres connected successfully");
  })
  .catch((err: unknown) => {
    console.error("Postgres connection failed:", err instanceof Error ? err.message : err);
    process.exit(1);
  });

export { pool };
