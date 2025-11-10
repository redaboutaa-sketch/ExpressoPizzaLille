import { db } from "../server/db";
import { users } from "@shared/schema";
import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";

async function createAdminUser() {
  const adminUsername = "admin";
  const adminPassword = "admin123";

  try {
    const existingAdmin = await db
      .select()
      .from(users)
      .where(eq(users.username, adminUsername))
      .limit(1);

    if (existingAdmin.length > 0) {
      console.log("Admin user already exists");
      return;
    }

    const hashedPassword = await bcrypt.hash(adminPassword, 10);

    await db.insert(users).values({
      username: adminUsername,
      password: hashedPassword,
      isAdmin: true,
    });

    console.log("Admin user created successfully");
    console.log("Username: admin");
    console.log("Password: admin123");
    console.log("IMPORTANT: Change this password in production!");
  } catch (error) {
    console.error("Failed to create admin user:", error);
  }
  
  process.exit(0);
}

createAdminUser();
