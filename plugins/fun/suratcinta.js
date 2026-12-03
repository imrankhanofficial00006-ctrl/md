// cr: Abdul MD
// fun/suratcinta — ek file: metadata + code feature (gabungan se engine7/plugins/fun/suratcinta.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "suratcinta",
  "command": [
    "suratcinta"
  ],
  "category": "fun",
  "desc": "Abdul MD Feature",
  "usage": "",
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
module.exports = __hm.plugin("fun/suratcinta", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/suratcinta.js'
  const __hmExports = {};
  const FEATURE_CREDIT = "Feature By: Abdul MD\nFeature SC Bot Abdul MD 👑";
  
  
  const pluginConfig = {
    name: "suratcinta",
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
    energi: 0,
    isEnabled: true,
  };
  
  async function handler(m, { text }) {
    if (!text) return m.reply('💌 Meherbani kar ke Name likhein log jo chahte hain aap kirimi Letter pyaar Fake.\n\nExample: .suratcinta Abdul MD')
  
    const target = text
    const pembuka = [
      `Untukmu jo hamesha hadir mein lamunanku, ${target},`,
      `Dear ${target},`,
      `Ko ${target} jo chupke se kucintai,`,
      `Hai ${target}, Star mein Sky malamku,`,
      `Wahai ${target}, owner muskurahat jo menghancurkan dompetku,`
    ]
  
    const isi = [
      `Har baar main dekh raha hai status-mu, hatiku bergetar jaise Signal WiFi Neighbor.`,
      `Kau hadir mein hidupku jaise notif Shopee beech mein night, mengejutkan lekin banayein khush.`,
      `Main pata aap nahi hai SPBU, lekin kyun aap hamesha ngisi hatiku?`,
      `Agar pyaar wo buta, toh main ho chuka purana tersesat mein labirin wajahmu.`,
      `Tanpamu hidupku jaise Indomie baghair micin, hambar aur menyedihkan.`
    ]
  
    const penutup = [
      `Salam terhangat, se koi shakhs jo yahan tak ke aap nahi save nomornya.`,
      `Se main, jo sirf sakta hai memandangmu se status WhatsApp.`,
      `Ke sath bhara hua pyaar Fake,`,
      `Jo mencintaimu mein chup aur chat jo nahi kabhi aap reply karein.`,
      `Sekian, pehle aap buang Letter ye ke spam.`
    ]
  
    const surat = `${pick(pembuka)}\n\n${pick(isi)}\n\n${pick(penutup)}`
    m.reply(`💌 *Letter Pyaar Fake*\n\n${surat}`)
  }
  
  function pick(arr) {
    return arr[Math.floor(Math.random() * arr.length)]
  }
  
  
  
  Object.defineProperty(__hmExports, "FEATURE_CREDIT", { enumerable: true, get: () => FEATURE_CREDIT });
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
