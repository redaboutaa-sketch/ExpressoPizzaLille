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

  const hashedPassword = await bcrypt.hash("Samiradmin2026", 10);
  await db.insert(users).values({ username: "admin", password: hashedPassword, isAdmin: true }).onConflictDoNothing();
  console.log("Admin user ready");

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

  const mk = (fr: string, en: string, dfr: string, den: string, price: string, order: number) => ({
    nameFr: fr, nameEn: en, name: fr, description: dfr, descriptionFr: dfr, descriptionEn: den,
    price, imageUrl: null, available: true, order,
  });

  const tomatePizzas = [
    mk("Margherita",   "Margherita",  "Mozzarella, basilic",                                                           "Mozzarella, basil",                                                         "11.00", 1),
    mk("Sicilienne",   "Sicilian",    "Mozzarella, anchois, câpres, olives, origan",                                   "Mozzarella, anchovies, capers, olives, oregano",                            "11.00", 2),
    mk("Reine",        "Queen",       "Mozzarella, jambon, champignon, origan",                                        "Mozzarella, ham, mushroom, oregano",                                        "11.00", 3),
    mk("Chicken",      "Chicken",     "Mozzarella, poulet, oignons, poivrons, olives",                                 "Mozzarella, chicken, onions, peppers, olives",                              "11.00", 4),
    mk("Thon",         "Tuna",        "Mozzarella, thon, oignons, poivrons",                                           "Mozzarella, tuna, onions, peppers",                                         "11.00", 5),
    mk("Végétarienne", "Vegetarian",  "Mozzarella, champignons, artichauts, olives, poivrons, oignons",                "Mozzarella, mushrooms, artichokes, olives, peppers, onions",                "11.00", 6),
    mk("Bolognaise",   "Bolognese",   "Mozzarella, sauce bolognaise à la viande hachée",                               "Mozzarella, bolognese sauce with ground beef",                              "11.00", 7),
    mk("Hawaïenne",    "Hawaiian",    "Mozzarella, jambon, poulet, ananas, oignons, sauce curry",                      "Mozzarella, ham, chicken, pineapple, onions, curry sauce",                  "11.00", 8),
    mk("Calzone",      "Calzone",     "Mozzarella, jambon, poivron, fromage, champignons",                             "Mozzarella, ham, pepper, cheese, mushrooms",                                "11.00", 9),
    mk("Spéciale",     "Special",     "Mozzarella, merguez, oignons, chorizo, œuf",                                    "Mozzarella, merguez, onions, chorizo, egg",                                 "11.00", 10),
    mk("Cannibale",    "Cannibal",    "Mozzarella, bolognaise, merguez, jambon",                                       "Mozzarella, bolognese, merguez, ham",                                       "11.00", 11),
    mk("4 Fromages",   "4 Cheeses",   "Mozzarella, chèvre, gorgonzola, emmental, origan",                              "Mozzarella, goat cheese, gorgonzola, emmental, oregano",                    "11.00", 12),
    mk("Fruit de Mer", "Seafood",     "Mozzarella, fruit de mer, ail, origan",                                         "Mozzarella, seafood, garlic, oregano",                                      "11.00", 13),
    mk("Orientale",    "Oriental",    "Mozzarella, merguez, œuf, poivrons, oignons, origan",                           "Mozzarella, merguez, egg, peppers, onions, oregano",                        "11.00", 14),
    mk("Expresso",     "Expresso",    "Mozzarella, poulet, œuf, merguez, oignons, olives, champignons, poivrons",      "Mozzarella, chicken, egg, merguez, onions, olives, mushrooms, peppers",     "11.00", 15),
    mk("Royale",       "Royal",       "Mozzarella, sauce BBQ, viande hachée, oignons, champignons, olives",            "Mozzarella, BBQ sauce, ground beef, onions, mushrooms, olives",             "11.00", 16),
    mk("Buffalo",      "Buffalo",     "Mozzarella, boursin, poulet, merguez, oignons, sauce BBQ",                      "Mozzarella, boursin, chicken, merguez, onions, BBQ sauce",                  "11.00", 17),
  ].map(p => ({ ...p, categoryId: tomateCatId }));

  const cremePizzas = [
    mk("Saumon",       "Salmon",      "Mozzarella, saumon fumé, oignons, aneth",                                       "Mozzarella, smoked salmon, onions, dill",                                   "11.00", 1),
    mk("Maroilles",    "Maroilles",   "Mozzarella, maroilles",                                                         "Mozzarella, maroilles cheese",                                              "11.00", 2),
    mk("Kebab",        "Kebab",       "Mozzarella, viande de kebab, oignons, pomme de terre, sauce blanche",           "Mozzarella, kebab meat, onions, potato, white sauce",                       "11.00", 3),
    mk("Chèvre",       "Goat Cheese", "Mozzarella, chèvre, miel, salade, noix",                                        "Mozzarella, goat cheese, honey, salad, walnuts",                            "11.00", 4),
    mk("Le Boursin",   "The Boursin", "Mozzarella, poulet, boursin, pomme de terre",                                   "Mozzarella, chicken, boursin, potato",                                      "11.00", 5),
    mk("Gorgonzola",   "Gorgonzola",  "Mozzarella, gorgonzola",                                                        "Mozzarella, gorgonzola",                                                    "11.00", 6),
    mk("Burger",       "Burger",      "Mozzarella, viande hachée, oignons, poivrons, sauce burger",                    "Mozzarella, ground beef, onions, peppers, burger sauce",                    "11.00", 7),
    mk("Chicken Thaï", "Thai Chicken","Mozzarella, poulet, poivron, oignons, sauce chili thaï piquante",               "Mozzarella, chicken, pepper, onions, spicy Thai chili sauce",               "11.00", 8),
    mk("La Figue",     "The Fig",     "Mozzarella, chèvre, miel, figues sèches",                                       "Mozzarella, goat cheese, honey, dried figs",                                "11.00", 9),
    mk("Suprême",      "Supreme",     "Mozzarella, pomme de terre, viande hachée, oignons",                            "Mozzarella, potato, ground beef, onions",                                   "11.00", 10),
    mk("Chef",         "Chef",        "Mozzarella, viande hachée, poulet, pomme de terre, oignons",                    "Mozzarella, ground beef, chicken, potato, onions",                          "11.00", 11),
    mk("Latina",       "Latina",      "Mozzarella, saumon fumé, pomme de terre, oignons",                              "Mozzarella, smoked salmon, potato, onions",                                 "11.00", 12),
    mk("Tartiflette",  "Tartiflette", "Mozzarella, poulet, pomme de terre, oignon",                                    "Mozzarella, chicken, potato, onion",                                        "11.00", 13),
    mk("Savoyarde",    "Savoyard",    "Mozzarella, lardon, oignon, pomme de terre",                                    "Mozzarella, bacon, onion, potato",                                          "11.00", 14),
    mk("Indienne",     "Indian",      "Mozzarella, poulet, oignons, maïs, sauce curry",                                "Mozzarella, chicken, onions, corn, curry sauce",                            "11.00", 15),
  ].map(p => ({ ...p, categoryId: cremeCatId }));

  await db.insert(menuItems).values([...tomatePizzas, ...cremePizzas]);

  const burgerItems = [
    { ...mk("Cheese Burger",  "Cheese Burger",  "Seul 5,50€ | Menu 8,50€ — Steak, fromage, crudités, sauce",                       "Solo 5,50€ | Menu 8,50€ — Steak, cheese, salad, sauce",   "5.50", 1), categoryId: burgerCatId },
    { ...mk("Fish Burger",    "Fish Burger",    "Seul 5,50€ | Menu 8,50€ — Poisson pané, fromage, crudités, sauce fish",           "Solo 5,50€ | Menu 8,50€ — Breaded fish, cheese, salad",   "5.50", 2), categoryId: burgerCatId },
    { ...mk("Chicken Burger", "Chicken Burger", "Seul 5,50€ | Menu 8,50€ — Poulet, fromage, crudités, sauce",                      "Solo 5,50€ | Menu 8,50€ — Chicken, cheese, salad, sauce", "5.50", 3), categoryId: burgerCatId },
    { ...mk("Tenders Burger", "Tenders Burger", "Seul 6,00€ | Menu 9,00€ — Tenders, fromage, crudités, sauce",                     "Solo 6,00€ | Menu 9,00€ — Tenders, cheese, salad, sauce", "6.00", 4), categoryId: burgerCatId },
  ];
  await db.insert(menuItems).values(burgerItems);

  await db.insert(menuItems).values([{
    ...mk("Compose ton Roulé", "Build Your Wrap",
      "6€ — Viande: Poulet / Kebab / Viande Hachée | 2 légumes au choix | Sauce au choix | Extra +1€",
      "6€ — Meat: Chicken / Kebab / Ground Beef | 2 vegetables of your choice | Sauce of your choice | Extra +1€",
      "6.00", 1),
    categoryId: roulesCatId,
  }]);

  await db.insert(menuItems).values([{
    ...mk("Tiramisu", "Tiramisu",
      "Dessert italien traditionnel au café — Caramel, Spéculos ou Oreo Chocolat",
      "Traditional Italian coffee dessert — Caramel, Speculoos or Chocolate Oreo",
      "5.50", 1),
    categoryId: dessertsCatId,
  }]);

  const total = await db.select().from(menuItems);
  console.log(`Done — ${total.length} items seeded.`);
  await pool.end();
  process.exit(0);
}

seed().catch(e => { console.error(e); process.exit(1); });
