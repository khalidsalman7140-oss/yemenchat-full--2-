import { Router, type IRouter, type Request, type Response } from "express";
import { db, businesses, agentJobs, categories } from "@workspace/db";
import { eq } from "drizzle-orm";

const router: IRouter = Router();

// Create business profile (uses DB)
router.post("/businesses", async (req: Request, res: Response) => {
  try {
    const { ownerId, title, description, contacts, tags } = req.body as any;
    if (!ownerId || !title) return res.status(400).json({ error: "Missing fields" });
    const insert = await db.insert(businesses).values({
      ownerId,
      title,
      description: description || "",
      contacts: JSON.stringify(contacts || {}),
      tags: JSON.stringify(tags || []),
    }).returning();
    // insert returns array; take first
    const item = Array.isArray(insert) ? insert[0] : insert;
    // add a lightweight agent job audit in agentJobs as well
    await db.insert(agentJobs).values({ jobId: `audit_business_${Date.now()}`, userId: ownerId, action: "business.created", payload: JSON.stringify({ id: item.id, title: item.title }), status: "done", result: "created" });
    res.status(201).json(item);
  } catch (err: any) {
    console.error(err);
    res.status(500).json({ error: String(err?.message || err) });
  }
});

router.get("/businesses", async (_req: Request, res: Response) => {
  try {
    const list = await db.select().from(businesses).orderBy(businesses.createdAt.desc()).limit(200);
    res.json(list);
  } catch (err: any) {
    res.status(500).json({ error: String(err?.message || err) });
  }
});

router.get("/categories", async (_req: Request, res: Response) => {
  try {
    const list = await db.select().from(categories).orderBy(categories.createdAt.desc()).limit(50);
    res.json(list);
  } catch (err: any) {
    res.status(500).json({ error: String(err?.message || err) });
  }
});

// Trigger an agent action (queued job)
router.post("/agent/action", async (req: Request, res: Response) => {
  try {
    const { userId, action, payload } = req.body as any;
    if (!userId || !action) return res.status(400).json({ error: "Missing fields" });
    const jobId = `job_${Date.now()}`;
    await db.insert(agentJobs).values({ jobId, userId, action, payload: JSON.stringify(payload || {}), status: "queued" });
    res.status(202).json({ ok: true, jobId, status: "queued" });
  } catch (err: any) {
    res.status(500).json({ error: String(err?.message || err) });
  }
});

router.get('/agent/job/:jobId', async (req: Request, res: Response) => {
  try {
    const jobId = req.params.jobId;
    const rows = await db.select().from(agentJobs).where(eq(agentJobs.jobId, jobId)).limit(1);
    if (!rows || rows.length === 0) return res.status(404).json({ error: 'Not found' });
    res.json(rows[0]);
  } catch (err: any) {
    res.status(500).json({ error: String(err?.message || err) });
  }
});

export default router;
