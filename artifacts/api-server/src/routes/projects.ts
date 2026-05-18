import { Router, type IRouter, type Request, type Response } from "express";
import { eq, sql } from "drizzle-orm";
import { getAuth, clerkClient } from "@clerk/express";
import { db, projects as projectsTable, conversations as conversationsTable, messages as messagesTable, projectRatings as projectRatingsTable, agentJobs as agentJobsTable } from "@workspace/db";

const router: IRouter = Router();

function isAdminUser(userId?: string) {
  if (!userId) return false;
  try {
    const adminEmail = process.env["ADMIN_EMAIL"] ?? "";
    // clerkClient usage requires async; but for simplicity, we'll check in endpoints where needed.
    return false;
  } catch {
    return false;
  }
}

router.post("/projects", async (req: Request, res: Response): Promise<void> => {
  const auth = getAuth(req);
  const userId = auth?.userId;
  if (!userId) { res.status(401).json({ error: "Unauthorized" }); return; }

  const { title, shortDescription, description, isPublic } = req.body as {
    title?: string; shortDescription?: string; description?: string; isPublic?: boolean;
  };

  if (!title) { res.status(400).json({ error: "missing_title" }); return; }

  // create a conversation for the project so students can discuss
  const [conversation] = await db.insert(conversationsTable).values({ userId, title }).returning();

  const [project] = await db.insert(projectsTable).values({
    ownerId: userId,
    title,
    shortDescription: shortDescription ?? null,
    description: description ?? null,
    // default to private unless explicitly true
    isPublic: isPublic === true,
    conversationId: conversation.id,
  }).returning();

  res.json({ ok: true, project });
});

router.get("/projects", async (req: Request, res: Response): Promise<void> => {
  const items = await db.select().from(projectsTable).where(eq(projectsTable.isPublic, true)).orderBy(projectsTable.createdAt.desc()).limit(50);
  res.json({ ok: true, projects: items });
});

router.get("/projects/mine", async (req: Request, res: Response): Promise<void> => {
  const auth = getAuth(req);
  const userId = auth?.userId;
  if (!userId) { res.status(401).json({ error: "Unauthorized" }); return; }
  const items = await db.select().from(projectsTable).where(eq(projectsTable.ownerId, userId)).orderBy(projectsTable.createdAt.desc());
  res.json({ ok: true, projects: items });
});

router.get("/projects/:id", async (req: Request, res: Response): Promise<void> => {
  const id = Number(req.params.id || 0);
  if (!id) { res.status(400).json({ error: "invalid_id" }); return; }
  const [project] = await db.select().from(projectsTable).where(eq(projectsTable.id, id));
  if (!project) { res.status(404).json({ error: "not_found" }); return; }

  // enforce privacy: if not public, only owner or admin can view
  if (!project.isPublic) {
    const auth = getAuth(req);
    const userId = auth?.userId;
    let allowed = false;
    if (userId && userId === project.ownerId) allowed = true;
    if (!allowed && userId) {
      try {
        const user = await clerkClient.users.getUser(userId);
        const email = user.emailAddresses?.[0]?.emailAddress ?? "";
        if (email && email === (process.env["ADMIN_EMAIL"] ?? "")) allowed = true;
      } catch {}
    }
    if (!allowed) { res.status(403).json({ error: "forbidden" }); return; }
  }

  const ratingsAgg = await db.select({ count: sql<number>`count(*)`, avg: sql<number>`avg(${projectRatingsTable.rating})` }).from(projectRatingsTable).where(eq(projectRatingsTable.projectId, id));
  const ratings = await db.select().from(projectRatingsTable).where(eq(projectRatingsTable.projectId, id));
  const ratingsCount = Number(ratingsAgg[0]?.count ?? 0);
  const avgRating = Number(ratingsAgg[0]?.avg ?? 0) || 0;

  res.json({ ok: true, project, ratings, ratingsCount, avgRating });
});

