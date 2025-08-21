import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { insertMenuItemSchema, insertMenuCategorySchema, insertBlogPostSchema, insertAccountRequestSchema } from "@shared/schema";
import { z } from "zod";

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth middleware
  await setupAuth(app);

  // Middleware to check user role
  const requireRole = (roles: string[]) => {
    return async (req: any, res: any, next: any) => {
      const userId = req.user?.claims?.sub;
      if (!userId) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      const user = await storage.getUser(userId);
      if (!user || !roles.includes(user.role)) {
        return res.status(403).json({ message: "Insufficient permissions" });
      }

      req.currentUser = user;
      next();
    };
  };

  // Auth routes
  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // Menu routes
  app.get('/api/menu/categories', async (req, res) => {
    try {
      const categories = await storage.getMenuCategories();
      res.json(categories);
    } catch (error) {
      console.error("Error fetching menu categories:", error);
      res.status(500).json({ message: "Failed to fetch menu categories" });
    }
  });

  app.get('/api/menu/items', async (req, res) => {
    try {
      const items = await storage.getMenuItems();
      res.json(items);
    } catch (error) {
      console.error("Error fetching menu items:", error);
      res.status(500).json({ message: "Failed to fetch menu items" });
    }
  });

  app.get('/api/menu/items/:categoryId', async (req, res) => {
    try {
      const { categoryId } = req.params;
      const items = await storage.getMenuItemsByCategory(categoryId);
      res.json(items);
    } catch (error) {
      console.error("Error fetching menu items:", error);
      res.status(500).json({ message: "Failed to fetch menu items" });
    }
  });

  app.post('/api/menu/categories', isAuthenticated, requireRole(['admin', 'highadmin']), async (req: any, res) => {
    try {
      const categoryData = insertMenuCategorySchema.parse(req.body);
      const category = await storage.createMenuCategory(categoryData);
      res.json(category);
    } catch (error) {
      console.error("Error creating menu category:", error);
      res.status(500).json({ message: "Failed to create menu category" });
    }
  });

  app.post('/api/menu/items', isAuthenticated, requireRole(['admin', 'highadmin']), async (req: any, res) => {
    try {
      const itemData = insertMenuItemSchema.parse(req.body);
      const item = await storage.createMenuItem(itemData);
      res.json(item);
    } catch (error) {
      console.error("Error creating menu item:", error);
      res.status(500).json({ message: "Failed to create menu item" });
    }
  });

  app.put('/api/menu/items/:id', isAuthenticated, requireRole(['admin', 'highadmin']), async (req: any, res) => {
    try {
      const { id } = req.params;
      const itemData = insertMenuItemSchema.partial().parse(req.body);
      const item = await storage.updateMenuItem(id, itemData);
      if (!item) {
        return res.status(404).json({ message: "Menu item not found" });
      }
      res.json(item);
    } catch (error) {
      console.error("Error updating menu item:", error);
      res.status(500).json({ message: "Failed to update menu item" });
    }
  });

  // Order routes
  app.post('/api/orders', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { items } = req.body;
      
      if (!items || !Array.isArray(items) || items.length === 0) {
        return res.status(400).json({ message: "Order items are required" });
      }

      let totalAmount = 0;
      const orderItems = [];

      for (const item of items) {
        const menuItem = await storage.getMenuItems().then(items => 
          items.find(mi => mi.id === item.menuItemId)
        );
        
        if (!menuItem || menuItem.stock < item.quantity) {
          return res.status(400).json({ 
            message: `Insufficient stock for ${menuItem?.name || 'item'}` 
          });
        }

        const itemTotal = parseFloat(menuItem.price) * item.quantity;
        totalAmount += itemTotal;

        orderItems.push({
          menuItemId: item.menuItemId,
          quantity: item.quantity,
          unitPrice: menuItem.price,
          totalPrice: itemTotal.toFixed(2),
        });
      }

      const order = await storage.createOrder(
        {
          userId,
          totalAmount: totalAmount.toFixed(2),
          status: "confirmed",
        },
        orderItems
      );

      res.json(order);
    } catch (error) {
      console.error("Error creating order:", error);
      res.status(500).json({ message: "Failed to create order" });
    }
  });

  app.get('/api/orders/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const orders = await storage.getUserOrders(userId);
      res.json(orders);
    } catch (error) {
      console.error("Error fetching user orders:", error);
      res.status(500).json({ message: "Failed to fetch orders" });
    }
  });

  app.get('/api/orders/today', isAuthenticated, requireRole(['admin', 'highadmin']), async (req: any, res) => {
    try {
      const orders = await storage.getTodayOrders();
      res.json(orders);
    } catch (error) {
      console.error("Error fetching today's orders:", error);
      res.status(500).json({ message: "Failed to fetch today's orders" });
    }
  });

  // Blog routes
  app.get('/api/blog/posts', async (req, res) => {
    try {
      const posts = await storage.getBlogPosts();
      res.json(posts);
    } catch (error) {
      console.error("Error fetching blog posts:", error);
      res.status(500).json({ message: "Failed to fetch blog posts" });
    }
  });

  app.post('/api/blog/posts', isAuthenticated, requireRole(['highadmin']), async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const postData = insertBlogPostSchema.parse({
        ...req.body,
        authorId: userId,
      });
      const post = await storage.createBlogPost(postData);
      res.json(post);
    } catch (error) {
      console.error("Error creating blog post:", error);
      res.status(500).json({ message: "Failed to create blog post" });
    }
  });

  // Account request routes
  app.post('/api/account-requests', async (req, res) => {
    try {
      const requestData = insertAccountRequestSchema.parse(req.body);
      const request = await storage.createAccountRequest(requestData);
      res.json(request);
    } catch (error) {
      console.error("Error creating account request:", error);
      res.status(500).json({ message: "Failed to create account request" });
    }
  });

  app.get('/api/account-requests/pending', isAuthenticated, requireRole(['admin', 'highadmin']), async (req: any, res) => {
    try {
      const requests = await storage.getPendingAccountRequests();
      res.json(requests);
    } catch (error) {
      console.error("Error fetching pending requests:", error);
      res.status(500).json({ message: "Failed to fetch pending requests" });
    }
  });

  app.put('/api/account-requests/:id/review', isAuthenticated, requireRole(['admin', 'highadmin']), async (req: any, res) => {
    try {
      const { id } = req.params;
      const { status } = req.body;
      const reviewerId = req.user.claims.sub;
      
      const request = await storage.reviewAccountRequest(id, status, reviewerId);
      if (!request) {
        return res.status(404).json({ message: "Account request not found" });
      }
      
      res.json(request);
    } catch (error) {
      console.error("Error reviewing account request:", error);
      res.status(500).json({ message: "Failed to review account request" });
    }
  });

  // User management routes (High Admin only)
  app.put('/api/users/:id/role', isAuthenticated, requireRole(['highadmin']), async (req: any, res) => {
    try {
      const { id } = req.params;
      const { role } = req.body;
      
      if (!['student', 'admin', 'highadmin'].includes(role)) {
        return res.status(400).json({ message: "Invalid role" });
      }
      
      const user = await storage.updateUserRole(id, role);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      
      res.json(user);
    } catch (error) {
      console.error("Error updating user role:", error);
      res.status(500).json({ message: "Failed to update user role" });
    }
  });

  app.put('/api/users/:id/status', isAuthenticated, requireRole(['highadmin']), async (req: any, res) => {
    try {
      const { id } = req.params;
      const { status } = req.body;
      
      if (!['pending', 'active', 'suspended'].includes(status)) {
        return res.status(400).json({ message: "Invalid status" });
      }
      
      const user = await storage.updateUserStatus(id, status);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      
      res.json(user);
    } catch (error) {
      console.error("Error updating user status:", error);
      res.status(500).json({ message: "Failed to update user status" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
