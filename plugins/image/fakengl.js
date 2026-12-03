// cr: Abdul MD
// canvas/fakengl — ek file: metadata + code feature (gabungan se engine7/plugins/canvas/fakengl.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "fakengl",
  "command": [
    "fakengl",
    "fngl",
    "nglfake"
  ],
  "category": "image",
  "desc": "banayein screenshot Message NGL Fake (have fun only)",
  "usage": ".fakengl <teks>",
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
module.exports = __hm.plugin("canvas/fakengl", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/fakengl.js'
  const __hmExports = {};
  // plugins/fakengl.js
  const pluginConfig = {
    name: "fakengl",
    alias: ['fngl', 'nglfake'],
    category: "image",
    description: "Bana raha screenshot paigham NGL Fake (have fun only)",
    usage: ".fakengl <text>",
    example: ".fakengl Main wo asal mein ultramen",
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 5,
    energi: 0,
    isEnabled: true,
  };
  
  const API_BASE = "https://api.synoxcloud.xyz/canvas/fake-ngl";
  const API_KEY = "FREE";
  
  const DISCLAIMER =
    "\n\n⚠️ _Ini Result editan ke liye have fun / prank sirf. " +
    "Forbidden used ke liye menipu ya tindakan ilegal._";
  
  async function handler(m, ctx = {}) {
    const conn = ctx.conn || ctx.client || ctx.sock || m?.conn || m?.client;
    const usedPrefix = ctx.usedPrefix ?? ctx.prefix ?? m?.prefix ?? ".";
    const command = ctx.command ?? ctx.cmd ?? m?.command ?? "fakengl";
  
    try {
      let text =
        (ctx.text ?? ctx.body ?? m?.text ?? m?.body ?? "").trim() ||
        (ctx.args ? ctx.args.join(" ") : "");
  
      if (text.startsWith(usedPrefix)) text = text.slice(usedPrefix.length);
      const parts = text.split(/\s+/);
      if (parts[0]?.toLowerCase() === command.toLowerCase()) parts.shift();
      text = parts.join(" ").trim();
  
      if (!text) {
        return m.reply(
          `📩 *Fake NGL Screenshot*\n\n` +
          `*Istemal ka tareeqa:*\n` +
          `${usedPrefix}${command} <text paigham>\n\n` +
          `*Contoh:*\n` +
          `${usedPrefix}${command} Main wo asal mein ultramen`
        );
      }
  
      await m.reply("📩 Bana raha screenshot NGL...");
  
      const url = `${API_BASE}?text=${encodeURIComponent(text)}&apikey=${API_KEY}`;
      const buffer = await fetchImage(url);
  
      await conn.sendMessage(
        m.chat,
        {
          image: buffer,
          caption: `📩 *Fake NGL*\n\n_"${text}"_${DISCLAIMER}`,
        },
        { quoted: m }
      );
    } catch (err) {
      console.error("[fakengl] error:", err);
      try { await m.reply(`❌ Nakaam: ${err.message || err}`); } catch (_) {}
    }
  }
  
  async function fetchImage(url) {
    const res = await fetch(url, { method: "GET" });
    if (!res.ok) throw new Error(`HTTP ${res.status} ${res.statusText}`);
    const ct = res.headers.get("content-type") || "";
    if (ct.includes("application/json")) {
      const json = await res.json();
      const imgUrl = json?.result?.url || json?.result || json?.url || json?.data?.url || json?.data;
      if (typeof imgUrl !== "string" || !/^https?:\/\//.test(imgUrl)) {
        throw new Error("Response JSON nahi mengandung URL tasveer.");
      }
      const r2 = await fetch(imgUrl);
      if (!r2.ok) throw new Error(`Nakaam download karein tasveer: ${r2.status}`);
      return Buffer.from(await r2.arrayBuffer());
    }
    const buf = Buffer.from(await res.arrayBuffer());
    if (!buf.length) throw new Error("Response khali.");
    return buf;
  }
  
  
  const __hmDefault = { config: pluginConfig, handler };
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  return __hmExports
})
