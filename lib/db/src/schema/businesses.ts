import { pgTable, serial, text, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const businesses = pgTable("businesses", {
  id: serial("id").primaryKey(),
  ownerId: text("owner_id"),
  title: text("title").notNull(),
  description: text("description").default("").notNull(),
  contacts: text("contacts").default("{}").notNull(),
  tags: text("tags").default("[]").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const insertBusinessSchema = createInsertSchema(businesses).omit({ id: true, createdAt: true });

export type Business = typeof businesses.$inferSelect;
export type InsertBusiness = z.infer<typeof insertBusinessSchema>;
