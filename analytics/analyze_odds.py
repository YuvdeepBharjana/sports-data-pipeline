#!/usr/bin/env python3
"""Load odds_snapshots from Postgres into a DataFrame and print summary."""

import sys
from pathlib import Path

try:
    import psycopg2
    import pandas as pd
except ImportError as e:
    print(f"Missing dependency: {e}", file=sys.stderr)
    sys.exit(1)

DB_CONFIG = {
    "database": "sports_pipeline",
    "host": "localhost",
    "port": 5432,
}

QUERY = """
SELECT team, price, bookmaker_id, created_at
FROM odds_snapshots
LIMIT 50;
"""


def main():
    try:
        conn = psycopg2.connect(**DB_CONFIG)
    except Exception as e:
        print(f"Connection error: {e}", file=sys.stderr)
        sys.exit(1)

    try:
        print("Connected to database")
        df = pd.read_sql(QUERY, conn)
        print(f"Rows loaded: {len(df)}")
        print(df.head())

        avg_by_team = df.groupby("team")["price"].mean().sort_values(ascending=False)
        avg_df = avg_by_team.to_frame().reset_index()
        avg_df.columns = ["team", "avg_price"]
        avg_df["avg_price"] = avg_df["avg_price"].round(2)
        print("\nAverage odds by team:")
        print(avg_df)

        out_dir = Path("analytics/output")
        out_dir.mkdir(parents=True, exist_ok=True)
        out_path = out_dir / "avg_odds_by_team.csv"
        avg_df.to_csv(out_path, index=False)
        print("Saved avg_odds_by_team.csv")

        range_by_team = df.groupby("team")["price"].agg(["min", "max"]).reset_index()
        range_df = range_by_team.rename(columns={"min": "min_price", "max": "max_price"})
        range_df["min_price"] = range_df["min_price"].round(2)
        range_df["max_price"] = range_df["max_price"].round(2)
        print("\nOdds range by team:")
        print(range_df)
        range_df.to_csv(out_dir / "odds_range_by_team.csv", index=False)
        print("Saved odds_range_by_team.csv")

        bookmaker_counts = df.groupby("bookmaker_id").size().reset_index(name="snapshot_count")
        bookmaker_counts = bookmaker_counts.sort_values("snapshot_count", ascending=False)
        print("\nSnapshot count by bookmaker:")
        print(bookmaker_counts)
        bookmaker_counts.to_csv(out_dir / "bookmaker_snapshot_counts.csv", index=False)
        print("Saved bookmaker_snapshot_counts.csv")
    finally:
        conn.close()


if __name__ == "__main__":
    main()
