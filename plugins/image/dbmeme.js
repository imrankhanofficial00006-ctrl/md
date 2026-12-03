// cr: Abdul MD
// canvas/dbmeme — ek file: metadata + code feature (gabungan se engine7/plugins/canvas/dbmeme.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "dbmeme",
  "command": [
    "dbmeme",
    "distractedboy",
    "dbm",
    "memedb"
  ],
  "category": "image",
  "desc": "banayein meme",
  "usage": ".dbmeme <text1> | <text2> | <text3>",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "cooldown": 5,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/canvas").split('\\').join('/')
module.exports = __hm.plugin("canvas/dbmeme", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/dbmeme.js'
  const __hmExports = {};
  // plugins/dbmeme.js
  const pluginConfig = {
    name: "dbmeme",
    alias: ['distractedboy', 'dbm', 'memedb'],
    category: "image",
    description: "Create kar raha hai meme 'Distracted Boyfriend' ke sath 3 Text custom",
    usage: ".dbmeme <text1> | <text2> | <text3>",
    example: ".dbmeme Ah tu cewe cakep | Hei aap ngeliatin kahan | tu cowo ngeliatin main",
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 5,
    energi: 0,
    isEnabled: true,
  };
  
  const API_BASE = "https://api.synoxcloud.xyz/canvas/distracted-boy-meme";
  const API_KEY = "FREE";
  
  async function handler(m, ctx = {}) {
    const conn = ctx.conn || ctx.client || ctx.sock || m?.conn || m?.client;
    const usedPrefix = ctx.usedPrefix ?? ctx.prefix ?? m?.prefix ?? ".";
    const command = ctx.command ?? ctx.cmd ?? m?.command ?? "dbmeme";
  
    try {
      // Lein text se berbagai Source
      let text =
        (ctx.text ?? ctx.body ?? m?.text ?? m?.body ?? "").trim() ||
        (ctx.args ? ctx.args.join(" ") : "");
  
      // Buang prefix + command se start
      if (text.startsWith(usedPrefix)) text = text.slice(usedPrefix.length);
      const parts = text.split(/\s+/);
      if (parts[0]?.toLowerCase() === command.toLowerCase()) parts.shift();
      text = parts.join(" ").trim();
  
      if (!text) {
        return m.reply(
          `🎨 *Distracted Boyfriend Meme*\n\n` +
          `*Istemal ka tareeqa:*\n` +
          `${usedPrefix}${command} <text1> | <text2> | <text3>\n\n` +
          `*Keterangan:*\n` +
          `• text1 = Text mein ladki\n` +
          `• text2 = Text mein ladka\n` +
          `• text3 = Text mein ladki jo held\n\n` +
          `*Contoh:*\n` +
          `${usedPrefix}${command} Cewe cakep | Aap ngeliatin kahan | Naksir ya?`
        );
      }
  
      // Split ke sath pemisah "|"
      const splitArr = text.split("|").map((s) => s.trim()).filter(Boolean);
  
      if (splitArr.length < 3) {
        return m.reply(
          `⚠️ *Format ghalat hai!*\n\n` +
          `Zaroori hai 3 text dipisah ke sath *|*\n\n` +
          `*Contoh:*\n` +
          `${usedPrefix}${command} text1 | text2 | text3`
        );
      }
  
      const [text1, text2, text3] = splitArr;
  
      await m.reply("🎨 Bana raha meme, meherbani kar ke intezar karein...");
  
      const url =
        `${API_BASE}?text1=${encodeURIComponent(text1)}` +
        `&text2=${encodeURIComponent(text2)}` +
        `&text3=${encodeURIComponent(text3)}` +
        `&apikey=${API_KEY}`;
  
      const res = await fetch(url, { method: "GET" });
      if (!res.ok) throw new Error(`HTTP ${res.status} ${res.statusText}`);
  
      const contentType = res.headers.get("content-type") || "";
  
      let buffer;
      if (contentType.includes("application/json")) {
        // Kuch API canvas returning JSON contains URL tasveer
        const json = await res.json();
        const imgUrl =
          json?.result?.url ||
          json?.result ||
          json?.url ||
          json?.data?.url ||
          json?.data;
        if (typeof imgUrl !== "string" || !/^https?:\/\//.test(imgUrl)) {
          throw new Error("Response JSON nahi mengandung URL tasveer.");
        }
        const imgRes = await fetch(imgUrl);
        if (!imgRes.ok) throw new Error(`Nakaam download karein tasveer: ${imgRes.status}`);
        buffer = Buffer.from(await imgRes.arrayBuffer());
      } else if (contentType.startsWith("image/") || contentType === "application/octet-stream") {
        buffer = Buffer.from(await res.arrayBuffer());
      } else {
        // Fallback: koshish karein read karein ke taur par buffer
        const ab = await res.arrayBuffer();
        buffer = Buffer.from(ab);
        if (!buffer.length) throw new Error("Response khali.");
      }
  
      if (!buffer || !buffer.length) {
        throw new Error("Tasveer khali ya nakaam downloaded.");
      }
  
      await conn.sendMessage(
        m.chat,
        {
          image: buffer,
          caption:
            `🎨 *Distracted Boyfriend Meme*\n\n` +
            `1️⃣ ${text1}\n` +
            `2️⃣ ${text2}\n` +
            `3️⃣ ${text3}`,
        },
        { quoted: m }
      );
    } catch (err) {
      console.error("[dbmeme] error:", err);
      try {
        await m.reply(`❌ Nakaam bana raha meme:\n${err.message || err}`);
      } catch (_) {}
    }
  }
  
  
  const __hmDefault = { config: pluginConfig, handler };
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  return __hmExports
})
