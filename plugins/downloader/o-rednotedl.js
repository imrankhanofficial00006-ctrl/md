// cr: Abdul MD
// download/rednotedl — ek file: metadata + code feature (gabungan se engine3/plugins/download/rednotedl.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "rednotedl",
  "command": [
    "rednotedl",
    "rednote",
    "xhsdl",
    "xiaohongshu"
  ],
  "category": "downloader",
  "desc": "Download video/Photo se RedNote (XiaoHongShu)",
  "usage": ".rednotedl <url>",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 10,
  "energi": 1,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/download").split('\\').join('/')
module.exports = __hm.plugin("download/rednotedl", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/rednotedl.js'
  const __hmExports = {};
  const { RedNoteDL } = require("../../lib/ext/src/scraper/rednote.js");
  
  const pluginConfig = {
    name: "rednotedl",
    alias: ["rednote", "xhsdl", "xiaohongshu"],
    category: "downloader",
    description: "Download video/Photo se RedNote (XiaoHongShu)",
    usage: ".rednotedl <url>",
    example: ".rednotedl https://www.xiaohongshu.com/xxx",
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 10,
    energi: 1,
    isEnabled: true,
  };
  
  async function handler(m, { sock }) {
    const text = m.text?.trim();
    if (!text) {
      m.react("❌");
      return m.reply(
        `📕 *RedNote Downloader*\n\n` +
          `Download video ya Photo se XiaoHongShu (RedNote).\n\n` +
          `*PENGGUNAAN:*\n` +
          `> *${m.prefix}rednotedl <link>*\n\n` +
          `*CONTOH:*\n` +
          `> *${m.prefix}rednotedl https://www.xiaohongshu.com/xxx*`,
      );
    }
  
    m.react("🕕");
  
    try {
      const result = await RedNoteDL(text);
  
      if (!result.status) {
        m.react("☢");
        return m.reply(`❌ *RedNote Nakaam*\n\n> ${result.error}`);
      }
  
      if (result.type === "video" && result.results?.[0]) {
        await sock.sendMedia(m.chat, result.results[0], result.title, m, {
          type: "video",
        });
      } else if (result.results?.length > 0) {
        for (let i = 0; i < Math.min(result.results.length, 5); i++) {
          await sock.sendMedia(m.chat, result.results[i], "", m, {
            type: "image",
          });
        }
        if (result.results.length > 5) {
          await m.reply(
            `_Masih maujood hai ${result.results.length - 5} Photo dobara, Max 5_`,
          );
        }
      }
  
      m.react("✅");
    } catch (e) {
      console.error(e);
      m.react("☢");
      m.reply("❌ Nakaam fetch kar raha hai data RedNote, koshish karein dobara baad mein");
    }
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
