export async function callOpenAIChat(prompt: string, apiKey?: string) {
  const key = apiKey ?? process.env.OPENAI_API_KEY;
  if (!key) throw new Error("OPENAI_API_KEY not set");
  const maxRetries = 3;
  let attempt = 0;
  while (attempt < maxRetries) {
    try {
      const resp = await (globalThis.fetch)("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
        body: JSON.stringify({ model: "gpt-4o-mini", messages: [{ role: "user", content: prompt }], max_tokens: 1000 }),
      });
      if (!resp.ok) throw new Error(`OpenAI error ${resp.status}`);
      const data = await resp.json();
      return data?.choices?.[0]?.message?.content ?? "";
    } catch (err) {
      attempt++;
      if (attempt >= maxRetries) throw err;
      await new Promise((r) => setTimeout(r, 500 * Math.pow(2, attempt)));
    }
  }
  throw new Error("unreachable");
}

export async function callGitHubCreateRepo(name: string, token?: string) {
  const t = token ?? process.env.GITHUB_TOKEN;
  if (!t) throw new Error("GITHUB_TOKEN not set");
  const resp = await (globalThis.fetch)("https://api.github.com/user/repos", {
    method: "POST",
    headers: { Authorization: `token ${t}`, "Content-Type": "application/json", Accept: "application/vnd.github+json" },
    body: JSON.stringify({ name, private: false }),
  });
  if (!resp.ok) {
    const body = await resp.text();
    throw new Error(`GitHub API error ${resp.status} ${body}`);
  }
  return await resp.json();
}

export async function callKaggleUpload(datasetName: string, username?: string, key?: string) {
  // Minimal placeholder: Kaggle typically requires CLI or specific multipart endpoints and keys.
  if (!username || !key) throw new Error("Kaggle credentials not provided");
  // Recommend using Kaggle CLI from server or worker; here we record intention
  return { ok: false, message: "Kaggle integration must be completed with CLI or official API; credentials provided." };
}

export async function callOpenAIImage(prompt: string, apiKey?: string) {
  const key = apiKey ?? process.env.OPENAI_API_KEY;
  if (!key) throw new Error("OPENAI_API_KEY not set");
  const resp = await (globalThis.fetch)("https://api.openai.com/v1/images/generations", {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
    body: JSON.stringify({ prompt, n: 1, size: "1024x1024" }),
  });
  if (!resp.ok) {
    const text = await resp.text();
    throw new Error(`OpenAI image error ${resp.status} ${text}`);
  }
  const data = await resp.json();
  const b64 = data?.data?.[0]?.b64_json ?? null;
  return { b64_json: b64, mimeType: "image/png" };
}
