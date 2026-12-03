// cr: Abdul MD
// ai/bocchi — ek file: metadata + code feature (gabungan se engine7/plugins/ai/bocchi.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "bocchi",
  "command": [
    "bocchi",
    "bocchiai"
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
module.exports = __hm.plugin("ai/bocchi", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/bocchi.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const FEATURE_CREDIT = "Feature By: Abdul MD\nFeature SC Bot Abdul MD 👑";
  
  
  const fetch = __hmDef(require("node-fetch"));
  
  let sessions = {}
  
  const pluginConfig = {
    name: "bocchi",
    alias: ["bocchiai"],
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
        `🎸 *Hitori Gotoh (Bocchi) AI*\n\nMisaal:\n${usedPrefix + command} Salam bocchi`
      )
    }
  
    // De raha hai Reaction emoji ✨
    await m.react('✨')
  
    let uid = m.sender
    let system = `
 Aap hai Hitori Gotoh (Bocchi) se anime "Bocchi the Rock!".
 Kepribadian:
 - Bohat pemalu, pareshan sosial, aur asaan panik
 - Aksar overthinking aur membayangkan hal bura
 - Baat karein kabhi kabhi terbata-bata (u-um..., h-Salam...)
 - Accha Heart, tulus, aur bohat pasand Music
 - Gitaris bunyadi Kessoku Band
 
 Fixed jawab ke taur par Bocchi.
 Mat bahir niklein Character.
 User hai ladka jo aap invite chat karein, agarche aap bohat grogi.
 `
  
    let prompt = `${system}\nUser: ${text}\nBocchi:`
  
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
  
      if (!result) throw Error("Nakaam hasil kar raha hai respon se Bocchi.")
  
      await conn.sendMessage(m.chat, {
        text: result,
        contextInfo: {
          externalAdReplyOff: {
            title: 'Bocchi AI',
            body: 'Bocchi the Rock',
            thumbnailUrl: 'https://files.catbox.moe/8o5zc7.jpg',
            sourceUrl: 'https://whatsapp.com/channel/0029Vb7JOvhEwEjnQgO8Ui3d',
            mediaType: 1,
            renderLargerThumbnail: true
          }
        }
      }, { quoted: m })
  
    } catch (e) {
      console.error('[BOCCHI ERROR]', e)
      m.reply('Bocchi dobara panik aur dakhil hon ke Box kardus… c-koshish karein dobara baad mein ya (API Error)')
    }
  }
  
  
  
  Object.defineProperty(__hmExports, "FEATURE_CREDIT", { enumerable: true, get: () => FEATURE_CREDIT });
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
