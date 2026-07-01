import { neon } from "@neondatabase/serverless";

if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL must be set");
}

const sql = neon(process.env.DATABASE_URL);

async function fix() {
  const before = await sql`SELECT username, is_admin FROM users WHERE username = 'admin'`;
  console.log("Before:", before);

  await sql`UPDATE users SET is_admin = TRUE WHERE username = 'admin'`;

  const after = await sql`SELECT username, is_admin FROM users WHERE username = 'admin'`;
  console.log("After:", after);

  process.exit(0);
}

fix().catch((e) => { console.error(e.message); process.exit(1); });
