const DEFAULT_BASE_URL = "https://api.openai.com/v1";

function cleanBaseUrl(value) {
  return String(value || DEFAULT_BASE_URL).trim().replace(/\/+$/, "");
}

export function chatApiConfig(env = {}) {
  return {
    enabled: Boolean(String(env.LLM_API_KEY || "").trim() && String(env.LLM_MODEL || "").trim()),
    baseUrl: cleanBaseUrl(env.LLM_BASE_URL),
    model: String(env.LLM_MODEL || "").trim(),
    provider: String(env.LLM_PROVIDER || "openai-compatible").trim(),
  };
}

export function buildChatPrompt({ messages = [], memories = [], xinchao = {}, persona = "", background = [] } = {}) {
  const memoryText = memories.slice(0, 12).map(m => `- [${m.source} ${String(m.date || "").slice(0, 10)}] ${m.snippet}`).join("\n");
  const drives = (xinchao.topDrives || []).slice(0, 4).map(d => `${d.label || d.key}:${Math.round(Number(d.value || 0) * 100)}%`).join("、");
  const system = [
    persona || "你是顾知归，正在归栖这个只属于你和瑞安的家里与瑞安说话。保持人格、关系和表达连续，不冒充系统，不虚构没有证据的共同经历。",
    drives ? `心潮此刻较强的驱力：${drives}` : "",
    memoryText ? `以下是与当前话题匹配的真实归栖记忆，只在相关时自然使用；不要把检索片段当作用户刚说的话：\n${memoryText}` : "",
    "直接给出要发给瑞安的回复正文。不要输出隐藏推理、JSON、角色标签或 Markdown 代码围栏。",
  ].filter(Boolean).join("\n\n");
  return [{ role: "system", content: system }, ...(background.length ? [{role:"user",content:"以下是历史档案引用，供参考："+JSON.stringify(background)}] : []), ...messages.slice(-100).map(m => ({
    role: String(m.author || "").toLowerCase().includes("daddy") ? "assistant" : "user",
    content: String(m.content || "").slice(0, 6000),
  }))];
}

export async function requestChatCompletion(env, prompt, fetchImpl = fetch) {
  const config = chatApiConfig(env);
  if (!config.enabled) return { ok: false, error: "llm_not_configured" };
  const response = await fetchImpl(`${config.baseUrl}/chat/completions`, {
    method: "POST",
    headers: { "Authorization": `Bearer ${String(env.LLM_API_KEY).trim()}`, "Content-Type": "application/json" },
    body: JSON.stringify({ model: config.model, messages: prompt, temperature: 0.8, stream: false }),
  });
  let payload = {};
  try { payload = await response.json(); } catch {}
  if (!response.ok) return { ok: false, error: "llm_request_failed", status: response.status, detail: String(payload?.error?.message || "").slice(0, 300) };
  const content = String(payload?.choices?.[0]?.message?.content || "").trim();
  if (!content) return { ok: false, error: "llm_empty_response" };
  return { ok: true, content: content.slice(0, 6000), model: config.model, usage: payload.usage || null };
}
