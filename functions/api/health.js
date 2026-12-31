export async function onRequestGet({ env }) {
  const aiReady = Boolean(env.AI && typeof env.AI.run === "function");
  return new Response(JSON.stringify({ aiReady }), { headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" } });
}