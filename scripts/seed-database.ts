import { db } from "../server/db";
import { menuCategories, menuItems, users } from "../shared/schema";
import bcrypt from "bcryptjs";

async function seed() {
  console.log("🌱 Seeding database...");

  const hashedPassword = await bcrypt.hash("admin123", 10);
  await db
    .insert(users)
    .values({
      username: "admin",
      password: hashedPassword,
      isAdmin: true,
    })
    .onConflictDoNothing();
  console.log("✅ Admin user created (username: admin, password: admin123)");

  const categories = [
    { name: "pizzas", nameFr: "Pizzas", nameEn: "Pizzas", order: 1 },
    { name: "pasta", nameFr: "Pâtes", nameEn: "Pasta", order: 2 },
    { name: "sandwiches", nameFr: "Sandwichs", nameEn: "Sandwiches", order: 3 },
    { name: "desserts", nameFr: "Desserts", nameEn: "Desserts", order: 4 },
  ];

  await db.insert(menuCategories).values(categories).onConflictDoNothing();
  console.log(`✅ Ensured ${categories.length} categories exist`);

  const allCategories = await db.select().from(menuCategories);
  const pizzaCategoryId = allCategories.find((c) => c.name === "pizzas")!.id;
  const pastaCategoryId = allCategories.find((c) => c.name === "pasta")!.id;
  const sandwichCategoryId = allCategories.find(
    (c) => c.name === "sandwiches",
  )!.id;
  const dessertCategoryId = allCategories.find(
    (c) => c.name === "desserts",
  )!.id;

  const items = [
    {
      categoryId: pizzaCategoryId,
      name: "Pizza Reine",
      nameFr: "Pizza Reine",
      nameEn: "Queen Pizza",
      description: "Tomate, mozzarella, jambon, champignons",
      descriptionFr: "Tomate, mozzarella, jambon, champignons",
      descriptionEn: "Tomato, mozzarella, ham, mushrooms",
      price: "12.50",
      imageUrl: "/images/pizza1.jpg",
      available: true,
      order: 1,
    },
    {
      categoryId: pizzaCategoryId,
      name: "Pizza 4 Fromages",
      nameFr: "Pizza 4 Fromages",
      nameEn: "4 Cheese Pizza",
      description: "Mozzarella, gorgonzola, chèvre, emmental",
      descriptionFr: "Mozzarella, gorgonzola, chèvre, emmental",
      descriptionEn: "Mozzarella, gorgonzola, goat cheese, emmental",
      price: "13.00",
      imageUrl: "/images/pizza2.jpg",
      available: true,
      order: 2,
    },
    {
      categoryId: pizzaCategoryId,
      name: "Pizza Orientale",
      nameFr: "Pizza Orientale",
      nameEn: "Oriental Pizza",
      description: "Tomate, mozzarella, merguez, poivrons, oignons",
      descriptionFr: "Tomate, mozzarella, merguez, poivrons, oignons",
      descriptionEn: "Tomato, mozzarella, merguez sausage, peppers, onions",
      price: "13.50",
      imageUrl: "/images/pizza3.jpg",
      available: true,
      order: 3,
    },
    {
      categoryId: pizzaCategoryId,
      name: "Pizza Margherita",
      nameFr: "Pizza Margherita",
      nameEn: "Margherita Pizza",
      description: "Tomate, mozzarella, basilic",
      descriptionFr: "Tomate, mozzarella, basilic",
      descriptionEn: "Tomato, mozzarella, basil",
      price: "10.00",
      imageUrl: "/images/pizza1.jpg",
      available: true,
      order: 4,
    },
    {
      categoryId: pastaCategoryId,
      name: "Tagliatelles Carbonara",
      nameFr: "Tagliatelles Carbonara",
      nameEn: "Carbonara Tagliatelle",
      description: "Pâtes fraîches, lardons, crème, parmesan",
      descriptionFr: "Pâtes fraîches, lardons, crème, parmesan",
      descriptionEn: "Fresh pasta, bacon, cream, parmesan",
      price: "11.50",
      imageUrl: "/images/menu1.jpg",
      available: true,
      order: 1,
    },
    {
      categoryId: pastaCategoryId,
      name: "Penne Bolognaise",
      nameFr: "Penne Bolognaise",
      nameEn: "Bolognese Penne",
      description: "Sauce tomate, viande hachée, parmesan",
      descriptionFr: "Sauce tomate, viande hachée, parmesan",
      descriptionEn: "Tomato sauce, ground beef, parmesan",
      price: "10.50",
      imageUrl: "/images/menu2.jpg",
      available: true,
      order: 2,
    },
    {
      categoryId: sandwichCategoryId,
      name: "Panini Poulet",
      nameFr: "Panini Poulet",
      nameEn: "Chicken Panini",
      description: "Poulet grillé, tomate, salade, sauce blanche",
      descriptionFr: "Poulet grillé, tomate, salade, sauce blanche",
      descriptionEn: "Grilled chicken, tomato, lettuce, white sauce",
      price: "6.50",
      imageUrl: "/images/menu1.jpg",
      available: true,
      order: 1,
    },
    {
      categoryId: dessertCategoryId,
      name: "Tiramisu",
      nameFr: "Tiramisu",
      nameEn: "Tiramisu",
      description: "Dessert italien traditionnel au café",
      descriptionFr: "Dessert italien traditionnel au café",
      descriptionEn: "Traditional Italian coffee dessert",
      price: "5.50",
      imageUrl: "/images/menu2.jpg",
      available: true,
      order: 1,
    },
  ];

  await db.insert(menuItems).values(items).onConflictDoNothing();
  console.log(`✅ Created ${items.length} menu items`);

  console.log("\n✨ Database seeded successfully!");
  process.exit(0);
}

seed().catch((error) => {
  console.error("❌ Seeding failed:", error);
  process.exit(1);
});
