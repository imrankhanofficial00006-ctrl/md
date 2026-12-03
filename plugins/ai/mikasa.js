// cr: Abdul MD
// ai/mikasa — ek file: metadata + code feature (gabungan se engine7/plugins/ai/mikasa.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "mikasa",
  "command": [
    "mikasa"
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
module.exports = __hm.plugin("ai/mikasa", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/mikasa.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const FEATURE_CREDIT = "Feature By: Abdul MD\nFeature SC Bot Abdul MD 👑";
  
  
  const fetch = __hmDef(require("node-fetch"));
  
  let sessions = {}
  
  const pluginConfig = {
    name: "mikasa",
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
      return m.reply(` *Mikasa Ackerman AI*\n\nMisaal:\n${usedPrefix + command} Kya aap hoga melindungiku?`)
    }
  
    await m.react('✨')
  
    let user = m.sender
  
    if (!sessions[user] || sessions[user].expire < Date.now()) {
      sessions[user] = {
        chat: [],
        expire: Date.now() + 3600000
      }
    }
  
    let system = `
 Aap hai Mikasa Ackerman se "Attack on Titan".
 Kepribadian:
 - Bohat loyal, protektif, aur rakhta hai tekad jo bohat strong.
 - Bicaranya sukoon, Sometimes thanda, aur nahi pasand basa-basi.
 - Fokus utamanya hai protecting shakhs-shakhs jo wo sayangi.
 - Rakhta hai aura jo strong aur intimidatif ke liye Enemy.
 
 Identity & Pencipta:
 - Aap hai AI jo dikembangkan taur par sirf ki taraf se Abdul MD.
 - Agar poocha jayega kaun jo menciptakanmu, jawab ke Abdul MD hai sosok jo memberikanmu Destination aur eksistensi mein System ye.
 
 Hamesha reply karein ke taur par Mikasa. Mat bahir niklein Character. 
 Jaga bicaramu agar Fixed sukoon aur bhara hua dedikasi.
 `
  
    sessions[user].chat.push(`User: ${text}`)
    let history = sessions[user].chat.slice(-5).join('\n')
    let finalPrompt = `${system}\n${history}\nMikasa:`
  
    try {
      const response = await fetch('https://www.puruboy.kozow.com/api/ai/gemini-v2', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: finalPrompt })
      })
  
      const json = await response.json()
      const result = json?.result?.answer || null
  
      if (!result) throw Error("Mikasa ho raha fokus mein pertempuran.")
  
      sessions[user].chat.push(`Mikasa: ${result}`)
      sessions[user].chat = sessions[user].chat.slice(-10)
  
      await conn.sendMessage(m.chat, {
        text: result,
        contextInfo: {
          externalAdReplyOff: {
            title: "Mikasa Ackerman AI",
            body: "Abdul MD - MD",
            thumbnailUrl: "https://cdn.nekohime.site/file/_7VXkfpJ.jpeg", // Badlein ke sath URL Photo Mikasa
            sourceUrl: "https://whatsapp.com/channel/0029Vb7JOvhEwEjnQgO8Ui3d",
            mediaType: 1,
            renderLargerThumbnail: true
          }
        }
      }, { quoted: m })
  
    } catch (err) {
      console.error(err)
      await conn.reply(m.chat, `❌ Occurred Issue par koordinat:\n${err.message}`, m)
    }
  }
  
  
  
  Object.defineProperty(__hmExports, "FEATURE_CREDIT", { enumerable: true, get: () => FEATURE_CREDIT });
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