router.patch("/projects/:id", async (req: Request, res: Response): Promise<void> => {
  const auth = getAuth(req);
  const userId = auth?.userId;
  if (!userId) { res.status(401).json({ error: "Unauthorized" }); return; }
  const id = Number(req.params.id || 0);
  if (!id) { res.status(400).json({ error: "invalid_id" }); return; }
  const [project] = await db.select().from(projectsTable).where(eq(projectsTable.id, id));
  if (!project) { res.status(404).json({ error: "not_found" }); return; }
  if (project.ownerId !== userId) { res.status(403).json({ error: "forbidden" }); return; }

  const { title, shortDescription, description, isPublic } = req.body as { title?: string; shortDescription?: string; description?: string; isPublic?: boolean };
  await db.update(projectsTable).set({
    ...(title !== undefined ? { title } : {}),
    ...(shortDescription !== undefined ? { shortDescription } : {}),
    ...(description !== undefined ? { description } : {}),
    ...(isPublic !== undefined ? { isPublic: !!isPublic } : {}),
    updatedAt: new Date(),
  }).where(eq(projectsTable.id, id));

  const [updated] = await db.select().from(projectsTable).where(eq(projectsTable.id, id));
  res.json({ ok: true, project: updated });
});

router.delete("/projects/:id", async (req: Request, res: Response): Promise<void> => {
  const auth = getAuth(req);
  const userId = auth?.userId;
  if (!userId) { res.status(401).json({ error: "Unauthorized" }); return; }
  const id = Number(req.params.id || 0);
  if (!id) { res.status(400).json({ error: "invalid_id" }); return; }
  const [project] = await db.select().from(projectsTable).where(eq(projectsTable.id, id));
  if (!project) { res.status(404).json({ error: "not_found" }); return; }
  if (project.ownerId !== userId) { res.status(403).json({ error: "forbidden" }); return; }

  await db.delete(projectsTable).where(eq(projectsTable.id, id));
  res.json({ ok: true });
});

router.post("/projects/:id/rate", async (req: Request, res: Response): Promise<void> => {
  const auth = getAuth(req);
  const userId = auth?.userId;
  if (!userId) { res.status(401).json({ error: "Unauthorized" }); return; }
  const id = Number(req.params.id || 0);
  const { rating, comment } = req.body as { rating?: number; comment?: string };
  if (!id || !rating) { res.status(400).json({ error: "invalid_payload" }); return; }

  const [project] = await db.select().from(projectsTable).where(eq(projectsTable.id, id));
  if (!project) { res.status(404).json({ error: "not_found" }); return; }
  if (!project.isPublic) {
    let allowed = false;
    if (userId === project.ownerId) allowed = true;
    if (!allowed) {
      try {
        const user = await clerkClient.users.getUser(userId);
        const email = user.emailAddresses?.[0]?.emailAddress ?? "";
        if (email && email === (process.env["ADMIN_EMAIL"] ?? "")) allowed = true;
      } catch {}
    }
    if (!allowed) { res.status(403).json({ error: "forbidden" }); return; }
  }

  await db.insert(projectRatingsTable).values({ projectId: id, userId, rating: Math.max(1, Math.min(5, Number(rating))), comment: comment ?? null });
  res.json({ ok: true });
});

router.post("/projects/:id/message", async (req: Request, res: Response): Promise<void> => {
  const auth = getAuth(req);
  const userId = auth?.userId;
  if (!userId) { res.status(401).json({ error: "Unauthorized" }); return; }
  const id = Number(req.params.id || 0);
  const { content, role } = req.body as { content?: string; role?: string };
  if (!id || !content) { res.status(400).json({ error: "invalid_payload" }); return; }

  const [project] = await db.select().from(projectsTable).where(eq(projectsTable.id, id));
  if (!project || !project.conversationId) { res.status(404).json({ error: "project_or_conversation_not_found" }); return; }

+  // If project is private, only owner or admin can post
+  if (!project.isPublic) {
+    let allowed = false;
+    if (userId && userId === project.ownerId) allowed = true;
+    if (!allowed && userId) {
+      try {
+        const user = await clerkClient.users.getUser(userId);
+        const email = user.emailAddresses?.[0]?.emailAddress ?? "";
+        if (email && email === (process.env["ADMIN_EMAIL"] ?? "")) allowed = true;
+      } catch {}
+    }
+    if (!allowed) { res.status(403).json({ error: "forbidden" }); return; }
+  }
+
   const [msg] = await db.insert(messagesTable).values({ conversationId: project.conversationId, role: role ?? "user", content }).returning();
   // create an agent job to let the background worker or admin process the request
   try {
     await db.insert(agentJobsTable).values({
       jobId: `project_msg_${project.id}_${Date.now()}`,
       userId,
       action: "project_message",
       payload: JSON.stringify({ projectId: project.id, conversationId: project.conversationId, messageId: msg.id, content }),
       status: "queued",
     });
   } catch (err) {
     // non-fatal — continue
     console.error("Failed to enqueue agent job", err);
   }

   res.json({ ok: true, message: msg });
});

export default router;
