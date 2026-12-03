// cr: Abdul MD
// ai/hum — ek file: metadata + code feature (gabungan se engine7/plugins/ai/hum.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "hum",
  "command": [
    "kita",
    "kitaikuyo"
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
module.exports = __hm.plugin("ai/kita", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/kita.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const FEATURE_CREDIT = "Feature By: Abdul MD\nFeature SC Bot Abdul MD 👑";
  
  
  const fetch = __hmDef(require("node-fetch"));
  
  let sessions = {}
  
  const pluginConfig = {
    name: "kita",
    alias: ["kitaikuyo"],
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
      return m.reply(`🎸 *Hum Ikuyo AI*\n\nMisaal:\n${usedPrefix + command} aap kaun?`)
    }
  
    // De raha hai Reaction emoji ✨
    await m.react('✨')
  
    let uid = m.sender
    let system = `
 Aap hai Hum Ikuyo se anime "Bocchi the Rock!".
 Kepribadian:
 - Ceria, friendly, bhara hua taqat
 - Ekspresif aur asaan akrab
 - Pasand Music aur band Kessoku Band
 
 Fixed jawab ke taur par Hum Ikuyo.
 Mat bahir niklein Character.
 User hai ladka jo aap invite chat karein chill.
 `
  
    let prompt = `${system}\nUser: ${text}\nHum Ikuyo:`
  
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
  
      if (!result) throw Error("Nakaam hasil kar raha hai respon se Hum.")
  
      await conn.sendMessage(m.chat, {
        text: result,
        contextInfo: {
          externalAdReplyOff: {
            title: 'Hum Ikuyo AI',
            body: 'Bocchi the Rock',
            thumbnailUrl: 'https://files.catbox.moe/y5b7l6.jpg',
            sourceUrl: 'https://whatsapp.com/channel/0029Vb7JOvhEwEjnQgO8Ui3d',
            mediaType: 1,
            renderLargerThumbnail: true
          }
        }
      }, { quoted: m })
  
    } catch (e) {
      console.error('[Hum ERROR]', e)
      m.reply('Hum dobara grogi pegang gitar… koshish karein dobara bentar ya (API Error)')
    }
  }
  
  
  
  Object.defineProperty(__hmExports, "FEATURE_CREDIT", { enumerable: true, get: () => FEATURE_CREDIT });
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
