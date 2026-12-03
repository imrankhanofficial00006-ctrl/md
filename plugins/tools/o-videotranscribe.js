// cr: Abdul MD
// tools/videotranscribe — ek file: metadata + code feature (gabungan se engine3/plugins/tools/videotranscribe.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "videotranscribe",
  "command": [
    "videotranscribe",
    "video-transcribe",
    "transkripvideo"
  ],
  "category": "premium",
  "desc": "Transkrip video se URL ban gaya Text (YouTube, mp4, wagera)",
  "usage": ".video-transcribe <url> [lang]",
  "owner": false,
  "group": false,
  "private": false,
  "premium": true,
  "admin": false,
  "botAdmin": false,
  "cooldown": 30,
  "energi": 2,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/tools").split('\\').join('/')
module.exports = __hm.plugin("tools/videotranscribe", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/videotranscribe.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const crypto = __hmDef(require("crypto"));
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.js"));
  
  const pluginConfig = {
    name: "videotranscribe",
    alias: ["video-transcribe", "transkripvideo"],
    category: "tools",
    description: "Transkrip video se URL ban gaya text (YouTube, mp4, wagera)",
    usage: ".video-transcribe <url> [lang]",
    example: ".video-transcribe https://youtu.be/dQw4w9WgXcQ\n.video-transcribe https://youtu.be/dQw4w9WgXcQ id",
    cooldown: 30,
    energi: 2,
    isEnabled: true,
  };
  
  const ENDPOINT = "https://api.proactor.ai:7788/v1/tourists/files/transcription";
  const DEFAULT_LANG = "en";
  
  const HEADERS = {
    accept: "application/json, text/plain, */*",
    "content-type": "application/json",
    origin: "https://videotranscriber.ai",
    referer: "https://videotranscriber.ai/",
    "user-agent": "Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/138.0.0.0 Mobile Safari/537.36",
  };
  
  function makeTrackId() {
    return `${crypto.randomUUID()}_${Date.now()}`;
  }
  
  function msToTime(ms = 0) {
    const total = Math.floor(Number(ms) / 1000);
    const minute = Math.floor(total / 60);
    const second = total % 60;
    return `${String(minute).padStart(2, "0")}:${String(second).padStart(2, "0")}`;
  }
  
  function joinTranscript(items = []) {
    return items
      .map((item) => item?.text || "")
      .filter(Boolean)
      .join(" ")
      .replace(/\s+/g, " ")
      .trim();
  }
  
  function cleanResult(input, json) {
    const data = Array.isArray(json?.data) ? json.data : [];
    if (json?.code !== 200 || data.length === 0) {
      return {
        status: false,
        code: json?.code || 500,
        message: json?.msg || json?.message || "Transcript nahi mila",
      };
    }
    const title = data.find((item) => item?.videoTitle)?.videoTitle || "No title";
    const segments = data.map((item, index) => ({
      index: index + 1,
      startMs: item?.duration ?? null,
      start: msToTime(item?.duration || 0),
      text: item?.text || "",
    }));
    return {
      status: true,
      title,
      total: segments.length,
      transcript: joinTranscript(data),
      segments,
    };
  }
  
  async function transcriber(url, language = DEFAULT_LANG) {
    if (!url || !/^https?:\/\//i.test(String(url))) {
      throw new Error("URL khali / ghalat hai");
    }
    const body = {
      track_id: makeTrackId(),
      fileUrl: url,
      language: language,
    };
    const response = await fetch(ENDPOINT, {
      method: "POST",
      headers: HEADERS,
      body: JSON.stringify(body),
    });
    const text = await response.text();
    let json;
    try {
      json = JSON.parse(text);
    } catch {
      throw new Error("Response nahi hai JSON: " + text.slice(0, 200));
    }
    const result = cleanResult(url, json);
    if (!result.status) throw new Error(result.message);
    return result;
  }
  
  async function handler(m, { args }) {
    const url = args[0];
    const lang = args[1] || DEFAULT_LANG;
  
    if (!url) {
      return m.reply(
        `*📝 VIDEO TRANSCRIBE*\n\n\`\`\`${m.prefix}video-transcribe <url_video> [Language]\`\`\`\n\nMisaal:\n\`${m.prefix}video-transcribe https://youtu.be/... id\``
      );
    }
  
    m.react("🕕");
  
    try {
      const result = await transcriber(url, lang);
      
      let info = `📝 *VIDEO TRANSCRIBE*\n\n`;
      info += `*🎬 Title:* ${result.title}\n`;
      info += `*🗣️ Language:* ${lang.toUpperCase()}\n`;
      info += `*🔢 Segments:* ${result.total}\n\n`;
      info += `*📜 Transcript:*\n${result.transcript.substring(0, 2500)}`;
      
      if (result.transcript.length > 2500) {
        info += `... (text bohot lamba hai)`;
      }
  
      m.react("✅");
      await m.reply(info);
    } catch (err) { globalThis.__haimiyaCatch?.(err);
      console.error("[VideoTranscribe]", err.message);
      m.react("☢");
      m.reply(`❌ *Nakaam:* ${err.message || "Process karne mein error aa gaya video"}`);
    }
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
