// cr: Abdul MD
// main/seleksi — ek file: metadata + code feature (gabungan se engine7/plugins/main/seleksi.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "seleksif02",
  "command": [
    "seleksif02",
    "f02",
    "joinf02"
  ],
  "category": "info",
  "desc": "Seleksi enter karein F02",
  "usage": ".seleksif02",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "cooldown": 5,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/main").split('\\').join('/')
module.exports = __hm.plugin("main/seleksi", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/seleksi.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const FEATURE_CREDIT = "Feature By: Abdul MD\nFeature SC Bot Abdul MD 👑";
  
  
  const config = __hmDef(require("../../lib/ext/config.e7.js"));
  const pluginConfig = {
      name: 'seleksif02',
      alias: ['f02', 'joinf02'],
      category: 'info',
      description: 'Seleksi dakhil hon F02',
      usage: '.seleksif02',
      example: '.seleksif02',
      isOwner: false,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 5,
      energi: 0,
      isEnabled: true
  }
  
  const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms))
  
  async function handler(m, { sock }) {
  
      const name = m.pushName || "Darling"
  
      const text1 = `
  ╭━━〔 💖 Abdul MD SELECTION 💖 〕━━⬣
  ┃
  ┃ Wahh *${name}*~
 ┃ Darling chahte hain seleksi *F02* yaa? 😋
 ┃
 ┃ Lekin read karein Requirement pehle ya!
 ┃
 ┃ 📜 *REQUIREMENT Dakhil hon F02*
 ┃
 ┃ • mandatory sakta hai ngedit Min
 ┃ *soft spoken style*
 ┃
 ┃ • Age *14+* mandatory Min 14
 ┃
 ┃ • *no drama basi*
 ┃
 ┃ • *good attitude*
 ┃
 ┃ • Min ke paas hai EXP
 ┃ Question World editor
 ┃
 ┃ • *mandatory CNTIKTOK*
 ┃
 ┃ Thora intezar karein ya darling...
 ┃ Abdul MD ho raha menyiapkan
 ┃ Access dakhil hon F02 💕
 ╰━━━━━━━━⬣
 `
  
      await m.reply(text1)
  
      // delay 20 second
      await sleep(20000)
  
      const text2 = `
 ╭━━〔 🚪 Dakhil hon F02 〕━━⬣
 ┃
 ┃ Agar darling ho chuka
 ┃ memenuhi sab Requirement
 ┃
 ┃ Chalein seedha dakhil hon
 ┃ Group mein F02 😋
 ┃
 ┃ Press karein Button neeche ya~
 ╰━━━━━━━━⬣
 `
  
      await sock.sendMessage(m.chat, {
          text: text2,
          footer: "FAMOUS Abdul MD",
          interactiveButtons: [
              {
                  name: "cta_url",
                  buttonParamsJson: JSON.stringify({
                      display_text: "🚀 Enter karein Group F02",
                      url: "https://chat.whatsapp.com/FMD3px1d5iQ9cxY18SEkZs"
                  })
              }
          ]
      }, { quoted: m })
  
  }
  
  
  
  Object.defineProperty(__hmExports, "FEATURE_CREDIT", { enumerable: true, get: () => FEATURE_CREDIT });
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
