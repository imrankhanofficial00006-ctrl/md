// cr: Abdul MD
// fun/bisakah — ek file: metadata + code feature (gabungan se engine3/plugins/fun/bisakah.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "bisakah",
  "command": [
    "bisakah",
    "bisa"
  ],
  "category": "fun",
  "desc": "Ask bot bisakah koi cheez",
  "usage": ".bisakah <pertanyaan>",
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
module.exports = __hm.plugin("fun/bisakah", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/bisakah.js'
  const __hmExports = {};
  const pluginConfig = {
      name: 'bisakah',
      alias: ['bisa'],
      category: 'fun',
      description: 'Ask bot bisakah koi cheez',
      usage: '.bisakah <sawal>',
      example: '.bisakah main lulus exam?',
      isOwner: false,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 3,
      energi: 0,
      isEnabled: true
  };
  
  const answers = [
      'Bisa banget! Percaya diri aja!',
      'Hmm, lagta hai mushkil .',
      'Zaroor sakta! Himmmat!',
      'Nahi sakta, Sorry.',
      'Shayad sakta, agar effort sakht.',
      'Zaroor sakta! Mat Surrender!',
      'Agak mushkil , lekin sakta tried.',
      'Sakta kyun! Yaqeen !',
      'Lagta hai nahi .',
      'Sakta! Chalein buktikan!',
      'Hmm... main shak.',
      'Sakta bohot! Gas lagatar!',
      'Nahi sakta, try karein doosra.',
      'Sakta! Yaqeen sama diri khud!',
      'Mushkil, lekin nahi berarti nahi shayad.',
      'Absolutely! Aap zaroor sakta!',
      'Lagta hai zaroorat effort ekstra ye.',
      'Sakta! Mat ragukan khud!',
      'Hmm, thori der baad dobara try karein .',
      'Bisa! Aku percaya kamu!'
  ];
  
  async function handler(m) {
      const text = m.text?.trim();
      
      if (!text) {
          return m.reply(`💪 *ʙɪsᴀᴋᴀʜ*\n\n> Daalein sawal!\n\n*Misaal:*\n> .bisakah main lulus exam?`);
      }
      
      const answer = answers[Math.floor(Math.random() * answers.length)];
      
      await m.reply(`${m.body.slice(1)}?
  *${answer}*`);
  }
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
