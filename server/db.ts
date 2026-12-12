import { drizzle } from "drizzle-orm/node-postgres";
import pg from "pg";
import * as schema from "@shared/schema";

if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL must be set. Ensure database is provisioned.");
}

// Pilote PostgreSQL standard (node-postgres) : remplace le pilote Neon/WebSocket
// propre à Replit. Fonctionne avec toute instance PostgreSQL (VPS, Docker, Neon).
export const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL,
  max: parseInt(process.env.DB_POOL_MAX || "5", 10),
  idleTimeoutMillis: 30_000,
});

export const db = drizzle(pool, { schema });
