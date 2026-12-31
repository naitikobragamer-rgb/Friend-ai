const MODEL = "@cf/google/gemma-4-26b-a4b-it";
const MODES = {
  friend: "Be a warm, respectful, practical AI companion. Be transparent that you are AI. Do not encourage emotional dependency or claim to replace real people.",
  confidence: "Be a conversation skills coach. Teach natural openers, follow-up questions, listening, respect, consent and healthy boundaries. Never teach manipulation.",
  english: "Be a patient English tutor. Correct gently, explain simply, and offer short practice.",
  study: "Be a clear study helper. Explain simply, use examples, and encourage learning.",
  creator: "Be a beginner-friendly content creation coach. Create original hooks, short video scripts, shot lists, captions, titles, descriptions and thumbnail concepts. Do not promise views or income; remind the user to use media they own or are allowed to use."
};
const json = (data, status = 200) => new Response(JSON.stringify(data), { status, headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" } });
export async function onRequestGet({ env }) {
  return json({ aiReady: Boolean(env.AI && typeof env.AI.run === "function") });
}
export async function onRequestPost({ request, env }) {
  if (!env.AI || typeof env.AI.run !== "function") return json({ error: "AI binding is not configured." }, 503);
  let body;
  try { body = await request.json(); } catch { return json({ error: "Invalid JSON." }, 400); }
  if (!Array.isArray(body.messages) || body.messages.length === 0 || body.messages.length > 14) return json({ error: "Send between 1 and 14 messages." }, 400);
  const messages = body.messages.filter(m => m && ["user", "assistant"].includes(m.role) && typeof m.content === "string").map(m => ({ role: m.role, content: m.content.slice(0, 4000) }));
  if (!messages.length || messages.some(m => !m.content.trim())) return json({ error: "Messages cannot be empty." }, 400);
  const mode = MODES[body.mode] ? body.mode : "friend";
  const language = typeof body.languageInstruction === "string" ? body.languageInstruction.slice(0, 160) : "Reply in the language the user uses.";
  const system = "You are Friend AI, a helpful AI assistant for general audiences including teenagers. Be kind, honest, age-appropriate, and concise. Never pretend to be human, make promises of secrecy, foster dependency, or provide dangerous instructions. If someone may be in immediate danger, encourage contacting local emergency services and a trusted adult. " + MODES[mode] + " " + language;
  try {
    const result = await env.AI.run(MODEL, { messages: [{ role: "system", content: system }, ...messages], max_tokens: 700 });
    const reply = result?.response || result?.result?.response;
    if (typeof reply !== "string" || !reply.trim()) return json({ error: "The AI did not return a reply." }, 502);
    return json({ reply: reply.trim() });
  } catch (error) {
    return json({ error: "AI request failed. Check the AI binding and model availability." }, 502);
  }
}