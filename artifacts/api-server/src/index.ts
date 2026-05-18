import app from "./app";
import { logger } from "./lib/logger";
import { startWorker } from "./workers/githubWorker";
import { db, categories } from "@workspace/db";

const rawPort = process.env["PORT"];

if (!rawPort) {
  throw new Error(
    "PORT environment variable is required but was not provided.",
  );
}

const port = Number(rawPort);

if (Number.isNaN(port) || port <= 0) {
  throw new Error(`Invalid PORT value: "${rawPort}"`);
}

async function seedDefaultCategories() {
  const existing = await db.select().from(categories).limit(1);
  if (existing.length) return;
  const defaults = [
    { title: "الألعاب", slug: "games" },
    { title: "المباريات", slug: "matches" },
    { title: "المسلسلات", slug: "series" },
    { title: "الدراسة", slug: "education" },
    { title: "الرياضة", slug: "sports" },
    { title: "السباحة", slug: "swimming" },
    { title: "ذكاء اصطناعي", slug: "ai" },
    { title: "نكت", slug: "jokes" },
    { title: "متنوعة", slug: "misc" },
    { title: "حالات اليمن", slug: "yemen-status" },
  ];
  await db.insert(categories).values(defaults);
}

app.listen(port, async (err) => {
  if (err) {
    logger.error({ err }, "Error listening on port");
    process.exit(1);
  }

  logger.info({ port }, "Server listening");
  try { await seedDefaultCategories(); } catch (e) { logger.error({ err: e }, "Failed to seed categories"); }
  // start background workers
  try { startWorker(); } catch (e) { logger.error({ err: e }, "Worker failed to start"); }
});
