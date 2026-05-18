import { pgTable, serial, text, timestamp, boolean } from "drizzle-orm/pg-core";

export const emailSubscribers = pgTable("email_subscribers", {
  id: serial("id").primaryKey(),
  email: text("email").notNull().unique(),
  verificationCode: text("verification_code").notNull(),
  verified: boolean("verified").notNull().default(false),
  codeExpiresAt: timestamp("code_expires_at", { withTimezone: true }).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});
