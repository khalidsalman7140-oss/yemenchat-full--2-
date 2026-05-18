import { pgTable, serial, text, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const auditLogs = pgTable("audit_logs", {
  id: serial("id").primaryKey(),
  ts: timestamp("ts", { withTimezone: true }).defaultNow().notNull(),
  type: text("type").notNull(),
  userId: text("user_id").default("").notNull(),
  title: text("title").default("").notNull(),
  payload: text("payload").default("").notNull(),
  processed: text("processed").default("false").notNull(),
});

export const insertAuditSchema = createInsertSchema(auditLogs).omit({ id: true, ts: true });

export type AuditLog = typeof auditLogs.$inferSelect;
export type InsertAudit = z.infer<typeof insertAuditSchema>;
