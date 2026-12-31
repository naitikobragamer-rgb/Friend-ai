const chat = document.querySelector("#chat");
const form = document.querySelector("#chat-form");
const input = document.querySelector("#message-input");

function addMessage(text, sender) {
  const article = document.createElement("article");
  article.className = `message ${sender}`;
  if (sender === "bot") {
    const avatar = document.createElement("span");
    avatar.className = "bubble-avatar";
    avatar.textContent = "😊";
    article.append(avatar);
  }
  const bubble = document.createElement("div");
  bubble.className = "bubble";
  bubble.textContent = text;
  article.append(bubble);
  chat.append(article);
  chat.scrollTop = chat.scrollHeight;
}

function demoReply(message) {
  const text = message.toLowerCase();
  if (text.includes("study") || text.includes("plan")) return "Let's keep it simple: choose one chapter, study for 25 minutes, take a short break, then solve a few questions. Which subject are you working on?";
  if (text.includes("english")) return "Great! Write 2–3 sentences about your day. I'll help you practise and improve them.";
  if (text.includes("hello") || text.includes("hi")) return "Hello! 😊 What's on your mind today?";
  return "Thanks for sharing that. I'm currently running in demo mode, so I can't contact a live AI model yet. The next step is connecting a secure AI backend.";
}

function sendMessage(message) {
  const clean = message.trim();
  if (!clean) return;
  addMessage(clean, "user");
  input.value = "";
  window.setTimeout(() => addMessage(demoReply(clean), "bot"), 350);
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  sendMessage(input.value);
});

document.querySelectorAll("[data-prompt]").forEach((button) => {
  button.addEventListener("click", () => sendMessage(button.dataset.prompt));
});