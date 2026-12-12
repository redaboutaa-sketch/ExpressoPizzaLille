#!/usr/bin/env node
// Définit / réinitialise le mot de passe d'un administrateur (création du compte si absent).
// Le mot de passe est lu sur l'entrée standard (jamais en argument : il apparaîtrait dans `ps`
// et l'historique du shell). Utilisable dans l'image de production :
//   docker exec -i epl-app-prod node scripts/admin-set-password.mjs admin < fichier_mdp
// ou de façon interactive via deploy/scripts/admin-password.sh (voir docs/ADMINISTRATION.md).
import pg from "pg";
import bcrypt from "bcryptjs";

const username = process.argv[2] || "admin";
if (!process.env.DATABASE_URL) { console.error("DATABASE_URL manquant"); process.exit(2); }

const chunks = [];
for await (const c of process.stdin) chunks.push(c);
const password = Buffer.concat(chunks).toString("utf8").replace(/\r?\n$/, "");
if (password.length < 12) { console.error("Mot de passe trop court (12 caractères minimum)"); process.exit(2); }

const client = new pg.Client({ connectionString: process.env.DATABASE_URL });
await client.connect();
try {
  const hash = await bcrypt.hash(password, 12);
  const r = await client.query(
    `INSERT INTO users (username, password, is_admin) VALUES ($1, $2, TRUE)
     ON CONFLICT (username) DO UPDATE SET password = EXCLUDED.password, is_admin = TRUE
     RETURNING (xmax = 0) AS created`, [username, hash]);
  // Invalide les sessions ouvertes (table créée par connect-pg-simple).
  await client.query(`DELETE FROM user_sessions WHERE sess::text LIKE '%"passport"%'`).catch(() => {});
  console.log(`Mot de passe ${r.rows[0].created ? "défini (compte créé)" : "mis à jour"} pour « ${username} » ; sessions fermées.`);
} finally { await client.end(); }
