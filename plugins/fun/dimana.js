// cr: Abdul MD
// fun/kahan — ek file: metadata + code feature (gabungan se engine3/plugins/fun/kahan.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "kahan",
  "command": [
    "dimana",
    "where",
    "mana"
  ],
  "category": "fun",
  "desc": "Ask bot kahan koi cheez",
  "usage": ".dimana <pertanyaan>",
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
module.exports = __hm.plugin("fun/dimana", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/dimana.js'
  const __hmExports = {};
  const pluginConfig = {
      name: 'dimana',
      alias: ['where', 'mana'],
      category: 'fun',
      description: 'Ask bot kahan koi cheez',
      usage: '.dimana <sawal>',
      example: '.dimana jodohku maujood hai?',
      isOwner: false,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 3,
      energi: 0,
      isEnabled: true
  };
  
  const answers = [
      'Di dekatmu!',
      'Door wahan.',
      'Mein jagah jo nahi aap duga.',
      'Di hatimu.',
      'Mein taqreeban sini.',
      'Hmm, try karein search karein mein Room.',
      'Bahar sana, menunggumu.',
      'Mein jagah wohi denganmu.',
      'Mein ek jagah jo khoobsurat.',
      'Mein back Door.',
      'Di sebelah kirimu.',
      'Samne matamu!',
      'Door bohot, bahar negeri shayad?',
      'Mein jagah jo full Memory.',
      'Har jagah!',
      'Duniya mein maya.',
      'Mein Nature Dream.',
      'Mein jagah secret.',
      'Hmm, mushkil explained lokasinya.',
      'Di tempat yang akan membuatmu bahagia.'
  ];
  
  async function handler(m) {
      const text = m.text?.trim();
      
      if (!text) {
          return m.reply(`📍 *ᴅɪᴍᴀɴᴀ*\n\n> Daalein sawal!\n\n*Misaal:*\n> .dimana jodohku maujood hai?`);
      }
      
      const answer = answers[Math.floor(Math.random() * answers.length)];
      
      await m.reply(`${m.body.slice(1)}?
  *${answer}*`);
  }
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
