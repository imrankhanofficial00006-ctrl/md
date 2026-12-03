// cr: Abdul MD
// canvas/watercolortext — ek file: metadata + code feature (gabungan se engine3/plugins/canvas/watercolortext.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "watercolortext",
  "command": [
    "watercolortext",
    "watercolor",
    "wctext"
  ],
  "category": "image",
  "desc": "banayein Image Text ke sath Effect watercolor",
  "usage": ".watercolortext <teks>",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 5,
  "energi": 1,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/canvas").split('\\').join('/')
module.exports = __hm.plugin("canvas/watercolortext", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/watercolortext.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.js"));
  const config = __hmDef(require("../../lib/ext/config.e3.js"));
  const axios = __hmDef(require("axios"));
  
  const pluginConfig = {
    name: "watercolortext",
    alias: ["watercolor", "wctext"],
    category: "image",
    description: "Banayein tasveer text ke sath Effect watercolor",
    usage: ".watercolortext <text>",
    example: ".watercolortext Abdul MD",
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 5,
    energi: 1,
    isEnabled: true,
  };
  
  async function handler(m, { sock }) {
    const text = m.args.join(" ");
  
    if (!text) {
      return m.reply(
        `🎨 *ᴡᴀᴛᴇʀᴄᴏʟᴏʀ ᴛᴇxᴛ*\n\n> Text likhein jo chahte hain banaya gaya tasveer\n\n\`Misaal: ${m.prefix}watercolortext Abdul MD\``,
      );
    }
  
    m.react("🕕");
  
    try {
      const url = `https://api.cuki.biz.id/api/ephoto/watercolortext?apikey=${config.APIkey.cuki}&query=${encodeURIComponent(text)}`;
      
      // Download kar raha tasveer seedha (response type image)
      const { data } = await axios.get(url, {
        responseType: 'arraybuffer',
        timeout: 30000
      });
  
      const imageBuffer = Buffer.from(data, 'binary');
  
      m.react("✅");
      await sock.sendMessage(m.chat, { 
        image: imageBuffer, 
        caption: `🎨 *Water Color Text*\n\nText: ${text}` 
      }, { quoted: m });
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
