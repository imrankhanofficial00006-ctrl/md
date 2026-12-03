// cr: Abdul MD
// ai/haimiyabanana — ek file: metadata + code feature (gabungan se engine3/plugins/ai/haimiyabanana.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "abdulbanana",
  "command": [
    "abdulbanana",
    "bananaedit"
  ],
  "category": "ai",
  "desc": "Edit Image ke sath AI use kar raha hai prompt",
  "usage": ".abdulbanana <prompt>",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 30,
  "energi": 1,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/ai").split('\\').join('/')
module.exports = __hm.plugin("ai/haimiyabanana", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/haimiyabanana.js'
  const __hmExports = {};
  const { live3d } = require("../../lib/ext/src/scraper/seaart.e3.js");
  const pluginConfig = {
    name: "abdulbanana",
    alias: [],
    category: "ai",
    description: "Edit tasveer ke sath AI use kar raha hai prompt",
    usage: ".abdulbanana <prompt>",
    example: ".abdulbanana make it anime style",
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 30,
    energi: 1,
    isEnabled: true,
  };
  
  async function handler(m, { sock }) {
    const prompt = m.args.join(" ");
    if (!prompt) {
      return m.reply(
        `🍌 *Abdul MD BANANA SUPER*\n\n` +
          `> Edit tasveer ke sath AI\n\n` +
          `\`Misaal: ${m.prefix}haimiyabanana make it anime style\`\n\n` +
          `> Reply ya bhejein tasveer ke sath caption`,
      );
    }
  
    const isImage = m.isImage || (m.quoted && m.quoted.isImage);
    if (!isImage) {
      return m.reply(
        `🍌 *ɴᴀɴᴏ ʙᴀɴᴀɴᴀ*\n\n> Reply ya bhejein tasveer ke sath caption`,
      );
    }
  
    m.react("🕕");
  
    try {
      let mediaBuffer;
      if (m.isImage && m.download) {
        mediaBuffer = await m.download();
      } else if (m.quoted && m.quoted.isImage && m.quoted.download) {
        mediaBuffer = await m.quoted.download();
      }
  
      if (!mediaBuffer || !Buffer.isBuffer(mediaBuffer)) {
        m.react("❌");
        return m.reply(`❌ *ɢᴀɢᴀʟ*\n\n> Download karne mein nakami hui tasveer`);
      }
  
      const resultBuffer = await live3d(mediaBuffer, prompt).then(
        (res) => res.image,
      );
  
      m.react("✅");
  
      await sock.sendMedia(m.chat, resultBuffer, null, m, {
        type: "image",
      });
    } catch (error) { globalThis.__haimiyaCatch?.(error);
      console.log(error);
      m.react("❌");
      m.reply(`🍀 *Waduhh, lagta hai ye maujood hai kendala*
 Meherbani kar ke dobara koshish karein baad mein, dimohon mat spam`);
    }
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
