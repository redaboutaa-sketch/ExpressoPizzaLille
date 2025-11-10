import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertReviewSchema, insertOrderSchema, insertOrderItemSchema } from "@shared/schema";

export async function registerRoutes(app: Express): Promise<Server> {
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
      console.log("Order request body:", JSON.stringify(req.body, null, 2));
      const { order, items } = req.body;
      
      if (!order || !items) {
        console.error("Missing order or items in request body");
        return res.status(400).json({ error: "Missing order or items" });
      }

      console.log("Validating order:", order);
      const validatedOrder = insertOrderSchema.parse(order);
      console.log("Order validated successfully");
      
      const createdOrder = await storage.createOrder(validatedOrder);
      console.log("Order created:", createdOrder.id);
      
      const orderItems = await Promise.all(
        items.map((item: any) => {
          const validated = insertOrderItemSchema.parse({
            ...item,
            orderId: createdOrder.id,
          });
          return storage.createOrderItem(validated);
        })
      );

      console.log("Order items created:", orderItems.length);
      res.status(201).json({ order: createdOrder, items: orderItems });
    } catch (error) {
      console.error("Failed to create order:", error);
      if (error instanceof Error) {
        console.error("Error message:", error.message);
        console.error("Error stack:", error.stack);
      }
      res.status(400).json({ error: "Invalid order data", details: error instanceof Error ? error.message : "Unknown error" });
    }
  });

  const httpServer = createServer(app);

  return httpServer;
}
