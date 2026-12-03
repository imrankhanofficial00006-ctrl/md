// cr: Abdul MD
// talash/animeapaini — ek file: metadata + code feature (gabungan se engine3/plugins/talash/animeapaini.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "animeapaini",
  "command": [
    "animeapaini",
    "whatanime",
    "animesearch",
    "sauceanime",
    "searchanime",
    "anime-checker",
    "animechecker"
  ],
  "category": "search",
  "desc": "Identifikasi Title anime se Image/screenshot",
  "usage": ".animeapaini (reply Image)",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 15,
  "energi": 1,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/search").split('\\').join('/')
module.exports = __hm.plugin("search/animeapaini", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/animeapaini.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const axios = __hmDef(require("axios"));
  const FormData = __hmDef(require("form-data"));
  const config = __hmDef(require("../../lib/ext/config.e3.js"));
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.js"));
  
  const pluginConfig = {
      name: "animeapaini",
      alias: ["whatanime", "animesearch", "sauceanime", "searchanime", "anime-checker", "animechecker"],
      category: "search",
      description: "Identifikasi unwan anime se tasveer/screenshot",
      usage: ".animeapaini (reply tasveer)",
      example: ".animeapaini",
      isOwner: false,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 15,
      energi: 1,
      isEnabled: true,
  };
  
  async function handler(m, { sock }) {
      const isImage = m.isImage || (m.quoted && m.quoted.type === "imageMessage");
  
      if (!isImage) {
          let help = `🔍 *ANIME KYA Ye?*\n\n`
          help += `Feature intelligent ke liye jaanta hai unwan anime sirf se ek screenshot ya piece tasveer!\n\n`
          help += `*Use karne ka tareeqa:*\n`
          help += `- Tasveer bhejein adegan anime ke sath caption *${m.prefix}animeapaini*\n`
          help += `- Ya reply karein (reply) tasveer adegan anime ke sath command *${m.prefix}animeapaini*\n\n`
          help += `⚠️ *Note:* Video nahi supported, sirf tasveer/screenshot sirf ya!`
          return m.reply(help);
      }
  
      await m.react("🕕");
  
      try {
          let buffer;
          if (m.quoted && m.quoted.isMedia) {
              buffer = await m.quoted.download();
          } else if (m.isMedia) {
              buffer = await m.download();
          }
  
          if (!buffer) {
              await m.react("❌");
              return m.reply(`Sorry, System nakaam download kar raha tasveer jo aap dein. Meherbani kar ke koshish karein bhejein repeat gambarnya!`);
          }
  
          const form = new FormData();
          form.append("image", buffer, { filename: "image.jpg", contentType: "image/jpeg" });
  
          const response = await axios.post("https://my.izuka-api.xyz/api/anime/anime-checker", form, {
              headers: form.getHeaders(),
              timeout: 60000
          });
  
          const data = response.data;
          if (!data || !data.status || !data.result || !data.result.full_matches) {
              await m.react("❌");
              return m.reply(`Sorry, unwan anime nahi mila. Koshish karein ke sath screenshot adegan jo zyada clear ya Character jo zyada spesifik.`);
          }
  
          await m.react("✅");
  
          const resObj = data.result;
          const match = resObj.full_matches[0];
  
          const similarityRaw = resObj.similarity ? parseFloat(resObj.similarity) : (match.similarity * 100);
          const similarity = isNaN(similarityRaw) ? resObj.similarity : similarityRaw.toFixed(2);
  
          let txt = `🔍 *ANIME Mila!*\n\n`;
          txt += `🎬 *Unwan Romaji:* ${resObj.title_romaji || match.anilist.title.romaji}\n`;
          txt += `🇯🇵 *Unwan Asli:* ${resObj.title_native || match.anilist.title.native}\n`;
          txt += `📺 *Episode:* ${resObj.episode || match.episode}\n`;
          txt += `📊 *Kemiripan:* ${similarity}%\n`;
          txt += `🔞 *Adult (18+):* ${resObj.is_adult ? 'Ya' : 'Nahi'}\n\n`;
          txt += `🔗 *Detail Anilist:*\n${match.anilist.siteUrl || `https://anilist.co/anime/${match.anilist.id}`}`;
  
          if (resObj.image_preview || match.image) {
              await sock.sendMessage(m.chat, { image: { url: resObj.image_preview || match.image }, caption: txt }, { quoted: m });
          } else {
              await m.reply(txt);
          }
  
      } catch (error) {
          console.error("[ANIMECHECKER Plugin Error]", error);
          await m.react("☢");
          m.reply(te(m.prefix, m.command, m.pushName));
      }
  }
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
