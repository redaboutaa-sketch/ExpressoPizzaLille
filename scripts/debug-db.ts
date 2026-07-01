import { neon } from "@neondatabase/serverless";

const sql = neon(process.env.DATABASE_URL!);

async function debug() {
  const tables = await sql`SELECT tablename FROM pg_tables WHERE schemaname = 'public' ORDER BY tablename`;
  console.log("Tables:", tables.map((t: any) => t.tablename));

  const usersSchema = await sql`SELECT column_name, data_type FROM information_schema.columns WHERE table_name = 'users' ORDER BY ordinal_position`;
  console.log("Users schema:", usersSchema);

  const users = await sql`SELECT id, username, is_admin FROM users`;
  console.log("Users:", users);

  const result = await sql`UPDATE users SET is_admin = TRUE WHERE username = 'admin' RETURNING id, username, is_admin`;
  console.log("UPDATE result:", result);

  process.exit(0);
}

debug().catch((e) => { console.error(e); process.exit(1); });
