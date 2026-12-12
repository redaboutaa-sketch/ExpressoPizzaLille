import type { Express } from "express";
import { createServer, type Server } from "http";
import type { IStorage } from "./storage";
import { insertReviewSchema, insertOrderSchema, insertOrderItemSchema, insertUserSchema, insertMenuItemSchema, insertMenuCategorySchema } from "@shared/schema";
import passport from "passport";
import bcrypt from "bcryptjs";
import { requireAdmin, isAdminUser, loginRateLimit, recordLoginFailure, clearLoginFailures } from "./auth";
import { pool } from "./db";

// Champs modifiables par l'administration (les clés inconnues sont ignorées, les types validés).
const updateMenuItemSchema = insertMenuItemSchema.partial();
const updateCategorySchema = insertMenuCategorySchema.partial();
const ORDER_STATUSES = ["pending", "confirmed", "preparing", "ready", "delivered", "completed", "cancelled"];

export async function registerRoutes(app: Express, storage: IStorage): Promise<Server> {
  // Sonde de santé (Docker healthcheck / supervision) : vérifie l'accès à la base.
  app.get("/api/healthz", async (_req, res) => {
    try {
      await pool.query("SELECT 1");
      res.json({ status: "ok" });
    } catch {
      res.status(503).json({ status: "db_unavailable" });
    }
  });

  app.get("/api/categories", async (_req, res) => {
    try {
      const categories = await storage.getCategories();
      res.json(categories);
    } catch (error) {
      console.error("Failed to fetch categories:", error);
      res.status(500).json({ error: "Failed to fetch categories" });
    }
  });

  app.get("/api/menu-items", async (req, res) => {
    try {
      const categoryId = req.query.categoryId as string | undefined;
      const items = await storage.getMenuItems(categoryId);
      res.json(items);
    } catch (error) {
      console.error("Failed to fetch menu items:", error);
      res.status(500).json({ error: "Failed to fetch menu items" });
    }
  });

  app.get("/api/menu-items/:id", async (req, res) => {
    try {
      const item = await storage.getMenuItem(req.params.id);
      if (!item) {
        return res.status(404).json({ error: "Menu item not found" });
      }
      res.json(item);
    } catch (error) {
      console.error("Failed to fetch menu item:", error);
      res.status(500).json({ error: "Failed to fetch menu item" });
    }
  });

  app.get("/api/reviews", async (_req, res) => {
    try {
      const reviews = await storage.getReviews(true);
      res.json(reviews);
    } catch (error) {
      console.error("Failed to fetch reviews:", error);
      res.status(500).json({ error: "Failed to fetch reviews" });
    }
  });

  app.post("/api/reviews", async (req, res) => {
    try {
      const validated = insertReviewSchema.parse(req.body);
      const review = await storage.createReview(validated);
      res.status(201).json(review);
    } catch (error) {
      console.error("Failed to create review:", error);
      res.status(400).json({ error: "Invalid review data" });
    }
  });

  app.post("/api/orders", async (req, res) => {
    try {
      const { order, items } = req.body;
      if (!order || !items) {
        return res.status(400).json({ error: "Missing order or items" });
      }
      const validatedOrder = insertOrderSchema.parse(order);
      const createdOrder = await storage.createOrder(validatedOrder);
      const orderItems = await Promise.all(
        items.map((item: any) => {
          const validated = insertOrderItemSchema.parse({
            ...item,
            orderId: createdOrder.id,
          });
          return storage.createOrderItem(validated);
        })
      );
      res.status(201).json({ order: createdOrder, items: orderItems });
    } catch (error) {
      console.error("Failed to create order:", error);
      res.status(400).json({ error: "Invalid order data", details: error instanceof Error ? error.message : "Unknown error" });
    }
  });

  // Inscription publique désactivée par défaut (aucune fonctionnalité du site ne l'utilise ;
  // elle permettait de créer des comptes arbitraires). Réactivable via ALLOW_REGISTRATION=true.
  app.post("/api/auth/register", async (req, res) => {
    if (process.env.ALLOW_REGISTRATION !== "true") {
      return res.status(404).json({ error: "Not found" });
    }
    try {
      const { username, password } = insertUserSchema.parse(req.body);
      const existingUser = await storage.getUserByUsername(username);
      if (existingUser) {
        return res.status(400).json({ error: "Nom d'utilisateur déjà pris" });
      }
      const hashedPassword = await bcrypt.hash(password, 12);
      const user = await storage.createUser({ username, password: hashedPassword });
      res.status(201).json({ message: "Utilisateur créé avec succès", userId: user.id });
    } catch (error) {
      console.error("Failed to register user:", error);
      res.status(400).json({ error: "Invalid registration data" });
    }
  });

  app.post("/api/auth/login", loginRateLimit, (req, res, next) => {
    if (typeof req.body?.username !== "string" || typeof req.body?.password !== "string") {
      return res.status(400).json({ error: "Identifiant et mot de passe requis" });
    }
    passport.authenticate("local", (err: any, user: any, info: any) => {
      if (err) return next(err);
      if (!user) {
        recordLoginFailure(req);
        return res.status(401).json({ error: info?.message || "Échec de la connexion" });
      }
      // Nouvel identifiant de session à la connexion (protection contre la fixation de session).
      req.session.regenerate((err) => {
        if (err) return next(err);
        req.logIn(user, (err) => {
          if (err) return next(err);
          clearLoginFailures(req);
          return res.json({
            message: "Connexion réussie",
            user: { id: user.id, username: user.username, isAdmin: isAdminUser(user) },
          });
        });
      });
    })(req, res, next);
  });

  app.post("/api/auth/logout", (req, res) => {
    req.logout((err) => {
      if (err) return res.status(500).json({ error: "Échec de la déconnexion" });
      req.session.destroy(() => {
        res.clearCookie("epl.sid");
        res.json({ message: "Déconnexion réussie" });
      });
    });
  });

  app.get("/api/auth/me", (req, res) => {
    if (req.isAuthenticated()) {
      res.json({ user: { id: req.user.id, username: req.user.username, isAdmin: isAdminUser(req.user) } });
    } else {
      res.status(401).json({ error: "Non authentifié" });
    }
  });

  // ─── Admin routes ────────────────────────────────────────────────────────────

  app.post("/api/admin/categories", requireAdmin, async (req, res) => {
    try {
      const validated = insertMenuCategorySchema.parse(req.body);
      const category = await storage.createCategory(validated);
      res.status(201).json(category);
    } catch (error) {
      res.status(400).json({ error: "Invalid category data", details: error instanceof Error ? error.message : "Unknown" });
    }
  });

  app.put("/api/admin/categories/:id", requireAdmin, async (req, res) => {
    try {
      const updated = await storage.updateCategory(req.params.id, updateCategorySchema.parse(req.body));
      if (!updated) return res.status(404).json({ error: "Category not found" });
      res.json(updated);
    } catch (error) {
      res.status(400).json({ error: "Failed to update category" });
    }
  });

  app.delete("/api/admin/categories/:id", requireAdmin, async (req, res) => {
    try {
      await storage.deleteCategory(req.params.id);
      res.json({ message: "Category deleted" });
    } catch (error) {
      res.status(500).json({ error: "Failed to delete category" });
    }
  });

  app.post("/api/admin/menu-items", requireAdmin, async (req, res) => {
    try {
      const validated = insertMenuItemSchema.parse(req.body);
      const item = await storage.createMenuItem(validated);
      res.status(201).json(item);
    } catch (error) {
      res.status(400).json({ error: "Invalid menu item data", details: error instanceof Error ? error.message : "Unknown" });
    }
  });

  app.put("/api/admin/menu-items/:id", requireAdmin, async (req, res) => {
    try {
      const updated = await storage.updateMenuItem(req.params.id, updateMenuItemSchema.parse(req.body));
      if (!updated) return res.status(404).json({ error: "Menu item not found" });
      res.json(updated);
    } catch (error) {
      res.status(400).json({ error: "Failed to update menu item" });
    }
  });

  app.delete("/api/admin/menu-items/:id", requireAdmin, async (req, res) => {
    try {
      await storage.deleteMenuItem(req.params.id);
      res.json({ message: "Menu item deleted" });
    } catch (error) {
      res.status(500).json({ error: "Failed to delete menu item" });
    }
  });

  app.get("/api/admin/orders", requireAdmin, async (_req, res) => {
    try {
      const orders = await storage.getOrders();
      res.json(orders);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch orders" });
    }
  });

  app.put("/api/admin/orders/:id/status", requireAdmin, async (req, res) => {
    try {
      const { status } = req.body;
      if (typeof status !== "string" || !ORDER_STATUSES.includes(status)) {
        return res.status(400).json({ error: "Statut invalide" });
      }
      const updated = await storage.updateOrderStatus(req.params.id, status);
      if (!updated) return res.status(404).json({ error: "Order not found" });
      res.json(updated);
    } catch (error) {
      res.status(400).json({ error: "Failed to update order status" });
    }
  });

  app.get("/api/admin/reviews", requireAdmin, async (_req, res) => {
    try {
      const reviews = await storage.getReviews(false);
      res.json(reviews);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch reviews" });
    }
  });

  app.put("/api/admin/reviews/:id/approve", requireAdmin, async (req, res) => {
    try {
      const approved = await storage.approveReview(req.params.id);
      if (!approved) return res.status(404).json({ error: "Review not found" });
      res.json(approved);
    } catch (error) {
      res.status(500).json({ error: "Failed to approve review" });
    }
  });

  app.delete("/api/admin/reviews/:id", requireAdmin, async (req, res) => {
    try {
      await storage.deleteReview(req.params.id);
      res.json({ message: "Review deleted" });
    } catch (error) {
      res.status(500).json({ error: "Failed to delete review" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
