// cr: Abdul MD
// fun/kaise — ek file: metadata + code feature (gabungan se engine3/plugins/fun/kaise.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "kaise",
  "command": [
    "bagaimana",
    "gimana",
    "how"
  ],
  "category": "fun",
  "desc": "Ask bot kaise koi cheez",
  "usage": ".bagaimana <pertanyaan>",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 3,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/fun").split('\\').join('/')
module.exports = __hm.plugin("fun/bagaimana", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/bagaimana.js'
  const __hmExports = {};
  const pluginConfig = {
      name: 'bagaimana',
      alias: ['gimana', 'how'],
      category: 'fun',
      description: 'Ask bot kaise koi cheez',
      usage: '.bagaimana <sawal>',
      example: '.bagaimana Method toh Success?',
      isOwner: false,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 3,
      energi: 0,
      isEnabled: true
  };
  
  const answers = [
      'Caranya gampang, ya tinggal dilakuin aja!',
      'Hmm, mushkil dijelasin . Try karein sirf pehle!',
      'Ke sath effort aur doa pastinya.',
      'Ya begitulah caranya.',
      'Main kam pata , try karein search karein referensi doosra.',
      'Aahista aahista sirf, baad mein bhi sakta.',
      'Ke sath Work sakht aur pantang Surrender!',
      'Pehla, yaqeen sama diri khud pehle.',
      'Hmm, har log farq-farq caranya.',
      'Ikutin Word hatimu sirf.',
      'Study se jo ho chuka berpengalaman.',
      'Step by step, mat rushing-buru.',
      'Ke sath tekad jo strong!',
      'Start karein se jo chota pehle.',
      'Konsisten sirf, baad mein bhi sakta.',
      'Mat overthinking, seedha action!',
      'Asaan! Rehta hai start karein sirf!',
      'Caranya? Ya tried pehle!',
      'Ke sath strategy jo exact.',
      'Hmm, aku juga masih belajar sih.'
  ];
  
  async function handler(m) {
      const text = m.text?.trim();
      
      if (!text) {
          return m.reply(`📋 *ʙᴀɢᴀɪᴍᴀɴᴀ*\n\n> Daalein sawal!\n\n*Misaal:*\n> .bagaimana Method toh kamyab?`);
      }
      
      const answer = answers[Math.floor(Math.random() * answers.length)];
      
      await m.reply(`${m.body.slice(1)}?
  *${answer}*`);
  }
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
