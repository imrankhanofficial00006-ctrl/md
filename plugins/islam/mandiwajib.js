// cr: Abdul MD
// religi/mandiwajib — ek file: metadata + code feature (gabungan se engine7/plugins/religi/mandiwajib.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "mandiwajib",
  "command": [
    "mandiwajib",
    "caramandiwajib",
    "mandi-wajib"
  ],
  "category": "islam",
  "desc": "Guide Method bath mandatory beserta doa",
  "usage": ".mandiwajib",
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
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/religi").split('\\').join('/')
module.exports = __hm.plugin("religi/mandiwajib", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/mandiwajib.js'
  const __hmExports = {};
  const pluginConfig = {
      name: 'mandiwajib',
      alias: ['caramandiwajib', 'mandiwajib', 'mandi-wajib'],
      category: 'islam',
      description: 'Guide Method bath mandatory beserta doa',
      usage: '.mandiwajib',
      example: '.mandiwajib',
      isOwner: false,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 5,
      energi: 0,
      isEnabled: true
  }
  
  async function handler(m) {
      const text =
  `🕌 *GUIDE BATH MANDATORY*
 
 Hai ${m.pushName || 'Darling'} 🌙
 
 Bath mandatory kiya jata hai ke liye menghilangkan hadas bada pehle kar raha hai Ibadat jo mensyaratkan Condition suci.
 
 ╭━━〔 📖 *NIAT* 〕━━╮
 ┃
 ┃ *Niat bath mandatory:*
 ┃
 ┃ "Main berniat bath ke liye
 ┃ menghilangkan hadas bada
 ┃ kyunke Allah Ta'ala."
 ┃
 ╰━━━━━━━━━━━━━━╯
 
 🚿 *METHOD BATH MANDATORY*
 
 1️⃣ *Niat*
 Niatkan mein Heart ke liye
 menghilangkan hadas bada.
 
 2️⃣ *Washing Hand*
 Clean karein doosra Hand.
 
 3️⃣ *Cleaning part Body*
 Clean karein part Body jo
 terkena kotoran/najis.
 
 4️⃣ *Berwudu*
 Karein wudu jaise wudu
 ke liye Namaz.
 
 5️⃣ *Membasahi Head*
 Siram Head tak air
 ke bare mein Leather Head aur
 tamam Hair.
 
 6️⃣ *Membasahi tamam Body*
 Siram aur ratakan air ke
 tamam Body. Make sure karein nahi
 maujood hai part Body jo terlewat.
 
 7️⃣ *Khatam*
 Baad tamam Body terkena
 air, bath mandatory ho chuka khatam.
 
 ╭━━〔 🤲 *DOA* 〕━━╮
 ┃
 ┃ Baad bath mandatory, nahi maujood hai
 ┃ doa sirf jo mandatory read kiya gaya.
 ┃
 ┃ Aap sakta hai read karta hai doa baad
 ┃ wudu agar menginginkannya.
 ┃
 ╰━━━━━━━━━━━━━━╯
 
 💡 *Note:*
 Jo sab se important mein bath
 mandatory hai *niat* aur confirm kar raha hai
 air ke bare mein tamam Body.
 
 ✨ Umeed hai faidemand aur helping
 aap menjaga kesucian pehle
 beribadah.
 
 > 🕌 ZERO AI • Islamic Guide`
  
      await m.reply(text)
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
