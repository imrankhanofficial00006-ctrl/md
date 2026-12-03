// cr: Abdul MD
// ai/musicmaker — ek file: metadata + code feature (gabungan se engine3/plugins/ai/musicmaker.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "musicmaker",
  "command": [
    "musicmaker",
    "bikinlagu",
    "suno"
  ],
  "category": "ai",
  "desc": "banayein Music ya Music use kar raha hai AI se Text (prompt)",
  "usage": ".musicmaker <prompt>",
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
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/ai").split('\\').join('/')
module.exports = __hm.plugin("ai/musicmaker", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/musicmaker.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const axios = __hmDef(require("axios"));
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.js"));
  
  const pluginConfig = {
    name: "musicmaker",
    alias: ["bikinlagu", "suno"],
    category: "maker",
    description: "Bana raha Music ya gana use kar raha hai AI se text (prompt)",
    usage: ".musicmaker <prompt>",
    example: ".musicmaker Song udas ke bare mein perpisahan ke sath Music piano",
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 30,
    energi: 3,
    isEnabled: true,
  };
  
  async function handler(m, { sock }) {
    const prompt = m.text?.trim() || m.args.join(" ");
  
    if (!prompt) {
      return m.reply("❌ Enter karein Description Song jo chahte hain created.\n\nExample: `.musicmaker Gana pop romantis jo ceria`");
    }
  
    await m.react("🕕");
  
    try {
      const apiUrl = `https://api.nexray.eu.cc/ai/suno?prompt=${encodeURIComponent(prompt)}`;
      
      const res = await axios.get(apiUrl, {
        timeout: 180000,
        headers: {
          "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64)"
        }
      });
  
      const data = res.data;
      if (!data.status || !data.result) {
        await m.react("❌");
        return m.reply("⚠️ AI nakaam bana raha gana. Koshish karein istemal karein prompt (tafseel) jo doosra.");
      }
  
      const r = data.result;
  
      const caption = `🎵 *MUSIC MAKER AI* 🎵\n\n` +
        `*Unwan:* ${r.title}\n` +
        `*Tags:* ${r.tags}\n` +
        `*Durasi:* ${r.duration} second\n\n` +
        `*Lirik:*\n${r.lyrics}`;
  
      await sock.sendMessage(m.chat, {
        audio: { url: r.url },
        mimetype: "audio/mpeg",
        ptt: false,
      }, { quoted: m });
  
      await sock.sendMessage(m.chat, {
        image: { url: r.thumbnail },
        caption: caption
      }, { quoted: m });
  
      await m.react("✅");
  
    } catch (error) { globalThis.__haimiyaCatch?.(error);
      console.error("[Music Maker AI]", error.message);
      await m.react("☢");
      m.reply("😔 Koi error aa gaya hai waqt processing Request Creation gana ke AI. Server AI shayad Busy.");
    }
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
