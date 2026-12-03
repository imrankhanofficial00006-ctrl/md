// cr: Abdul MD
// canvas/iqc — ek file: metadata + code feature (gabungan se engine3/plugins/canvas/iqc.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "qc2",
  "command": [
    "qc2"
  ],
  "category": "maker",
  "desc": "Card chat iPhone (iQC)",
  "usage": ".qc2",
  "owner": false,
  "group": false,
  "admin": false,
  "botAdmin": false,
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
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/canvas").split('\\').join('/')
module.exports = __hm.plugin("canvas/iqc", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/iqc.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const axios = __hmDef(require("axios"));
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.js"));
  
  const pluginConfig = {
      name: "iqc",
      alias: ["qc2"],
      category: "image",
      description: "Bana raha Fake Quote iOS style taur par instan.",
      usage: ".iqc [text/reply]",
      isOwner: false,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 5,
      energi: 2,
      isEnabled: true,
  };
  
  async function handler(m, { sock, text }) {
      try {
          const targetText = text || (m.quoted && m.quoted.text ? m.quoted.text : "");
          
          if (!targetText) {
              let help = `💬 *Feature FAKE QUOTE iOS*\n\n`
              help += `Feature ye istemal hota hai ke liye bana raha tasveer quote elegan bergaya iOS ke sath bohat tez.\n\n`
              help += `*Use karne ka tareeqa:*\n`
              help += `- Type karein *${m.prefix}iqc <text aap>*\n`
              help += `- Ya aap sakta hai reply kar raha hai (reply) paigham text shakhs doosra ke sath command *${m.prefix}iqc*\n\n`
              help += `_Pesan wo hoga khud-ba-khud tabdeel kiya gaya ban gaya quote awesome!_`
              return m.reply(help)
          }
  
          await m.react('🕕');
  
          const apiUrl = `https://my.izuka-api.xyz/api/canvas/iqc?text=${encodeURIComponent(targetText)}`
          
          await sock.sendMessage(m.chat, { image: { url: apiUrl } }, { quoted: m });
          
          await m.react('✅');
  
      } catch (error) {
          console.error("[IQC Plugin Error]", error)
          await m.react('❌')
          m.reply(`Sorry, koi error aa gaya hai waqt trying bana raha tasveer quote. Meherbani kar ke dobara koshish karein kuch waqt.`)
      }
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
