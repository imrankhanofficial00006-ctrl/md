// cr: Abdul MD
// tools/tocodeqr — ek file: metadata + code feature (gabungan se engine7/plugins/tools/tocodeqr.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "tocodeqr",
  "command": [
    "tocodeqr",
    "qrurl",
    "linktoqr"
  ],
  "category": "tools",
  "desc": "Convert link ban gaya QR Code",
  "usage": ".tocodeqr <link>",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "cooldown": 3,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/tools").split('\\').join('/')
module.exports = __hm.plugin("tools/tocodeqr", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/tocodeqr.js'
  const __hmExports = {};
  const pluginConfig = {
    name: "tocodeqr",
    alias: ["qrurl", "linktoqr"],
    category: "tools",
    description: "Convert link ban gaya QR Code",
    usage: ".tocodeqr <link>",
    example: ".tocodeqr https://youtube.com",
    cooldown: 3,
    energi: 0,
    isOwner: false,
    isGroup: false,
    isPrivate: false,
    isPremium: false,
    isEnabled: true,
  };
  
  async function handler(m, { sock }) {
  
    const text = m.args[0]
  
    if (!text) {
      return m.reply(
  `🌸 *Abdul MD QR GENERATOR*
  
  Konichiwa darling ${m.pushName || ""} ✨
 
 Istemal karein jaise ye yaa :
 
 .tocodeqr https://misaal.com
 
 Abdul MD hoga change link wo
 ban gaya QR Code jo sakta hai discan 😋`
      )
    }
  
    try {
  
      const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=400x400&data=${encodeURIComponent(text)}`
  
      await sock.sendMessage(m.chat, {
        image: { url: qrUrl },
        caption:
  `💗 *Abdul MD QR CODE*
  
  🔗 Link :
  ${text}
 
 ✨ Scan QR ye ke liye open kar raha hai link yaa darling`
      }, { quoted: m })
  
    } catch (err) {
  
      m.reply(
  `❌ *ERROR*
  
  Abdul MD nakaam bana raha QR Code 😢
  
  ${err.message}`
      )
  
    }
  
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
