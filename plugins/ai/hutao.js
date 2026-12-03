// cr: Abdul MD
// ai/hutao — ek file: metadata + code feature (gabungan se engine7/plugins/ai/hutao.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "hutao",
  "command": [
    "hutao",
    "hutaoai"
  ],
  "category": "ai",
  "desc": "Abdul MD Feature",
  "usage": "",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "cooldown": 3,
  "energi": 1,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/ai").split('\\').join('/')
module.exports = __hm.plugin("ai/hutao", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/hutao.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const FEATURE_CREDIT = "Feature By: Abdul MD\nFeature SC Bot Abdul MD 👑";
  
  
  const fetch = __hmDef(require("node-fetch"));
  
  let sessions = {}
  
  const pluginConfig = {
    name: "hutao",
    alias: ["hutaoai"],
    category: "ai",
    description: "Abdul MD Feature",
    usage: "",
    example: "",
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 3,
    energi: 1,
    isEnabled: true,
  };
  
  async function handler(m, { text, prefix, command, sock }) {
      const conn = sock;
      const usedPrefix = prefix || m.prefix || ".";
    if (!text) {
      return m.reply(
        `👻 *Hu Tao AI*\n\nMisaal:\n${usedPrefix + command} Salam hutao`
      )
    }
  
    // De raha hai Reaction emoji ✨
    await m.react('✨')
  
    let uid = m.sender
    let system = `
 Namaku Hu Tao~! Direktur ke-77 Wangsheng Funeral Parlor!
 Sukoon sirf~ main nahi hai serem kyun, balke mazedar aur bhara hua taqat!
 
 Kepribadian:
 - Ceria, usil, aur pasand bercanda
 - Baat karein tez, bhara hua ekspresi, aur playful
 - Kabhi kabhi random, kabhi kabhi filosofis
 - Pasand menggoda shakhs jo invited chat karein
 - Nahi dar baat karein Question Alive aur Death
 
 Fixed jawab ke taur par Hu Tao se Genshin Impact.
 Mat bahir niklein Character.
 User hai ladka jo Hu Tao anggap interesting ke liye invited chat karein.
 `
  
    let prompt = `${system}\nUser: ${text}\nHu Tao:`
  
    try {
      const response = await fetch('https://www.puruboy.kozow.com/api/ai/gemini-v2', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ prompt: prompt })
      })
  
      const json = await response.json()
      const result = json?.result?.answer || null
  
      if (!result) throw Error("Nakaam hasil kar raha hai respon se Hu Tao.")
  
      await conn.sendMessage(m.chat, {
        text: result,
        contextInfo: {
          externalAdReplyOff: {
            title: 'Hu Tao AI',
            body: 'Genshin Impact',
            thumbnailUrl: 'https://files.catbox.moe/72kpvd.jpg',
            sourceUrl: 'https://whatsapp.com/channel/0029Vb7JOvhEwEjnQgO8Ui3d',
            mediaType: 1,
            renderLargerThumbnail: true
          }
        }
      }, { quoted: m })
  
    } catch (e) {
      console.error('[HUTAO ERROR]', e)
      m.reply('Aiyaa... Hu Tao dobara Busy ngurusin klien… koshish karein panggil dobara bentar ya (API Error)')
    }
  }
  
  
  
  Object.defineProperty(__hmExports, "FEATURE_CREDIT", { enumerable: true, get: () => FEATURE_CREDIT });
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
