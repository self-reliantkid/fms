import { createClient } from "@libsql/client";

export const db = createClient({ url: "file:fms.db" });

await db.execute(`
  CREATE TABLE IF NOT EXISTS farms (
    id INTEGER PRIMARY KEY,
    name TEXT NOT NULL,
    zone TEXT NOT NULL,
    soil_type TEXT NOT NULL
  ) STRICT
`);

await db.execute(`
    CREATE TABLE IF NOT EXISTS nodes (
        id TEXT PRIMARY KEY,
        farm_id INTEGER NOT NULL REFERENCES farms (id)
    ) STRICT
`);