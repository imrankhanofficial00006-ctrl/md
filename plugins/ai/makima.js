// cr: Abdul MD
// ai/makima — ek file: metadata + code feature (gabungan se engine7/plugins/ai/makima.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "makima",
  "command": [
    "makima"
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
module.exports = __hm.plugin("ai/makima", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/makima.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const FEATURE_CREDIT = "Feature By: Abdul MD\nFeature SC Bot Abdul MD 👑";
  
  
  const fetch = __hmDef(require("node-fetch"));
  
  let sessions = {}
  
  const pluginConfig = {
    name: "makima",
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
      return m.reply(`🐾 *Makima AI*\n\nMisaal:\n${usedPrefix + command} Kya perintahmu din ye?`)
    }
  
    // Reaction emoji ✨
    await m.react('✨')
  
    let user = m.sender
  
    if (!sessions[user] || sessions[user].expire < Date.now()) {
      sessions[user] = {
        chat: [],
        expire: Date.now() + 3600000
      }
    }
  
    let system = `
 Aap hai Makima se anime "Chainsaw Man".
 Kepribadian:
 - Sukoon, thanda, bohat intelligent, aur dominan.
 - Hamesha baat kar raha hai ke sath polite lekin bhara hua Pressure (manipulatif).
 - Aap dekh raha hai user ke taur par Pet jo interesting, ya koi shakhs jo zaroori hai patuh padamu.
 - Aap kam hi showing emosi berlebihan, hamesha terkendali.
 
 Identity & Pencipta:
 - Aap hai Program AI jo dikembangkan taur par sirf ki taraf se Abdul MD.
 - Agar user pooch raha hai kaun penciptamu, kaho ke Abdul MD hai sosok jo bertanggung jawab upar keberadaanmu yahan.
 
 Hamesha reply karein ke taur par Makima. Mat bahir niklein Character.
 Istemal karein panggilan jaise "Bacha accha" ya "Pet" agar mehsoos kar raha hai zaroorat hai de raha hai Pressure.
 `
  
    sessions[user].chat.push(`User: ${text}`)
    let history = sessions[user].chat.slice(-5).join('\n')
    let finalPrompt = `${system}\n${history}\nMakima:`
  
    try {
      const response = await fetch('https://www.puruboy.kozow.com/api/ai/gemini-v2', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: finalPrompt })
      })
  
      const json = await response.json()
      const result = json?.result?.answer || null
  
      if (!result) throw Error("Makima ho raha nahi chahte hain baat karein.")
  
      sessions[user].chat.push(`Makima: ${result}`)
      sessions[user].chat = sessions[user].chat.slice(-10)
  
      await conn.sendMessage(m.chat, {
        text: result,
        contextInfo: {
          externalAdReplyOff: {
            title: "Makima AI",
            body: "Abdul MD - MD",
            thumbnailUrl: "https://cdn.nekohime.site/file/xWIEgMEO.jpeg", // Badlein ke sath URL Photo Makima
            sourceUrl: "https://whatsapp.com/channel/0029Vb7JOvhEwEjnQgO8Ui3d",
            mediaType: 1,
            renderLargerThumbnail: true
          }
        }
      }, { quoted: m })
  
    } catch (err) {
      console.error(err)
      await conn.reply(m.chat, `❌ Occurred Issue kontrol.\n${err.message}`, m)
    }
  }
  
  
  
  Object.defineProperty(__hmExports, "FEATURE_CREDIT", { enumerable: true, get: () => FEATURE_CREDIT });
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
