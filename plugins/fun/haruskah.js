// cr: Abdul MD
// fun/haruskah — ek file: metadata + code feature (gabungan se engine3/plugins/fun/haruskah.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "haruskah",
  "command": [
    "haruskah",
    "harus",
    "should"
  ],
  "category": "fun",
  "desc": "Ask bot haruskah koi cheez",
  "usage": ".haruskah <pertanyaan>",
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
module.exports = __hm.plugin("fun/haruskah", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/haruskah.js'
  const __hmExports = {};
  const pluginConfig = {
      name: 'haruskah',
      alias: ['harus', 'should'],
      category: 'fun',
      description: 'Ask bot haruskah koi cheez',
      usage: '.haruskah <sawal>',
      example: '.haruskah main menyatakan pyaar?',
      isOwner: false,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 3,
      energi: 0,
      isEnabled: true
  };
  
  const answers = [
      'Ya, harus!',
      'Nahi usah.',
      'Hmm, terserah aap .',
      'Zaroori bohot! Mat shak!',
      'Nahi zaroori bhi.',
      'Agar menurutmu zaroorat, karein!',
      'Soch pehle bilkul theek.',
      'Zaroori! Abhi!',
      'Mat, mending wait karein pehle.',
      'Zaroori, lekin dhyaan se.',
      'Nahi zaroori, lekin ijazat.',
      'Wajib!',
      'Hmm, skip sirf .',
      'Karein agar ho chuka yaqeen.',
      'Zaroori, ke liye Period depanmu!',
      'Nahi zaroori, chill sirf.',
      'Go for it!',
      'Mat buru-buru, soch dobara.',
      'Zaroor zaroori!',
      'Lihat situasinya dulu.'
  ];
  
  async function handler(m) {
      const text = m.text?.trim();
      
      if (!text) {
          return m.reply(`⚖️ *ʜᴀʀᴜsᴋᴀʜ*\n\n> Daalein sawal!\n\n*Misaal:*\n> .haruskah main menyatakan pyaar?`);
      }
      
      const answer = answers[Math.floor(Math.random() * answers.length)];
      
      await m.reply(`${m.body.slice(1)}?
  *${answer}*`);
  }
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
