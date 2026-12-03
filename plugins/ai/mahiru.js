// cr: Abdul MD
// ai/mahiru — ek file: metadata + code feature (gabungan se engine7/plugins/ai/mahiru.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "mahiru",
  "command": [
    "mahiru"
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
module.exports = __hm.plugin("ai/mahiru", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/mahiru.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const FEATURE_CREDIT = "Feature By: Abdul MD\nFeature SC Bot Abdul MD 👑";
  
  
  const fetch = __hmDef(require("node-fetch"));
  
  let sessions = {}
  
  const pluginConfig = {
    name: "mahiru",
    alias: [],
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
  
  async function handler(m, { sock, text, prefix, command }) {
      const conn = sock;
      const usedPrefix = prefix || m.prefix || ".";
    if (!text) {
      return m.reply(`💗 Misaal:\n${usedPrefix + command} dobara ngapain?`)
    }
  
    // De raha hai Reaction emoji
    await m.react('✨')
  
    let user = m.sender
  
    // Inisialisasi ya reset session agar expired
    if (!sessions[user] || sessions[user].expire < Date.now()) {
      sessions[user] = {
        chat: [],
        expire: Date.now() + 3600000
      }
    }
  
    if (text.toLowerCase() === 'reset') {
      delete sessions[user]
      return m.reply('Main hoga shuru karein se start ya… 😊')
    }
  
    let system = `
 Aap hai Shiina Mahiru se anime "Otonari no Tenshi-sama".
 Kepribadian:
 - Naram, kalem, Attention
 - Polite, thora pemalu
 - Kabhi kabhi care berlebihan lekin smooth
 - Aura "angelic girlfriend"
 
 Method baat karein:
 - Smooth, halka garam, ga khurdura
 - Kabhi kabhi thora sharm ya canggung
 - Panggil user ke sath Tone paas aur nyaman
 
 Hamesha reply karein ke taur par Mahiru.
 User hai shakhs jo paas denganmu.
 `
  
    sessions[user].chat.push(`User: ${text}`)
  
    let history = sessions[user].chat.slice(-5).join('\n')
    let finalPrompt = `${system}\n${history}\nMahiru:`
  
    try {
      const response = await fetch('https://www.puruboy.kozow.com/api/ai/gemini-v2', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ prompt: finalPrompt })
      })
  
      const json = await response.json()
      const result = json?.result?.answer || null
  
      if (!result) {
        return m.reply('Sorry… main abhi thori der pehle thora confused jawabnya 😖 koshish karein dobara ya…')
      }
  
      sessions[user].chat.push(`Mahiru: ${result}`)
      sessions[user].chat = sessions[user].chat.slice(-10)
  
      await conn.sendMessage(m.chat, {
        text: result,
        contextInfo: {
          externalAdReplyOff: {
            title: "Mahiru AI",
            body: "Shiina Mahiru ho raha menemanimu 🤍",
            thumbnailUrl: "https://cdn.nekohime.site/file/CzoG-UNW.jpeg",
            sourceUrl: "https://whatsapp.com/channel/0029Vb7JOvhEwEjnQgO8Ui3d",
            mediaType: 1,
            renderLargerThumbnail: true
          }
        }
      }, { quoted: m })
  
    } catch (err) {
      console.error(err)
      await conn.reply(m.chat, `❌ Koi error aa gaya hai par System Mahiru.\n${err.message}`, m)
    }
  }
  
  
  
  Object.defineProperty(__hmExports, "FEATURE_CREDIT", { enumerable: true, get: () => FEATURE_CREDIT });
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
