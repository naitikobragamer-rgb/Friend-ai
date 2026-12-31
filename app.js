const $ = (selector) => document.querySelector(selector);
const chatArea = $("#chat-area");
const input = $("#message-input");
const form = $("#chat-form");
const typing = $("#typing");
const welcome = $("#welcome");
const dialog = $("#settings-dialog");
const STORAGE_KEY = "friend-ai-chat-v1";
const SETTINGS_KEY = "friend-ai-settings-v1";
const modes = {
  friend: { emoji: "💬", title: "Friendly chat", subtitle: "A helpful place to think out loud", system: "Be a warm, respectful, practical AI companion. Be honest that you are AI. Never encourage emotional dependency or claim to replace real people." },
  confidence: { emoji: "🗣️", title: "Conversation coach", subtitle: "Practise natural, respectful conversations", system: "Act as a conversation skills coach. Give natural openers, follow-up questions, listening tips, and role-play practice. Encourage respect, consent, boundaries, and being genuine. Do not teach manipulation." },
  english: { emoji: "🌍", title: "English practice", subtitle: "Build language confidence step by step", system: "Be a patient English practice tutor. Adapt to the learner's level, gently correct mistakes, explain simply, and invite short practice. Do not shame mistakes." },
  study: { emoji: "📚", title: "Study helper", subtitle: "Understand topics in simple steps", system: "Be a clear study helper. Explain concepts simply, give examples, and help the learner practise. Do not claim certainty when unsure." },
  creator: { emoji: "🎬", title: "Creator studio", subtitle: "Plan videos, scripts and captions", system: "Act as a beginner-friendly content creation coach. Help write original short video scripts, hooks, shot lists, captions, titles, descriptions and thumbnail concepts. Do not promise views or earnings; remind the user to use media they own or are allowed to use." }
};
let currentMode = "friend";
let history = loadHistory();
let settings = loadSettings();
let busy = false;
let installPrompt = null;

