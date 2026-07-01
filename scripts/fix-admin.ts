import { db } from "../server/db";
import { users, menuItems, menuCategories, orderItems, orders } from "../shared/schema";
import { eq, inArray } from "drizzle-orm";

async function fix() {
  console.log("Fixing database...");

  const allUsers = await db.select().from(users);
  console.log("Users:", allUsers.map(u => `${u.username} (isAdmin: ${u.isAdmin})`));

  const updated = await db.update(users).set({ isAdmin: true }).where(eq(users.username, "admin")).returning();
  console.log("Admin updated:", updated.length > 0 ? `isAdmin=${updated[0].isAdmin}` : "not found");

  await db.update(menuItems).set({ available: true });
  console.log("All menu items set to available=true");

  const allCats = await db.select().from(menuCategories);
  const keepCatNames = ["pizzas-tomate", "pizzas-creme", "burgers", "roules", "paninis", "desserts"];
  const oldCats = allCats.filter(c => !keepCatNames.includes(c.name));
  console.log("Old categories:", oldCats.map(c => c.name));

  if (oldCats.length > 0) {
    const oldCatIds = oldCats.map(c => c.id);
    const oldItems = await db.select().from(menuItems).where(inArray(menuItems.categoryId, oldCatIds));
    const oldItemIds = oldItems.map(i => i.id);

    const referencedOrderItems = oldItemIds.length > 0
      ? await db.select().from(orderItems).where(inArray(orderItems.menuItemId, oldItemIds))
      : [];

    if (referencedOrderItems.length > 0) {
      const affectedOrderIds = [...new Set(referencedOrderItems.map(oi => oi.orderId))];
      console.log("Deleting", referencedOrderItems.length, "order_items referencing old menu items...");
      await db.delete(orderItems).where(inArray(orderItems.orderId, affectedOrderIds));
      await db.delete(orders).where(inArray(orders.id, affectedOrderIds));
      console.log("Deleted", affectedOrderIds.length, "old test orders");
    }

    if (oldItemIds.length > 0) {
      await db.delete(menuItems).where(inArray(menuItems.id, oldItemIds));
      console.log("Removed", oldItemIds.length, "old menu items");
    }

    for (const cat of oldCats) {
      await db.delete(menuCategories).where(eq(menuCategories.id, cat.id));
    }
    console.log("Removed", oldCats.length, "old categories:", oldCats.map(c => c.name).join(", "));
  }

  const finalItems = await db.select().from(menuItems);
  const finalCats = await db.select().from(menuCategories);
  console.log("\nFinal state:");
  console.log("  Categories:", finalCats.map(c => c.nameFr).join(", "));
  console.log("  Total items:", finalItems.length);

  process.exit(0);
}

fix().catch((e) => { console.error(e); process.exit(1); });
