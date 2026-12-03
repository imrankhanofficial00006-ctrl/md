// cr: Abdul MD
// maker/textmatch — ek file: metadata + code feature (gabungan se engine8/plugins/maker/textmatch.js)
const __hm = require("../../lib/adapter/e8.js")
const __meta = {
  "name": "textmatch",
  "command": [
    "textmatch",
    "matchcut",
    "textmatchcut",
    "tmc"
  ],
  "category": "maker",
  "desc": "Banayein video text match cut se Text (via API Cloud)",
  "usage": ".textmatch <teks>|[ratio]|[Voice]",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 30,
  "energi": 3,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/maker").split('\\').join('/')
module.exports = __hm.plugin("maker/textmatch", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/textmatch.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const axios = __hmDef(require("axios"));
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.e8.js"));
  
  const pluginConfig = {
    name: "textmatch",
    alias: ["matchcut", "textmatchcut", "tmc"],
    category: "maker",
    description: "Banayein video text match cut se text (via API Cloud)",
    usage: ".textmatch <text>|[ratio]|[awaz]",
    example: ".textmatch TACO again|9:16|paper",
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 30,
    energi: 3,
    isEnabled: true,
  };
  
  const API_URL = "https://api-cloud.my.id/maker/textmatch";
  const MAX_TEXT = 23;
  const RATIOS = ["9:16", "1:1", "16:9"];
  const SOUNDS = ["paper", "shutter", "film", "polaroid", "flash", "none"];
  
  const REQUEST_TIMEOUT = 75000; // server waiting pahunch gaya ~50 second per request
  const TOTAL_TIMEOUT = 4 * 60000; // limit total waiting render
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  
  function usage(prefix, command) {
    return (
      `*ᴛᴇxᴛ ᴍᴀᴛᴄʜ ᴄᴜᴛ*\n\n` +
      `> Banayein video text gaya match cut ke sath Effect awaz\n\n` +
      `\`${prefix}${command} <text>\`\n` +
      `\`${prefix}${command} <text>|<rasio>|<awaz>\`\n\n` +
      `> Text Max ${MAX_TEXT} karakter\n` +
      `> Ratio: ${RATIOS.join(", ")} (default 9:16)\n` +
      `> Awaz: ${SOUNDS.join(", ")} (default paper)\n\n` +
      `Misaal: \`${prefix}${command} TACO dobara|1:1|polaroid\``
    );
  }
  
  async function callApi(params) {
    return axios.get(API_URL, {
      params,
      timeout: REQUEST_TIMEOUT,
      maxContentLength: Infinity,
      maxBodyLength: Infinity,
      validateStatus: () => true,
    });
  }
  
  // banayein job phir intezar karein pahunch gaya khatam (server reply kar raha hai 202 + id agar render abhi nahi kelar)
  async function renderVideo({ text, ratio, sound }) {
    const startedAt = Date.now();
    let res = await callApi({ teks: text, text, ratio, sound });
  
    while (res.status === 202 && res.data && res.data.pending && res.data.id) {
      if (Date.now() - startedAt > TOTAL_TIMEOUT) {
        throw new Error("Render bohot zyada purana, koshish karein dobara baad mein");
      }
      const wait = Math.max(3, Number(res.data.retryAfter) || 10);
      await sleep(wait * 1000);
      // polling sirf istemal karein id, taake nahi bana raha job naya
      res = await callApi({ id: res.data.id });
    }
  
    const data = res.data;
    if (res.status !== 200 || !data || data.status !== true) {
      const err = new Error((data && data.error) || `HTTP ${res.status}`);
      err.httpStatus = res.status;
      throw err;
    }
  
    const raw = typeof data.result === "string" ? data.result : "";
    const match = raw.match(/^data:video\/[\w.+-]+;base64,(.+)$/s);
    if (!match) throw new Error("Format Response API nahi recognized");
  
    const buffer = Buffer.from(match[1], "base64");
    if (!buffer.length) throw new Error("Video khali");
    return buffer;
  }
  
  async function handler(m, { sock }) {
    const input = String(m.text || "").trim();
    if (!input) return m.reply(usage(m.prefix, m.command));
  
    const [rawText, rawRatio, rawSound] = input.split("|").map((s) => (s || "").trim());
    const text = (rawText || "").replace(/\s+/g, " ");
  
    if (!text) return m.reply(usage(m.prefix, m.command));
    if ([...text].length > MAX_TEXT) {
      return m.reply(`Text bohot lamba hai. Max ${MAX_TEXT} Character (abhi ${[...text].length}).`);
    }
  
    const ratio = rawRatio || "9:16";
    const sound = (rawSound || "paper").toLowerCase();
  
    m.react("🕕");
  
    try {
      const buffer = await renderVideo({ text, ratio, sound });
  
      await sock.sendMessage(
        m.chat,
        {
          video: buffer,
          mimetype: "video/mp4",
          caption: `*ᴛᴇxᴛ ᴍᴀᴛᴄʜ ᴄᴜᴛ*\n\n> ${text}`,
        },
        { quoted: m }
      );
      m.react("✅");
    } catch (error) {
      m.react("☢");
      console.log("[textmatch error]", error.message);
  
      // 400 = input ghalat (ratio/awaz/text), pesannya Safe show kiya gaya kya maujoodgi
      if (error.httpStatus === 400) return m.reply(`Input ghalat hai: ${error.message}`);
      if (error.httpStatus === 429) return m.reply("Antrian render ho raha bhara hua. Koshish karein dobara kuch waqt dobara.");
      m.reply(te(m.prefix, m.command, m.pushName));
    }
  }
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
