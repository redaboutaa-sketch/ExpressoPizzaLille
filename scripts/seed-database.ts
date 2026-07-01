import { drizzle } from "drizzle-orm/neon-serverless";
import { Pool, neonConfig } from "@neondatabase/serverless";
import ws from "ws";
import { menuCategories, menuItems, users } from "../shared/schema";
import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";

if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL must be set");
neonConfig.webSocketConstructor = ws;
const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const db = drizzle(pool);

async function seed() {
  console.log("Seeding database...");

  const hashedPassword = await bcrypt.hash("admin123", 10);
  await db.insert(users).values({ username: "admin", password: hashedPassword, isAdmin: true }).onConflictDoNothing();
  console.log("Admin user ready (username: admin, password: admin123)");

  const categoryDefs = [
    { name: "pizzas-tomate", nameFr: "Pizzas Sauce Tomate", nameEn: "Tomato Sauce Pizzas", order: 1 },
    { name: "pizzas-creme", nameFr: "Pizzas Crème Fraîche", nameEn: "Fresh Cream Pizzas", order: 2 },
    { name: "burgers", nameFr: "Burgers", nameEn: "Burgers", order: 3 },
    { name: "roules", nameFr: "Roulés", nameEn: "Wraps", order: 4 },
    { name: "paninis", nameFr: "Paninis", nameEn: "Paninis", order: 5 },
    { name: "desserts", nameFr: "Desserts", nameEn: "Desserts", order: 6 },
  ];

  for (const cat of categoryDefs) {
    await db.insert(menuCategories).values(cat).onConflictDoNothing();
  }
  console.log("Categories ready");

  const allCategories = await db.select().from(menuCategories);
  const getCatId = (name: string) => allCategories.find((c) => c.name === name)!.id;

  const tomateCatId = getCatId("pizzas-tomate");
  const cremeCatId = getCatId("pizzas-creme");
  const burgerCatId = getCatId("burgers");
  const roulesCatId = getCatId("roules");
  const dessertsCatId = getCatId("desserts");

  await db.delete(menuItems).where(eq(menuItems.categoryId, tomateCatId));
  await db.delete(menuItems).where(eq(menuItems.categoryId, cremeCatId));
  await db.delete(menuItems).where(eq(menuItems.categoryId, burgerCatId));
  await db.delete(menuItems).where(eq(menuItems.categoryId, roulesCatId));
  await db.delete(menuItems).where(eq(menuItems.categoryId, dessertsCatId));
  console.log("Old items cleared");

  const tomatePizzas = [
    { name: "Margherita", nameFr: "Margherita", nameEn: "Margherita", description: "Mozzarella, Basilic", descriptionFr: "Mozzarella, Basilic", descriptionEn: "Mozzarella, Basil", price: "11.00", order: 1 },
    { name: "Sicilienne", nameFr: "Sicilienne", nameEn: "Sicilian", description: "Mozzarella, Anchois, Câpres, Olives, Origan", descriptionFr: "Mozzarella, Anchois, Câpres, Olives, Origan", descriptionEn: "Mozzarella, Anchovies, Capers, Olives, Oregano", price: "11.00", order: 2 },
    { name: "Reine", nameFr: "Reine", nameEn: "Queen", description: "Mozzarella, Jambon, Champignon, Origan", descriptionFr: "Mozzarella, Jambon, Champignon, Origan", descriptionEn: "Mozzarella, Ham, Mushroom, Oregano", price: "11.00", order: 3 },
    { name: "Chicken", nameFr: "Chicken", nameEn: "Chicken", description: "Mozzarella, Poulet, Oignons, Poivrons, Olives", descriptionFr: "Mozzarella, Poulet, Oignons, Poivrons, Olives", descriptionEn: "Mozzarella, Chicken, Onions, Peppers, Olives", price: "11.00", order: 4 },
    { name: "Thon", nameFr: "Thon", nameEn: "Tuna", description: "Mozzarella, Thon, Oignons, Poivrons", descriptionFr: "Mozzarella, Thon, Oignons, Poivrons", descriptionEn: "Mozzarella, Tuna, Onions, Peppers", price: "11.00", order: 5 },
    { name: "Végétarienne", nameFr: "Végétarienne", nameEn: "Vegetarian", description: "Mozzarella, Champignons, Artichauts, Olives, Poivrons, Oignons", descriptionFr: "Mozzarella, Champignons, Artichauts, Olives, Poivrons, Oignons", descriptionEn: "Mozzarella, Mushrooms, Artichokes, Olives, Peppers, Onions", price: "11.00", order: 6 },
    { name: "Bolognaise", nameFr: "Bolognaise", nameEn: "Bolognese", description: "Mozzarella, Sauce Bolognaise à la Viande Hachée", descriptionFr: "Mozzarella, Sauce Bolognaise à la Viande Hachée", descriptionEn: "Mozzarella, Bolognese Sauce with Ground Beef", price: "11.00", order: 7 },
    { name: "Hawaïenne", nameFr: "Hawaïenne", nameEn: "Hawaiian", description: "Mozzarella, Jambon, Poulet, Ananas, Oignons, Sauce Curry", descriptionFr: "Mozzarella, Jambon, Poulet, Ananas, Oignons, Sauce Curry", descriptionEn: "Mozzarella, Ham, Chicken, Pineapple, Onions, Curry Sauce", price: "11.00", order: 8 },
    { name: "Calzone", nameFr: "Calzone", nameEn: "Calzone", description: "Mozzarella, Jambon, Poivron, Fromage, Champignons", descriptionFr: "Mozzarella, Jambon, Poivron, Fromage, Champignons", descriptionEn: "Mozzarella, Ham, Pepper, Cheese, Mushrooms", price: "11.00", order: 9 },
    { name: "Spéciale", nameFr: "Spéciale", nameEn: "Special", description: "Mozzarella, Merguez, Oignons, Chorizo, Oeuf", descriptionFr: "Mozzarella, Merguez, Oignons, Chorizo, Oeuf", descriptionEn: "Mozzarella, Merguez, Onions, Chorizo, Egg", price: "11.00", order: 10 },
    { name: "Cannibale", nameFr: "Cannibale", nameEn: "Cannibal", description: "Mozzarella, Bolognaise, Merguez, Jambon", descriptionFr: "Mozzarella, Bolognaise, Merguez, Jambon", descriptionEn: "Mozzarella, Bolognese, Merguez, Ham", price: "11.00", order: 11 },
    { name: "4 Fromages", nameFr: "4 Fromages", nameEn: "4 Cheeses", description: "Mozzarella, Chèvres, Gorgonzola, Emmental, Origan", descriptionFr: "Mozzarella, Chèvres, Gorgonzola, Emmental, Origan", descriptionEn: "Mozzarella, Goat Cheese, Gorgonzola, Emmental, Oregano", price: "11.00", order: 12 },
    { name: "Fruit de Mer", nameFr: "Fruit de Mer", nameEn: "Seafood", description: "Mozzarella, Fruit de Mer, Ail, Origan", descriptionFr: "Mozzarella, Fruit de Mer, Ail, Origan", descriptionEn: "Mozzarella, Seafood, Garlic, Oregano", price: "11.00", order: 13 },
    { name: "Orientale", nameFr: "Orientale", nameEn: "Oriental", description: "Mozzarella, Merguez, Oeuf, Poivrons, Oignons, Origan", descriptionFr: "Mozzarella, Merguez, Oeuf, Poivrons, Oignons, Origan", descriptionEn: "Mozzarella, Merguez, Egg, Peppers, Onions, Oregano", price: "11.00", order: 14 },
    { name: "Expresso", nameFr: "Expresso", nameEn: "Expresso", description: "Mozzarella, Poulet, Oeuf, Merguez, Oignons, Olives, Champignons, Poivrons", descriptionFr: "Mozzarella, Poulet, Oeuf, Merguez, Oignons, Olives, Champignons, Poivrons", descriptionEn: "Mozzarella, Chicken, Egg, Merguez, Onions, Olives, Mushrooms, Peppers", price: "11.00", order: 15 },
    { name: "Royale", nameFr: "Royale", nameEn: "Royal", description: "Mozzarella, Sauce BBQ, Viande Hachée, Buffalo, Champignons, Olives", descriptionFr: "Mozzarella, Sauce BBQ, Viande Hachée, Buffalo, Champignons, Olives", descriptionEn: "Mozzarella, BBQ Sauce, Ground Beef, Buffalo, Mushrooms, Olives", price: "11.00", order: 16 },
    { name: "Buffalo", nameFr: "Buffalo", nameEn: "Buffalo", description: "Mozzarella, Boursin, Poulet, Merguez, Oignons, Sauce BBQ", descriptionFr: "Mozzarella, Boursin, Poulet, Merguez, Oignons, Sauce BBQ", descriptionEn: "Mozzarella, Boursin, Chicken, Merguez, Onions, BBQ Sauce", price: "11.00", order: 17 },
  ].map(p => ({ ...p, categoryId: tomateCatId, imageUrl: null, available: true }));

  const cremePizzas = [
    { name: "Saumon", nameFr: "Saumon", nameEn: "Salmon", description: "Mozzarella, Saumon Fumé, Oignons, Aneth", descriptionFr: "Mozzarella, Saumon Fumé, Oignons, Aneth", descriptionEn: "Mozzarella, Smoked Salmon, Onions, Dill", price: "11.00", order: 1 },
    { name: "Mardilles", nameFr: "Mardilles", nameEn: "Mardilles", description: "Mozzarella, Maroilles", descriptionFr: "Mozzarella, Maroilles", descriptionEn: "Mozzarella, Maroilles Cheese", price: "11.00", order: 2 },
    { name: "Kebab", nameFr: "Kebab", nameEn: "Kebab", description: "Mozzarella, Viande de Kebab, Oignons, Pomme de Terre, Sauce Blanche", descriptionFr: "Mozzarella, Viande de Kebab, Oignons, Pomme de Terre, Sauce Blanche", descriptionEn: "Mozzarella, Kebab Meat, Onions, Potato, White Sauce", price: "11.00", order: 3 },
    { name: "Chèvre", nameFr: "Chèvre", nameEn: "Goat Cheese", description: "Mozzarella, Chèvre, Miel, Salade, Noix", descriptionFr: "Mozzarella, Chèvre, Miel, Salade, Noix", descriptionEn: "Mozzarella, Goat Cheese, Honey, Salad, Walnuts", price: "11.00", order: 4 },
    { name: "Le Boursin", nameFr: "Le Boursin", nameEn: "The Boursin", description: "Mozzarella, Boursin, Pomme de Terre", descriptionFr: "Mozzarella, Boursin, Pomme de Terre", descriptionEn: "Mozzarella, Boursin, Potato", price: "11.00", order: 5 },
    { name: "Gorgonzola", nameFr: "Gorgonzola", nameEn: "Gorgonzola", description: "Mozzarella, Gorgonzola", descriptionFr: "Mozzarella, Gorgonzola", descriptionEn: "Mozzarella, Gorgonzola", price: "11.00", order: 6 },
    { name: "Burger", nameFr: "Burger", nameEn: "Burger", description: "Mozzarella, Viande Hachée, Oignons, Poivrons, Sauce Burger", descriptionFr: "Mozzarella, Viande Hachée, Oignons, Poivrons, Sauce Burger", descriptionEn: "Mozzarella, Ground Beef, Onions, Peppers, Burger Sauce", price: "11.00", order: 7 },
    { name: "Chicken Thaï", nameFr: "Chicken Thaï", nameEn: "Thai Chicken", description: "Mozzarella, Poulet, Poivron, Oignons, Sauce Chili Thaï Piquante", descriptionFr: "Mozzarella, Poulet, Poivron, Oignons, Sauce Chili Thaï Piquante", descriptionEn: "Mozzarella, Chicken, Pepper, Onions, Spicy Thai Chili Sauce", price: "11.00", order: 8 },
    { name: "La Figue", nameFr: "La Figue", nameEn: "The Fig", description: "Mozzarella, Chèvre Miel, Figues Sèches", descriptionFr: "Mozzarella, Chèvre Miel, Figues Sèches", descriptionEn: "Mozzarella, Honey Goat Cheese, Dried Figs", price: "11.00", order: 9 },
    { name: "Suprême", nameFr: "Suprême", nameEn: "Supreme", description: "Mozzarella, Pomme de Terre, Viande Hachée, Oignons", descriptionFr: "Mozzarella, Pomme de Terre, Viande Hachée, Oignons", descriptionEn: "Mozzarella, Potato, Ground Beef, Onions", price: "11.00", order: 10 },
    { name: "Chef", nameFr: "Chef", nameEn: "Chef", description: "Mozzarella, Viande Hachée, Poulet, Pomme de Terre, Oignons", descriptionFr: "Mozzarella, Viande Hachée, Poulet, Pomme de Terre, Oignons", descriptionEn: "Mozzarella, Ground Beef, Chicken, Potato, Onions", price: "11.00", order: 11 },
    { name: "Latina", nameFr: "Latina", nameEn: "Latina", description: "Mozzarella, Saumon Fumé, Pomme de Terre, Oignons", descriptionFr: "Mozzarella, Saumon Fumé, Pomme de Terre, Oignons", descriptionEn: "Mozzarella, Smoked Salmon, Potato, Onions", price: "11.00", order: 12 },
    { name: "Tartiflette", nameFr: "Tartiflette", nameEn: "Tartiflette", description: "Mozzarella, Poulet, Pomme de Terre, Oignon, Reblochon", descriptionFr: "Mozzarella, Poulet, Pomme de Terre, Oignon, Reblochon", descriptionEn: "Mozzarella, Chicken, Potato, Onion, Reblochon", price: "11.00", order: 13 },
    { name: "Savoyarde", nameFr: "Savoyarde", nameEn: "Savoyard", description: "Mozzarella, Lardon, Oignon, Pomme de Terre", descriptionFr: "Mozzarella, Lardon, Oignon, Pomme de Terre", descriptionEn: "Mozzarella, Bacon, Onion, Potato", price: "11.00", order: 14 },
    { name: "Indienne", nameFr: "Indienne", nameEn: "Indian", description: "Mozzarella, Poulet, Oignons, Maïs, Sauce Curry", descriptionFr: "Mozzarella, Poulet, Oignons, Maïs, Sauce Curry", descriptionEn: "Mozzarella, Chicken, Onions, Corn, Curry Sauce", price: "11.00", order: 15 },
  ].map(p => ({ ...p, categoryId: cremeCatId, imageUrl: null, available: true }));

  await db.insert(menuItems).values([...tomatePizzas, ...cremePizzas]);
  console.log(`Created ${tomatePizzas.length} sauce tomate + ${cremePizzas.length} crème fraîche pizzas`);

  const burgerItems = [
    { categoryId: burgerCatId, name: "Cheese Burger", nameFr: "Cheese Burger", nameEn: "Cheese Burger", description: "Seul 5,50€ | Menu 8,50€ - Supplément: Galette PDT / Chèvre / Gorgonzola +1€ | Viande / Jambon dinde +2€", descriptionFr: "Seul 5,50€ | Menu 8,50€ - Supplément: Galette PDT / Chèvre / Gorgonzola +1€ | Viande / Jambon dinde +2€", descriptionEn: "Solo 5,50€ | Menu 8,50€", price: "5.50", imageUrl: null, available: true, order: 1 },
    { categoryId: burgerCatId, name: "Fish Burger", nameFr: "Fish Burger", nameEn: "Fish Burger", description: "Seul 5,50€ | Menu 8,50€ - Supplément: Galette PDT / Chèvre / Gorgonzola +1€ | Viande / Jambon dinde +2€", descriptionFr: "Seul 5,50€ | Menu 8,50€ - Supplément: Galette PDT / Chèvre / Gorgonzola +1€ | Viande / Jambon dinde +2€", descriptionEn: "Solo 5,50€ | Menu 8,50€", price: "5.50", imageUrl: null, available: true, order: 2 },
    { categoryId: burgerCatId, name: "Chicken Burger", nameFr: "Chicken Burger", nameEn: "Chicken Burger", description: "Seul 5,50€ | Menu 8,50€ - Supplément: Galette PDT / Chèvre / Gorgonzola +1€ | Viande / Jambon dinde +2€", descriptionFr: "Seul 5,50€ | Menu 8,50€ - Supplément: Galette PDT / Chèvre / Gorgonzola +1€ | Viande / Jambon dinde +2€", descriptionEn: "Solo 5,50€ | Menu 8,50€", price: "5.50", imageUrl: null, available: true, order: 3 },
    { categoryId: burgerCatId, name: "Tenders Burger", nameFr: "Tenders Burger", nameEn: "Tenders Burger", description: "Seul 6,00€ | Menu 9,00€ - Supplément: Galette PDT / Chèvre / Gorgonzola +1€ | Viande / Jambon dinde +2€", descriptionFr: "Seul 6,00€ | Menu 9,00€ - Supplément: Galette PDT / Chèvre / Gorgonzola +1€ | Viande / Jambon dinde +2€", descriptionEn: "Solo 6,00€ | Menu 9,00€", price: "6.00", imageUrl: null, available: true, order: 4 },
  ];
  await db.insert(menuItems).values(burgerItems);
  console.log("4 burger items created");

  await db.insert(menuItems).values([{
    categoryId: roulesCatId, name: "Compose ton Roulé", nameFr: "Compose ton Roulé", nameEn: "Build Your Wrap",
    description: "6€ - Viande: Poulet / Kebab / Viande Hachée | 2 légumes au choix | Sauce au choix | Extra +1€",
    descriptionFr: "6€ - Viande: Poulet / Kebab / Viande Hachée | 2 légumes au choix | Sauce au choix | Extra +1€",
    descriptionEn: "6€ - Meat: Chicken / Kebab / Ground Beef | 2 vegetables of your choice | Sauce of your choice | Extra +1€",
    price: "6.00", imageUrl: null, available: true, order: 1,
  }]);
  console.log("Roulé item created");

  await db.insert(menuItems).values([{
    categoryId: dessertsCatId, name: "Tiramisu", nameFr: "Tiramisu", nameEn: "Tiramisu",
    description: "Dessert italien traditionnel au café", descriptionFr: "Dessert italien traditionnel au café", descriptionEn: "Traditional Italian coffee dessert",
    price: "5.50", imageUrl: null, available: true, order: 1,
  }]);
  console.log("Tiramisu created");

  const finalItems = await db.select().from(menuItems);
  console.log(`\nTotal items: ${finalItems.length}`);
  console.log("Database seeded successfully!");
  await pool.end();
  process.exit(0);
}

seed().catch(e => { console.error("Seeding failed:", e); process.exit(1); });
