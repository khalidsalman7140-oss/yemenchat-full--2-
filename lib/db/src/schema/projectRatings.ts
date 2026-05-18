import { pgTable, serial, text, timestamp, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

import { projects } from "./projects";

export const projectRatings = pgTable("project_ratings", {
  id: serial("id").primaryKey(),
  projectId: integer("project_id").notNull().references(() => projects.id, { onDelete: "cascade" }),
  userId: text("user_id").notNull(),
  rating: integer("rating").notNull(),
  comment: text("comment"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const insertProjectRatingSchema = createInsertSchema(projectRatings).omit({
  id: true,
  createdAt: true,
});

export type ProjectRating = typeof projectRatings.$inferSelect;
export type InsertProjectRating = z.infer<typeof insertProjectRatingSchema>;
