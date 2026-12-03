// cr: Abdul MD
// fun/lupakan — ek file: metadata + code feature (gabungan se engine7/plugins/fun/lupakan.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "lupakan",
  "command": [
    "lupakan"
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
module.exports = __hm.plugin("fun/lupakan", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/lupakan.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const FEATURE_CREDIT = "Feature By: Abdul MD\nFeature SC Bot Abdul MD 👑";
  
  
  const fetch = __hmDef(require("node-fetch"));
  
  const pluginConfig = {
    name: "lupakan",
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
  
  const handler = async (m, { conn, text, usedPrefix, command }) => {
    const quotes = [
      'Masa lalu adalah pelajaran, bukan penjara. Biarkan dirimu terbang lebih tinggi.',
      'Har roz hai chance naya ke liye ban gaya Version Best se khud.',
      'Mat biarkan guzra kal fetch kar raha hai bohot zyada hai se aaj.',
      'Lupakan kya jo nahi kar sakte changed, fokus par kya jo sakta aap karein abhi.',
      'Life bohot zyada singkat save karne ke liye dendam aur penyesalan.',
      'Period samne waiting wo log jo brave chhod diya Period phir.',
      'Error hai Teacher Best, nahi Enemy. Study aur continue karein.',
      'Aap nahi sakta change Period phir, lekin Aap kar sakte hain membentuk Period samne.',
      'Har second hai chance start karne ke liye repeat.',
      'Lepaskan beban Period phir aur feel karein freedom sejati.',
      'Alive started jab aap stop soch raha hai kya jo seharusnya Occurred.',
      'Period phir nahi mendefinisikan kaun aap, Options aaj jo melakukannya.',
      'Mat terjebak mein Story purana, likhein Story naya jo zyada khoobsurat.',
      'Courage nahi nahi dar, lekin melangkah maju agarche dar.',
      'Setiap orang berhak mendapatkan kesempatan kedua, termasuk dirimu sendiri.'
    ];
  
    const randomQuote = quotes[Math.floor(Math.random() * quotes.length)];
    
    const message = `— lupakan Period phir —
 
 ❀ motivasi :
 ${randomQuote}
 
 Yaad, aap zyada strong se jo aap pikirkan. Period samne bhara hua ke sath possibility nahi Limited! 💪✨`;
  
    await conn.sendMessage(m.chat, { text: message }, { quoted: m });
  };
  
  handler.register = true;
  
  
  
  Object.defineProperty(__hmExports, "FEATURE_CREDIT", { enumerable: true, get: () => FEATURE_CREDIT });
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
