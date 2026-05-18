import { pgTable, serial, text, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const agentJobs = pgTable("agent_jobs", {
  id: serial("id").primaryKey(),
  jobId: text("job_id").notNull(),
  userId: text("user_id").default("").notNull(),
  action: text("action").notNull(),
  payload: text("payload").default("").notNull(),
  status: text("status").default("queued").notNull(),
  result: text("result").default("").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const insertAgentJobSchema = createInsertSchema(agentJobs).omit({ id: true, createdAt: true });

export type AgentJob = typeof agentJobs.$inferSelect;
export type InsertAgentJob = z.infer<typeof insertAgentJobSchema>;
