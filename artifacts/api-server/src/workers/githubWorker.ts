import { db, agentJobs } from "@workspace/db";
import { eq } from "drizzle-orm";

let running = false;

export async function startWorker() {
  if (running) return;
  running = true;
  setInterval(() => void processJobs(), 5000);
}

async function processJobs() {
  try {
    const jobs = await db.select().from(agentJobs).where(eq(agentJobs.status, "queued")).limit(5);
    if (!jobs || jobs.length === 0) return;

    for (const j of jobs) {
      try {
        await db.update(agentJobs).set({ status: "processing" }).where(eq(agentJobs.id, j.id));
        const payload = JSON.parse(j.payload || "{}");
        if (j.action === "create_github_repo") {
          const res = await handleCreateGithubRepo(j.jobId, payload);
          await db.update(agentJobs).set({ status: "done", result: JSON.stringify(res) }).where(eq(agentJobs.id, j.id));
        } else if (j.action === "fetch_videos") {
          const q = payload.query || "";
          const items = Array.from({ length: Math.min(8, payload.limit || 4) }).map((_, i) => ({
            id: `sim_${Date.now()}_${i}`,
            title: `نتيجة محاكاة: ${q} (${i + 1})`,
            source: ["youtube", "tiktok", "instagram"][i % 3],
            url: `https://example.com/video/${encodeURIComponent(q)}/${i}`,
          }));
          const res = { ok: true, items };
          await db.update(agentJobs).set({ status: "done", result: JSON.stringify(res) }).where(eq(agentJobs.id, j.id));
        } else {
          await db.update(agentJobs).set({ status: "failed", result: "unknown action" }).where(eq(agentJobs.id, j.id));
        }
      } catch (err: any) {
        await db.update(agentJobs).set({ status: "failed", result: String(err?.message || err) }).where(eq(agentJobs.id, j.id));
      }
    }
  } catch (err) {
    console.error("Worker error", err);
  }
}

async function handleCreateGithubRepo(jobId: string, payload: any) {
  const token = process.env.GH_TOKEN;
  if (!token) throw new Error("GH_TOKEN required for GitHub operations");
  if (!payload.repoName) throw new Error("payload.repoName required");

  const name = payload.repoName;
  const repoBody = {
    name,
    private: !!payload.private,
    description: payload.description || "YemenChat generated repository",
  };

  const createResp = await fetch("https://api.github.com/user/repos", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: "application/vnd.github+json",
      "Content-Type": "application/json",
    },
    body: JSON.stringify(repoBody),
  });

  if (!createResp.ok) {
    const body = await createResp.text();
    throw new Error(`GitHub repo creation failed: ${createResp.status} ${body}`);
  }

  const repoData = await createResp.json();
  const owner = repoData.owner?.login;
  if (!owner) throw new Error("GitHub repo owner not returned");

  const files = payload.files || [];
  for (const f of files) {
    const response = await fetch(`https://api.github.com/repos/${owner}/${name}/contents/${encodeURIComponent(f.path)}`, {
      method: "PUT",
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "application/vnd.github+json",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        message: f.message || "Add file",
        content: Buffer.from(f.content || "", "utf8").toString("base64"),
      }),
    });

    if (!response.ok) {
      const body = await response.text();
      throw new Error(`GitHub file upload failed: ${response.status} ${body}`);
    }
  }

  return { ok: true, repo: repoData.full_name, url: repoData.html_url };
}
