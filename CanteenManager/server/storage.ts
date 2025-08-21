import {
  users,
  menuCategories,
  menuItems,
  orders,
  orderItems,
  blogPosts,
  accountRequests,
  type User,
  type UpsertUser,
  type MenuCategory,
  type MenuItem,
  type Order,
  type OrderItem,
  type BlogPost,
  type AccountRequest,
  type InsertMenuCategory,
  type InsertMenuItem,
  type InsertOrder,
  type InsertOrderItem,
  type InsertBlogPost,
  type InsertAccountRequest,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, and, sql } from "drizzle-orm";

export interface IStorage {
  // User operations (required for Replit Auth)
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  updateUserRole(id: string, role: "student" | "admin" | "highadmin"): Promise<User | undefined>;
  updateUserStatus(id: string, status: "pending" | "active" | "suspended"): Promise<User | undefined>;

  // Menu operations
  getMenuCategories(): Promise<MenuCategory[]>;
  getMenuItems(): Promise<MenuItem[]>;
  getMenuItemsByCategory(categoryId: string): Promise<MenuItem[]>;
  createMenuCategory(category: InsertMenuCategory): Promise<MenuCategory>;
  createMenuItem(item: InsertMenuItem): Promise<MenuItem>;
  updateMenuItem(id: string, item: Partial<InsertMenuItem>): Promise<MenuItem | undefined>;
  updateMenuItemStock(id: string, stock: number): Promise<MenuItem | undefined>;

  // Order operations
  createOrder(order: InsertOrder, items: InsertOrderItem[]): Promise<Order>;
  getUserOrders(userId: string): Promise<Order[]>;
  getTodayOrders(): Promise<Order[]>;
  getOrderWithItems(orderId: string): Promise<Order & { items: OrderItem[] } | undefined>;

  // Blog operations
  getBlogPosts(): Promise<BlogPost[]>;
  createBlogPost(post: InsertBlogPost): Promise<BlogPost>;
  updateBlogPost(id: string, post: Partial<InsertBlogPost>): Promise<BlogPost | undefined>;

  // Account request operations
  getPendingAccountRequests(): Promise<AccountRequest[]>;
  createAccountRequest(request: InsertAccountRequest): Promise<AccountRequest>;
  reviewAccountRequest(id: string, status: string, reviewerId: string): Promise<AccountRequest | undefined>;
}

export class DatabaseStorage implements IStorage {
  // User operations
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  async updateUserRole(id: string, role: "student" | "admin" | "highadmin"): Promise<User | undefined> {
    const [user] = await db
      .update(users)
      .set({ role, updatedAt: new Date() })
      .where(eq(users.id, id))
      .returning();
    return user;
  }

  async updateUserStatus(id: string, status: "pending" | "active" | "suspended"): Promise<User | undefined> {
    const [user] = await db
      .update(users)
      .set({ status, updatedAt: new Date() })
      .where(eq(users.id, id))
      .returning();
    return user;
  }

  // Menu operations
  async getMenuCategories(): Promise<MenuCategory[]> {
    return await db.select().from(menuCategories).orderBy(menuCategories.sortOrder);
  }

  async getMenuItems(): Promise<MenuItem[]> {
    return await db.select().from(menuItems).orderBy(menuItems.name);
  }

  async getMenuItemsByCategory(categoryId: string): Promise<MenuItem[]> {
    return await db
      .select()
      .from(menuItems)
      .where(eq(menuItems.categoryId, categoryId))
      .orderBy(menuItems.name);
  }

  async createMenuCategory(category: InsertMenuCategory): Promise<MenuCategory> {
    const [newCategory] = await db.insert(menuCategories).values(category).returning();
    return newCategory;
  }

  async createMenuItem(item: InsertMenuItem): Promise<MenuItem> {
    const [newItem] = await db.insert(menuItems).values(item).returning();
    return newItem;
  }

  async updateMenuItem(id: string, item: Partial<InsertMenuItem>): Promise<MenuItem | undefined> {
    const [updatedItem] = await db
      .update(menuItems)
      .set({ ...item, updatedAt: new Date() })
      .where(eq(menuItems.id, id))
      .returning();
    return updatedItem;
  }

  async updateMenuItemStock(id: string, stock: number): Promise<MenuItem | undefined> {
    const [updatedItem] = await db
      .update(menuItems)
      .set({ stock, updatedAt: new Date() })
      .where(eq(menuItems.id, id))
      .returning();
    return updatedItem;
  }

  // Order operations
  async createOrder(order: InsertOrder, items: InsertOrderItem[]): Promise<Order> {
    return await db.transaction(async (tx) => {
      const [newOrder] = await tx.insert(orders).values(order).returning();
      
      for (const item of items) {
        await tx.insert(orderItems).values({
          ...item,
          orderId: newOrder.id,
        });
        
        // Update stock
        await tx
          .update(menuItems)
          .set({ 
            stock: sql`${menuItems.stock} - ${item.quantity}`,
            updatedAt: new Date()
          })
          .where(eq(menuItems.id, item.menuItemId));
      }
      
      return newOrder;
    });
  }

  async getUserOrders(userId: string): Promise<Order[]> {
    return await db
      .select()
      .from(orders)
      .where(eq(orders.userId, userId))
      .orderBy(desc(orders.orderDate));
  }

  async getTodayOrders(): Promise<Order[]> {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    return await db
      .select()
      .from(orders)
      .where(and(
        sql`${orders.orderDate} >= ${today}`,
        sql`${orders.orderDate} < ${tomorrow}`
      ))
      .orderBy(desc(orders.orderDate));
  }

  async getOrderWithItems(orderId: string): Promise<Order & { items: OrderItem[] } | undefined> {
    const [order] = await db.select().from(orders).where(eq(orders.id, orderId));
    if (!order) return undefined;

    const items = await db.select().from(orderItems).where(eq(orderItems.orderId, orderId));
    return { ...order, items };
  }

  // Blog operations
  async getBlogPosts(): Promise<BlogPost[]> {
    return await db
      .select()
      .from(blogPosts)
      .where(eq(blogPosts.isPublished, true))
      .orderBy(desc(blogPosts.publishedAt));
  }

  async createBlogPost(post: InsertBlogPost): Promise<BlogPost> {
    const [newPost] = await db.insert(blogPosts).values(post).returning();
    return newPost;
  }

  async updateBlogPost(id: string, post: Partial<InsertBlogPost>): Promise<BlogPost | undefined> {
    const [updatedPost] = await db
      .update(blogPosts)
      .set({ ...post, updatedAt: new Date() })
      .where(eq(blogPosts.id, id))
      .returning();
    return updatedPost;
  }

  // Account request operations
  async getPendingAccountRequests(): Promise<AccountRequest[]> {
    return await db
      .select()
      .from(accountRequests)
      .where(eq(accountRequests.status, "pending"))
      .orderBy(desc(accountRequests.createdAt));
  }

  async createAccountRequest(request: InsertAccountRequest): Promise<AccountRequest> {
    const [newRequest] = await db.insert(accountRequests).values(request).returning();
    return newRequest;
  }

  async reviewAccountRequest(id: string, status: string, reviewerId: string): Promise<AccountRequest | undefined> {
    const [updatedRequest] = await db
      .update(accountRequests)
      .set({
        status,
        reviewedAt: new Date(),
        reviewedBy: reviewerId,
      })
      .where(eq(accountRequests.id, id))
      .returning();
    return updatedRequest;
  }
}

export const storage = new DatabaseStorage();
