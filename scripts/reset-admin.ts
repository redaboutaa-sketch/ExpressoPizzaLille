import { db } from "../server/db";
import { users } from "../shared/schema";
import { eq } from "drizzle-orm";
import bcrypt from "bcryptjs";

async function resetAdmin() {
  await db.delete(users).where(eq(users.username, "admin"));
  console.log("Deleted existing admin user");

  const hashedPassword = await bcrypt.hash("admin123", 10);
  const [newUser] = await db.insert(users).values({
    username: "admin",
    password: hashedPassword,
    isAdmin: true,
  }).returning();

  console.log("Created admin user:", newUser.username, "isAdmin:", newUser.isAdmin);
  process.exit(0);
}

resetAdmin().catch((e) => { console.error(e); process.exit(1); });
