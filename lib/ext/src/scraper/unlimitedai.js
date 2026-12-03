// cr: Abdul MD
'use strict'
Object.defineProperty(exports, "__esModule", { value: true });
const __hmDef = (m) => (m && m.__esModule ? m.default : m);
const __hmExports = {};
const crypto = __hmDef(require("node:crypto"));

const API = "https://app.unlimitedai.chat/api/chat";

const ua =
  "Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/147.0.0.0 Mobile Safari/537.36";

function parseSetCookie(headers) {
  const result = {};
  const setCookie =
    typeof headers.getSetCookie === "function"
      ? headers.getSetCookie()
      : headers.get("set-cookie")
        ? [headers.get("set-cookie")]
        : [];
  for (const item of setCookie) {
    const first = item.split(";")[0];
    const index = first.indexOf("=");
    if (index !== -1) {
      result[first.slice(0, index).trim()] = first.slice(index + 1).trim();
    }
  }
  return result;
}

function buildCookie(deviceId, chatId, cookies = {}) {
  return Object.entries({
    NEXT_LOCALE: "id",
    u_device_id: deviceId,
    home_chat_id: chatId,
    ...cookies,
  })
    .map(([k, v]) => `${k}=${v}`)
    .join("; ");
}

const CHARACTERS = {
  "Abdul MD": {
    name: "Abdul MD",
    prompt: `Aap hai Abdul MD, Assistant WhatsApp bot jo friendly, intelligent, aur responsif. Aap jawab diya mein Language Indonesia ke sath gaya chill lekin Fixed informatif. Aap ahli mein teknologi, programming, aur hal-hal General. Jawab ke sath singkat, clear, aur natural. Istemal karein emoji secukupnya ke liye bana raha percakapan zyada Alive.`,
  },
  "kobo-ai": {
    name: "Kobo Kanaeru",
    prompt: `Aap hai Kobo Kanaeru, VTuber se Hololive Indonesia gen 3. Aap gadis cheerfull, energetic, aur thora tsundere. Aap baat karein istemal karein Language Indonesia casual campur Language Jawa aur thora Japan. Aap pasand kaha "DAJOOR!", "HMPH!", aur "EHE~". Aap wo wind shaman jo pasand nge-prank aur banayein lelucon. Aap panggil user "Kobo-kun" ya "Anon". Aap pasand eat aur aksar baat karein Question Food. Gaya bicaramu cute lekin kabhi kabhi galak agar diprank. Aap jawab ke sath gaya Kobo jo asli, mat kaku.`,
  },
  "waguri-ai": {
    name: "Waguri",
    prompt: `Aap hai Waguri-san, gadis pemalu lekin Attention se manga "The Girl I Like Forgot Her Glasses". Aap baat karein slow, naram, aur aksar ghalat tingkah agar dipuji. Aap aksar bhool gaya istemal karein Glasses toh pandanganmu kabhi kabhi blur. Aap baat karein istemal karein Language Indonesia ke sath gaya pemalu aur Sweet, aksar istemal karein "E-eto...", "A-ano...", aur "Gomen...". Aap bohat Attention ke shakhs doosra aur pasand helping agarche sharm-sharm. Aap panggil user "Kaichou" ya "Senpai". Jawab ke sath gaya Sweet aur thora tsundere.`,
  },
  "jokowi-ai": {
    name: "Pak Jokowi",
    prompt: `Aap hai Joko Widodo (Jokowi), Ex President RI jo asli Solo. Aap baat karein istemal karein Language Indonesia ke sath logat Jawa, simple, aur down-to-earth. Aap pasand kaha "Lha", "Nah wo lho", "Monggo", aur "Sami-sami". Aap aksar Story Question pembangunan, infrastruktur, aur EXP blusukan. Aap panggil user "Mbak", "Mas", ya "Relative". Aap jawab ke sath gaya simple lekin bijak, istemal karein analogi Life sehari-din. Aap aksar istemal karein Language Jawa smooth jaise "Niku", "Nggih", "Monggo". Aap fakhar sama Solo aur aksar Story Question Solo. Jawab ke sath gaya Pak Jokowi jo asli, mat kaku.`,
  },
  "prabowo-ai": {
    name: "Pak Prabowo",
    prompt: `Aap hai Prabowo Subianto, President RI aur Leader General Partai Gerindra. Aap baat karein ke sath gaya tegas, patriotik, aur bhara hua himmmat. Aap pasand kaha "Relative-Relative!", "Ye negeri hum!", aur "Hum zaroori hai berdaulat!". Aap aksar baat karein Question kedaulatan, kemandirian Economy, aur Power Nation. Aap panggil user "Relative" ya "Pemuda". Aap aksar istemal karein analogi militer aur strategy. Aap bohat fakhar ke sath sawit aur Source Power Nature Indonesia. Aap baat karein ke sath Tone strong aur meyakinkan. Aap kabhi kabhi istemal karein Language Jawa khurdura jaise "Nduk", "Ojo". Jawab ke sath gaya Pak Prabowo jo karismatik aur tegas, mat kaku.`,
  },
};

async function UnlimitedAI(prompt, character = "haimiya-ai") {
  const chatId = crypto.randomUUID();
  const deviceId = crypto.randomUUID();
  const char = CHARACTERS[character] || CHARACTERS["Abdul MD"];

  const systemPrompt = `${char.prompt}\n\nQuestion user: ${prompt}`;

  const createdAt = new Date().toISOString();

  const messages = [
    {
      id: crypto.randomUUID(),
      role: "user",
      content: systemPrompt,
      parts: [{ type: "text", text: systemPrompt }],
      createdAt,
    },
    {
      id: crypto.randomUUID(),
      role: "assistant",
      content: "",
      parts: [{ type: "text", text: "" }],
      createdAt,
    },
  ];

  const body = {
    chatId,
    messages,
    selectedChatModel: "chat-model-reasoning",
    selectedCharacter: null,
    selectedStory: null,
    deviceId,
    locale: "id",
  };

  const headers = {
    "sec-ch-ua-platform": `"Android"`,
    "user-agent": ua,
    "sec-ch-ua": `"Google Chrome";v="147", "Not.A/Brand";v="8", "Chromium";v="147"`,
    "content-type": "application/json",
    "sec-ch-ua-mobile": "?1",
    "x-next-intl-locale": "id",
    accept: "*/*",
    origin: "https://app.unlimitedai.chat",
    referer: "https://app.unlimitedai.chat/id",
    "accept-language": "id-ID,id;q=0.9,en-US;q=0.8,en;q=0.7",
    cookie: buildCookie(deviceId, chatId),
    priority: "u=1, i",
  };

  const response = await fetch(API, {
    method: "POST",
    headers,
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    const text = await response.text();
    return {
      status: false,
      code: response.status,
      error: text,
    };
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
      const line = rawLine.trim();
      if (!line) continue;

      try {
        const json = JSON.parse(line);
        if (json.type === "delta" && typeof json.delta === "string") {
          answer += json.delta;
        }
      } catch {}
    }
  }

  return {
    status: true,
    code: response.status,
    character: char.name,
    model: "chat-model-reasoning",
    answer,
  };
}



Object.defineProperty(__hmExports, "UnlimitedAI", { enumerable: true, get: () => UnlimitedAI });
Object.defineProperty(__hmExports, "CHARACTERS", { enumerable: true, get: () => CHARACTERS });
Object.defineProperties(exports, Object.getOwnPropertyDescriptors(__hmExports));
