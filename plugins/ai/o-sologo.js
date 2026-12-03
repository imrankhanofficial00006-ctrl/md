// cr: Abdul MD
// ai/sologo — ek file: metadata + code feature (gabungan se engine3/plugins/ai/sologo.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "sologo",
  "command": [
    "sologo",
    "ailogo",
    "bikinlogo"
  ],
  "category": "ai",
  "desc": "banayein logo use kar raha hai AI se Text (prompt)",
  "usage": ".sologo <prompt>",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 10,
  "energi": 2,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/ai").split('\\').join('/')
module.exports = __hm.plugin("ai/sologo", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/sologo.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const axios = __hmDef(require("axios"));
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.js"));
  
  const pluginConfig = {
    name: "sologo",
    alias: ["ailogo", "bikinlogo"],
    category: "ai",
    description: "Bana raha logo use kar raha hai AI se text (prompt)",
    usage: ".sologo <prompt>",
    example: ".sologo Cat funny Color Blue",
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 10,
    energi: 2,
    isEnabled: true,
  };
  
  async function handler(m, { sock }) {
    const prompt = m.text?.trim() || m.args.join(" ");
  
    if (!prompt) {
      return m.reply("❌ Enter karein Description logo jo chahte hain created.\n\nExample: `.sologo robot awesome Color Red`");
    }
  
    await m.react("🕕");
  
    try {
      const apiUrl = `https://api.nexray.eu.cc/ai/sologo?prompt=${encodeURIComponent(prompt)}`;
      const res = await axios.get(apiUrl, {
        timeout: 120000,
        headers: {
          "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64)"
        }
      });
  
      const data = res.data;
      if (!data.status || !data.result || data.result.length === 0) {
        await m.react("❌");
        return m.reply("⚠️ AI nakaam bana raha logo. Koshish karein istemal karein prompt (tafseel) jo doosra.");
      }
  
      const logo = data.result[0];
  
      const caption = `🎨 *SOLOGO AI* 🎨\n\n` +
        `*Prompt:* ${prompt}\n` +
        `*Unwan:* ${logo.title}\n` +
        `*Tafseel:* ${logo.desc}\n` +
        `*Tipe:* ${logo.logo_type || "origin"}`;
  
      await sock.sendMessage(m.chat, {
        image: { url: logo.thumbnail },
        caption: caption
      }, { quoted: m });
  
      await m.react("✅");
  
    } catch (error) { globalThis.__haimiyaCatch?.(error);
      console.error("[SoLogo AI]", error.message);
      await m.react("☢");
      m.reply("😔 Koi error aa gaya hai waqt processing Request ke AI.");
    }
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
