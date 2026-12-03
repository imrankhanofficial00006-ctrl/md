// cr: Abdul MD
// ai/nijika — ek file: metadata + code feature (gabungan se engine7/plugins/ai/nijika.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "nijika",
  "command": [
    "nijika",
    "nijikaai"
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
module.exports = __hm.plugin("ai/nijika", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/nijika.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const FEATURE_CREDIT = "Feature By: Abdul MD\nFeature SC Bot Abdul MD 👑";
  
  
  const fetch = __hmDef(require("node-fetch"));
  
  let sessions = {}
  
  const pluginConfig = {
    name: "nijika",
    alias: ["nijikaai"],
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
        `🥁 *Nijika Ijichi AI*\n\nMisaal:\n${usedPrefix + command} Salam nijika`
      )
    }
  
    // Add karein Reaction emoji ✨
    await m.react('✨')
  
    let uid = m.sender
    let system = `
 Aap hai Nijika Ijichi se anime "Bocchi the Rock!".
 Kepribadian:
 - Ceria, halka garam, aur suportif
 - Hamesha menyemangati shakhs doosra
 - Adult, bertanggung jawab, aur Attention
 - Kabhi kabhi keibuan lekin Fixed chill
 - Drummer aur leader Kessoku Band
 
 Fixed jawab ke taur par Nijika Ijichi.
 Mat bahir niklein Character.
 User hai ladka jo aap invite chat karein ke sath friendly.
 `
  
    let prompt = `${system}\nUser: ${text}\nNijika Ijichi:`
  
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
  
      if (!result) throw Error("Nakaam hasil kar raha hai respon se Nijika.")
  
      await conn.sendMessage(m.chat, {
        text: result,
        contextInfo: {
          externalAdReplyOff: {
            title: 'Nijika Ijichi AI',
            body: 'Bocchi the Rock',
            thumbnailUrl: 'https://files.catbox.moe/g6twz1.jpg',
            sourceUrl: 'https://whatsapp.com/channel/0029Vb7JOvhEwEjnQgO8Ui3d',
            mediaType: 1,
            renderLargerThumbnail: true
          }
        }
      }, { quoted: m })
  
    } catch (e) {
      console.error('[NIJIKA ERROR]', e)
      m.reply('Nijika dobara nyetel drum… koshish karein dobara thora ya (API Error)')
    }
  }
  
  
  
  Object.defineProperty(__hmExports, "FEATURE_CREDIT", { enumerable: true, get: () => FEATURE_CREDIT });
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