function loadHistory(){try{return JSON.parse(localStorage.getItem(STORAGE_KEY)||"[]").slice(-60)}catch{return []}}
function loadSettings(){try{return {...{language:"auto",theme:"dark"},...JSON.parse(localStorage.getItem(SETTINGS_KEY)||"{}")}}catch{return {language:"auto",theme:"dark"}}}
function saveHistory(){try{localStorage.setItem(STORAGE_KEY,JSON.stringify(history.slice(-60)))}catch{}}
function saveSettings(){try{localStorage.setItem(SETTINGS_KEY,JSON.stringify(settings))}catch{}}
function applySettings(){
  document.body.classList.toggle("light",settings.theme==="light"||(settings.theme==="system"&&matchMedia("(prefers-color-scheme: light)").matches));
  $("#language-setting").value=settings.language;$("#theme-setting").value=settings.theme;
}
function renderMessage(item){
  const article=document.createElement("article");article.className="message "+(item.role==="user"?"user":"bot");
  if(item.role!=="user"){const avatar=document.createElement("span");avatar.className="message-avatar";avatar.textContent="😊";article.append(avatar)}
  const bubble=document.createElement("div");bubble.className="bubble";bubble.textContent=item.content;article.append(bubble);chatArea.append(article);
}
function renderHistory(){
  chatArea.replaceChildren();history.forEach(renderMessage);welcome.classList.toggle("hidden",history.length>0);chatArea.scrollTop=chatArea.scrollHeight;
}
function setMode(mode){
  if(!modes[mode])return;currentMode=mode;const m=modes[mode];
  $("#mode-emoji").textContent=m.emoji;$("#mode-title").textContent=m.title;$("#mode-subtitle").textContent=m.subtitle;$("#hero-avatar").textContent=mode==="friend"?"😊":m.emoji;
  document.querySelectorAll("[data-mode]").forEach(b=>b.classList.toggle("active",b.dataset.mode===mode));
  closeMenu();
}
function addMessage(role,content){
  const item={role,content,at:Date.now()};history.push(item);history=history.slice(-60);saveHistory();renderMessage(item);welcome.classList.add("hidden");chatArea.scrollTop=chatArea.scrollHeight;
}
function localReply(text, mode){
  const t=text.toLowerCase();
  if(/^(hi|hello|hey|hii|namaste|नमस्ते)/i.test(t))return "Hey! 😊 Welcome to Friend AI. I am currently in Offline Demo mode. Choose a tool from the menu and I will guide you with ready-to-use practice steps.";
  if(mode==="creator")return "🎬 CREATOR STUDIO — OFFLINE TEMPLATE\n\nTopic: "+text+"\n\nHOOK (first 3 seconds): “Most people overlook this one thing…”\n\nSCRIPT (30 seconds):\n1. Opening: State the problem in one clear sentence.\n2. Main point: Share 2 useful facts or steps.\n3. Example: Show a simple real-life example.\n4. Ending: Ask viewers what they think.\n\nSHOT LIST: Record a close-up opening, 2 supporting clips, then a clear ending shot.\n\nCAPTION: A simple idea worth remembering. Save this for later.\n\nTITLE IDEA: "+text+" — explained simply\n\nThis is a reusable template, not a generated factual script. Check facts and use media you have permission to use.";
  if(mode==="study")return "📚 STUDY HELPER — OFFLINE MODE\n\nLet's study this in 4 steps:\n1. Write the exact definition in your own words.\n2. Learn one simple example.\n3. Practise one textbook question.\n4. Explain the idea without looking at your notes.\n\nSend the chapter name and exact question to use the study prompts. Offline mode cannot research or solve every new question automatically.";
  if(mode==="english")return "🌍 ENGLISH PRACTICE — OFFLINE MODE\n\nTry this: write 3 short sentences about your day.\nExample: “I woke up early. I studied science. I played outside.”\n\nUseful pattern: Subject + verb + object.\nSend your sentences and I can give a basic practice tip, but detailed automatic correction needs the live AI connection.";
  if(mode==="confidence")return "🗣️ CONVERSATION COACH — OFFLINE MODE\n\nTry this simple pattern:\n1. Start naturally: “Hey, how was your day?”\n2. Listen carefully to the answer.\n3. Ask one related follow-up: “What did you like most?”\n4. Share a little about yourself too.\n\nKeep it respectful and genuine. You do not need to impress everyone.";
  if(/conversation|baat|talk|friend|someone|start a/i.test(t))return "Try this simple pattern: 1) Start with something you both notice. 2) Ask an open question. 3) Listen to the answer and ask one natural follow-up. For example: “Hey, how did you find today's class?” Keep it genuine—there's no need to impress anyone.";
  if(/english|speak|grammar|vocab/i.test(t))return "Let's practise one small step at a time. Write a short sentence about what you did today. I'll help you practise basic English patterns.";
  if(/study|math|science|homework|school/i.test(t))return "Let's break it into small steps. Tell me the subject and exact topic, and we'll start with a simple study method followed by a practice question.";
  if(/sad|stress|worried|tension|lonely/i.test(t))return "That sounds like a lot to carry. If it helps, tell me what happened and we can organise your thoughts. It can also help to talk with a trusted person in your life.";
  if(/joke|funny/i.test(t))return "Why did the notebook look confident? It had all its notes together. 😄";
  return "I can help with simple built-in guides, practice patterns and templates. The live AI service is not connected, so I cannot generate a fresh intelligent answer to every question in Offline Demo mode. You can still use the Conversation Coach, English Practice, Study Helper and Creator Studio templates.";
}
async function getReply(){
  const recent=history.slice(-14).map(m=>({role:m.role,content:m.content}));
  const languageInstruction=settings.language==="auto"?"Reply in the language the user uses.":settings.language==="hi"?"Reply in simple Hindi.":settings.language==="hinglish"?"Reply in natural Hinglish using Roman Hindi and simple English.":"Reply in clear, simple English.";
  const response=await fetch("/api/chat",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({messages:recent,mode:currentMode,languageInstruction})});
  if(!response.ok)throw new Error("AI endpoint unavailable");
  const data=await response.json();if(typeof data.reply!=="string"||!data.reply.trim())throw new Error("Empty AI response");return data.reply.trim();
}
async function sendMessage(value){
  const text=value.trim();if(!text||busy)return;addMessage("user",text);input.value="";resizeInput();busy=true;$("#send-button")?.setAttribute("disabled","");form.querySelector("button").disabled=true;typing.classList.remove("hidden");
  try{const reply=await getReply();addMessage("assistant",reply)}
  catch{addMessage("assistant",localReply(text,currentMode))}
  finally{busy=false;form.querySelector("button").disabled=false;typing.classList.add("hidden");input.focus()}
}
form.addEventListener("submit",e=>{e.preventDefault();sendMessage(input.value)});
input.addEventListener("input",resizeInput);
input.addEventListener("keydown",e=>{if(e.key==="Enter"&&!e.shiftKey){e.preventDefault();form.requestSubmit()}});
function resizeInput(){input.style.height="auto";input.style.height=Math.min(input.scrollHeight,150)+"px"}
document.querySelectorAll("[data-prompt]").forEach(b=>b.addEventListener("click",()=>sendMessage(b.dataset.prompt)));
document.querySelectorAll("[data-mode]").forEach(b=>b.addEventListener("click",()=>setMode(b.dataset.mode)));
$("#new-chat").addEventListener("click",()=>{history=[];saveHistory();renderHistory();closeMenu()});
function openSettings(){dialog.showModal()}
$("#settings-open").addEventListener("click",openSettings);$("#settings-top").addEventListener("click",openSettings);
$("#language-setting").addEventListener("change",e=>{settings.language=e.target.value;saveSettings()});
$("#theme-setting").addEventListener("change",e=>{settings.theme=e.target.value;saveSettings();applySettings()});
$("#clear-history").addEventListener("click",()=>{if(confirm("Delete all saved chat history from this browser?")){history=[];saveHistory();renderHistory();dialog.close()}});
const sidebar=$("#sidebar"),overlay=$("#mobile-overlay");
$("#menu-toggle").addEventListener("click",()=>{sidebar.classList.add("open");overlay.classList.add("show")});
function closeMenu(){sidebar.classList.remove("open");overlay.classList.remove("show")}
overlay.addEventListener("click",closeMenu);
async function checkService(){
  try{const r=await fetch("/api/health",{cache:"no-store"});if(!r.ok)throw 0;const d=await r.json();if(d.aiReady){$("#connection-status").classList.add("online");$("#connection-status").innerHTML="<i></i> AI ready";$("#service-state").textContent="Connected"}else throw 0}
  catch{$("#connection-status").innerHTML="<i></i> Offline demo";$("#service-state").textContent="Not connected"}
}
window.addEventListener("beforeinstallprompt",e=>{e.preventDefault();installPrompt=e;$("#install-app").hidden=false});
$("#install-app").addEventListener("click",async()=>{if(!installPrompt)return;installPrompt.prompt();await installPrompt.userChoice;installPrompt=null;$("#install-app").hidden=true});
applySettings();renderHistory();checkService();
if("serviceWorker" in navigator && location.protocol.startsWith("http"))window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}));