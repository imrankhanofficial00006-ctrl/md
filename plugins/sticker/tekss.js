// cr: Abdul MD
// sticker/tekss — ek file: metadata + code feature (gabungan se engine4/plugins/sticker/tekss.js)
const __hm = require("../../lib/adapter/e4.js")
const __meta = {
  "name": "tekss",
  "command": ["tekssticker", "stikerteks"],
  "category": "sticker",
  "desc": "banayein sticker Brat se Text",
  "usage": ".tekss <text>",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "cooldown": 10,
  "energi": 1,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/sticker").split('\\').join('/')
module.exports = __hm.plugin("sticker/tekss", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/tekss.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const config = __hmDef(require("../../lib/ext/config.e4.js"));
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.e4.js"));
  
  const pluginConfig = {
    name: "tekss",
    alias: ["tekssticker", "stikerteks"],
    category: "sticker",
    description: "Bana raha sticker Brat se text",
    usage: ".tekss <text>",
    example: ".tekss Hai tamam",
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 10,
    energi: 1,
    isEnabled: true,
  };
  
  async function handler(m, { sock }) {
    const text = (m.args || []).join(" ").trim();
  
    if (!text) {
      return m.reply(
        `🖼️ *TEKSS STICKER*\n\n` +
        `Text likhein jo chahte hain banaya gaya ban gaya sticker.\n\n` +
        `Contoh:\n` +
        `\`${m.prefix}tekss Hai sab\``
      );
    }
  
    await m.react("🕕");
  
    try {
      const url =
        `https://api.nexray.eu.cc/maker/brat?text=${encodeURIComponent(text)}`;
  
      await sock.sendImageAsSticker(
        m.chat,
        url,
        m,
        {
          packname: config.sticker.packname,
          author: config.sticker.author,
        }
      );
  
      await m.react("✅");
    } catch (error) {
      console.error("ERROR TEKSS:", error);
      await m.react("❌");
      return m.reply(te(m.prefix, m.command, m.pushName));
    }
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
