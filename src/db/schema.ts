import { pool } from "./connection";

export async function createTables(): Promise<void> {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS events (
      id TEXT PRIMARY KEY,
      sport TEXT,
      home_team TEXT,
      away_team TEXT,
      commence_time TIMESTAMP
    )
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS bookmakers (
      id SERIAL PRIMARY KEY,
      key TEXT UNIQUE,
      title TEXT
    )
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS odds_snapshots (
      id SERIAL PRIMARY KEY,
      event_id TEXT REFERENCES events(id),
      bookmaker_id INTEGER REFERENCES bookmakers(id),
      team TEXT,
      price NUMERIC,
      created_at TIMESTAMP DEFAULT NOW()
    )
  `);

  console.log("Database tables created");
}
