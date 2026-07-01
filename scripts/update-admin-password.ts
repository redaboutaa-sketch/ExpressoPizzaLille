import { drizzle } from "drizzle-orm/neon-serverless";
import { Pool, neonConfig } from "@neondatabase/serverless";
import ws from "ws";
import { users } from "../shared/schema";
import { eq } from "drizzle-orm";
import bcrypt from "bcryptjs";

if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL must be set");
neonConfig.webSocketConstructor = ws;
const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const db = drizzle(pool);

async function run() {
  const hash = await bcrypt.hash("Samiradmin2026", 10);
  await db.update(users).set({ password: hash }).where(eq(users.username, "admin"));
  const [user] = await db.select({ username: users.username }).from(users).where(eq(users.username, "admin"));
  console.log("Mot de passe mis à jour pour :", user.username);
  await pool.end();
  process.exit(0);
}

run().catch(e => { console.error(e); process.exit(1); });
