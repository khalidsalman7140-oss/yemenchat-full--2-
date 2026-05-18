import "dotenv/config";
import { eq } from "drizzle-orm";
import { db, agentJobs as agentJobsTable, messages as messagesTable } from "@workspace/db";
import { callOpenAIChat } from "../lib/connectors";

async function sleep(ms: number) { return new Promise((r) => setTimeout(r, ms)); }

async function processJobLoop() {
  console.log("Agent worker started");
  while (true) {
    try {
      const jobs = await db.select().from(agentJobsTable).where(eq(agentJobsTable.status, "queued")).limit(1);
      const job = jobs[0];
      if (!job) {
        await sleep(2000);
        continue;
      }

      // mark running
      await db.update(agentJobsTable).set({ status: "running" }).where(eq(agentJobsTable.id, job.id));

      let resultText = "";
      try {
        const payload = JSON.parse(job.payload || "{}");
        if (job.action === "project_message") {
          const content = payload.content ?? "";
          if (!content) throw new Error("empty content");
          try {
            const reply = await callOpenAIChat(content);
            resultText = reply;
            // insert assistant message to the conversation
            if (payload.conversationId) {
              await db.insert(messagesTable).values({ conversationId: payload.conversationId, role: "assistant", content: reply });
            }
          } catch (err) {
            resultText = `AI error: ${String(err).slice(0, 1000)}`;
            throw err;
          }
        } else {
          resultText = `unknown action: ${job.action}`;
        }

        await db.update(agentJobsTable).set({ status: "done", result: resultText }).where(eq(agentJobsTable.id, job.id));
      } catch (err) {
        console.error("Job failed", job.id, err);
        await db.update(agentJobsTable).set({ status: "failed", result: String(err).slice(0, 2000) }).where(eq(agentJobsTable.id, job.id));
      }
    } catch (outerErr) {
      console.error("Worker loop error", outerErr);
      await sleep(2000);
    }
  }
}

if (require.main === module) {
  processJobLoop().catch((err) => { console.error(err); process.exit(1); });
}

export default processJobLoop;
