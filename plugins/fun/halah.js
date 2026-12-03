// cr: Abdul MD
// fun/halah — ek file: metadata + code feature (gabungan se engine7/plugins/fun/halah.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "halah",
  "command": [
    "halah",
    "hilih"
  ],
  "category": "fun",
  "desc": "change karein Text ke gaya Halah/Hilih",
  "usage": ".halah <teks> / .hilih <teks>",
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
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/fun").split('\\').join('/')
module.exports = __hm.plugin("fun/halah", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/halah.js'
  const __hmExports = {};
  const pluginConfig = {
    name: "halah",
    alias: ["hilih"],
    category: "fun",
    description: "Tabdeel karein text ke gaya Halah/Hilih",
    usage: ".halah <text> / .hilih <text>",
    example: ".halah congratulations",
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 3,
    energi: 0,
    isEnabled: true,
  }
  
  function gayaHalah(text) {
    if (/cangratalataans|laval|rala|raward|samakan|sarang|barantaraksa|nashakaga chasata/i.test(text)) return null
    return text.replace(/[aeou]/gi, "a").replace(/congratulations/gi, "cangratalataans").replace(/you/gi, "yaa").replace(/level/gi, "laval").replace(/role/gi, "rala").replace(/reward/gi, "raward").replace(/semakin/gi, "samakan").replace(/sering/gi, "Nest").replace(/berinteraksi/gi, "barantaraksa").replace(/dengan/gi, "dangan").replace(/nishikigi chisato/gi, "nashakaga chasata").replace(/money/gi, "manay")
  }
  function gayaHilih(text) {
    if (/cingritilitiins|livil|rili|riwird|simikin|siring|birintiriksi|nishikigi chisiti/i.test(text)) return null
    return text.replace(/[aeou]/gi, "i").replace(/congratulations/gi, "cingritilitiins").replace(/you/gi, "yii").replace(/level/gi, "livil").replace(/role/gi, "rili").replace(/reward/gi, "riwird").replace(/semakin/gi, "simikin").replace(/sering/gi, "siring").replace(/berinteraksi/gi, "birintiriksi").replace(/dengan/gi, "thanda").replace(/nishikigi chisato/gi, "nishikigi chisiti").replace(/money/gi, "miniy")
  }
  
  async function handler(m) {
    const text = m.text?.trim() || ""
    if (!text) return m.reply(`🔁 Bhejein text baad \`${m.prefix}${m.command}\` ya reply ke paigham text.`)
    const out = m.command === "hilih" ? gayaHilih(text) : gayaHalah(text)
    if (!out) return m.reply("🚫 Text ye ho chuka kabhi tabdeel kiya gaya pehle wala.")
    return m.reply(out)
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
