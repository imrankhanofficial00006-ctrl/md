// cr: Abdul MD
// ai/toblack — ek file: metadata + code feature (gabungan se engine3/plugins/ai/toblack.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "toblack",
  "command": [
    "toblack",
    "black",
    "hitamkan",
    "hitam",
    "tohitam"
  ],
  "category": "ai",
  "desc": "change karein Image ke skin tone zyada andhera",
  "usage": ".toblack (reply Image)",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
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
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/ai").split('\\').join('/')
module.exports = __hm.plugin("ai/toblack", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/toblack.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const axios = __hmDef(require("axios"));
  const { uploadImage } = require("../../lib/ext/src/lib/haimiya-uploader.js");
  const { f } = require("../../lib/ext/src/lib/haimiya-http.js");
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.js"));
  const { live3d } = require("../../lib/ext/src/scraper/seaart.e3.js");
  const pluginConfig = {
    name: "toblack",
    alias: ["black", "hitamkan", "hitam", "tohitam"],
    category: "ai",
    description: "Tabdeel karein tasveer ke skin tone zyada andhera",
    usage: ".toblack (reply tasveer)",
    example: ".toblack",
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 30,
    energi: 2,
    isEnabled: true,
  };
  
  async function handler(m, { sock }) {
    const isImage = m.isImage || (m.quoted && m.quoted.type === "imageMessage");
  
    if (!isImage) {
      return m.reply(
        `🖤 *ʙʟᴀᴄᴋ sᴛʏʟᴇ*\n\n> Bhejein/reply tasveer\n\n\`${m.prefix}toblack\``,
      );
    }
  
    const PROMPT = `Transform skin tone to a darker complexion, maintain facial features, realistic shadows, high detail, natural skin texture, no distortion`;
  
    try {
      let buffer;
      if (m.quoted && m.quoted.isMedia) {
        buffer = await m.quoted.download();
      } else if (m.isMedia) {
        buffer = await m.download();
      }
  
      if (!buffer) {
        m.react("❌");
        return m.reply(`❌ Nakaam downloading tasveer`);
      }
  
      const result = await live3d(buffer, PROMPT);
  
      m.react("✅");
  
      await sock.sendMedia(m.chat, result.image, null, m, {
        type: "image",
      });
    } catch (error) { globalThis.__haimiyaCatch?.(error);
      console.log(error);
      m.react("☢");
      m.reply(te(m.prefix, m.command, m.pushName));
    }
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
