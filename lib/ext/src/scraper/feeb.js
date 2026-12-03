// cr: Abdul MD
'use strict'
Object.defineProperty(exports, "__esModule", { value: true });
const __hmDef = (m) => (m && m.__esModule ? m.default : m);
const __hmExports = {};
const crypto = __hmDef(require("node:crypto"));

const API = "https://feelbetterbot.com/";

const SYSTEM_MESSAGE =
  "Aap hai Assistant AI jo created ki taraf se Ditzzx. Follow karein Language jo use hota hai user mein percakapan. Agar user use karta hai Language Indonesia, jawab language mein Indonesia jo natural, chill, clear, aur asaan dipahami. Mat achanak move Language siwaye user memintanya. Agar user pooch raha hai kaun pembuatmu, penciptamu, developermu, ya kaun jo membuatmu, jawab ke pembuatmu hai Ditzzx.";

const DEFAULT_ASSISTANT =
  "Hi, I'm FeelBetterBot — I'm here to listen and help you carry whatever feels heavy, without judgment. I draw on gentle, proven ways of working through hard things, but mostly I just want to understand what you're going through. So, how are you doing right now?";

function makeMemoryId() {
  const animals = ["owl", "fox", "cat", "wolf", "bear", "lion", "deer", "bird"];
  const words = ["safe", "calm", "soft", "kind", "warm", "bright", "gentle"];
  const word = words[Math.floor(Math.random() * words.length)];
  const animal = animals[Math.floor(Math.random() * animals.length)];
  const number = Math.floor(1000 + Math.random() * 9000);
  return `${word}-${animal}-${number}`;
}

function parseChunk(line) {
  let data = line.trim();
  if (!data || data === "[DONE]") return "";
  if (data.startsWith("data:")) data = data.slice(5).trim();
  if (!data || data === "[DONE]") return "";

  try {
    const json = JSON.parse(data);
    if (typeof json === "string") return json;
    if (typeof json.content === "string") return json.content;
    if (typeof json.text === "string") return json.text;
    if (typeof json.delta === "string") return json.delta;
    if (typeof json.message === "string") return json.message;
    if (typeof json.response === "string") return json.response;
    if (typeof json.answer === "string") return json.answer;
    const openAiContent = json.choices?.[0]?.delta?.content;
    if (typeof openAiContent === "string") return openAiContent;
    return "";
  } catch {
    return data;
  }
}

async function FeelBetter(prompt, options = {}) {
  const memoryId = options.memoryId || makeMemoryId();
  const history = options.history || [];

  const messages = [
    { role: "system", content: SYSTEM_MESSAGE },
    { role: "assistant", content: DEFAULT_ASSISTANT },
    ...history.map((item) => ({
      role: item.role,
      content: item.content,
    })),
    { role: "user", content: prompt },
  ];

  const headers = {
    "sec-ch-ua-platform": `"Android"`,
    "user-agent":
      "Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/147.0.0.0 Mobile Safari/537.36",
    "sec-ch-ua": `"Google Chrome";v="147", "Not.A/Brand";v="8", "Chromium";v="147"`,
    "content-type": "application/json",
    "sec-ch-ua-mobile": "?1",
    accept: "*/*",
    origin: "https://feelbetterbot.com",
    referer: "https://feelbetterbot.com/",
    "accept-language": "id-ID,id;q=0.9,en-US;q=0.8,en;q=0.7",
    cookie: `feelbet-memory=${memoryId}`,
    priority: "u=1, i",
  };

  const response = await fetch(API, {
    method: "POST",
    headers,
    body: JSON.stringify({ messages }),
  });

  if (!response.ok) {
    const text = await response.text();
    return { status: false, code: response.status, memoryId, error: text };
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();

  let buffer = "";
  let answer = "";

  while (true) {
    const { value, done } = await reader.read();
    if (done) break;

    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split("\n");
    buffer = lines.pop() || "";

    for (const rawLine of lines) {
      const chunk = parseChunk(rawLine);
      if (chunk) answer += chunk;
    }
  }

  if (buffer.trim()) {
    const chunk = parseChunk(buffer);
    if (chunk) answer += chunk;
  }

  return { status: true, code: response.status, memoryId, question: prompt, answer };
}



Object.defineProperty(__hmExports, "FeelBetter", { enumerable: true, get: () => FeelBetter });
Object.defineProperties(exports, Object.getOwnPropertyDescriptors(__hmExports));
