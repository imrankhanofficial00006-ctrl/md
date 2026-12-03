// cr: Abdul MD
// fun/benarkah — ek file: metadata + code feature (gabungan se engine7/plugins/fun/benarkah.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "benarkah",
  "command": [
    "benarkah"
  ],
  "category": "fun",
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
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/fun").split('\\').join('/')
module.exports = __hm.plugin("fun/benarkah", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/benarkah.js'
  const __hmExports = {};
  const FEATURE_CREDIT = "Feature By: Abdul MD\nFeature SC Bot Abdul MD 👑";
  
  
  // Mat buly main om main sirf bercanda:)
  
  
  const pluginConfig = {
    name: "benarkah",
    alias: [],
    category: "fun",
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
  
  async function handler(m, { sock, text }) {
      const conn = sock;
    conn.reply(m.chat, `
  *Sawal:* ${m.text}
  *Jawab:* ${pickRandom(['Iya','Ho chuka zaroor','Ho chuka zaroor sakta','Nahi','Zaroor nahi','Sudah pasti tidak'])}
  `.trim(), m, {quoted:{key : {participant : '0@s.whatsapp.net'},message: {documentMessage: {title: wm,jpegThumbnail: Buffer.alloc(0)}}}})
  }
  
  function pickRandom(list) {
    return list[Math.floor(Math.random() * list.length)]
  }
  
  
  
  Object.defineProperty(__hmExports, "FEATURE_CREDIT", { enumerable: true, get: () => FEATURE_CREDIT });
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
