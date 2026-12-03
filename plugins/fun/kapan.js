// cr: Abdul MD
// fun/kab — ek file: metadata + code feature (gabungan se engine3/plugins/fun/kab.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "kab",
  "command": [
    "kapan",
    "when"
  ],
  "category": "fun",
  "desc": "Ask bot kab koi cheez",
  "usage": ".kapan <pertanyaan>",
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
module.exports = __hm.plugin("fun/kapan", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/kapan.js'
  const __hmExports = {};
  const pluginConfig = {
      name: 'kapan',
      alias: ['when'],
      category: 'fun',
      description: 'Ask bot kab koi cheez',
      usage: '.kapan <sawal>',
      example: '.kapan main Marriage?',
      isOwner: false,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 3,
      energi: 0,
      isEnabled: true
  };
  
  const answers = [
      'Besok mungkin?',
      'Year samne lagta hai.',
      '3 Day dobara!',
      'Hmm, abhi bhi purana .',
      'Sebentar dobara kyun!',
      'Agar ho chuka waktunya, zaroor Occurred.',
      'Month samne!',
      'Entah kab, jo important sabar.',
      'Waqt ke andar paas!',
      '10 Year dobara shayad?',
      'Nahi purana dobara!',
      'Agar Soulmate, zaroor mila.',
      'Hmm, mushkil diprediksi.',
      'Week samne!',
      'Agar usahanya zyada sakht, zyada fast!',
      'Pas waktunya exact.',
      'Secepatnya, sukoon sirf.',
      'Ntar agar ho chuka Ready.',
      'Mein hitungan Day!',
      'Saat kamu sudah siap menerimanya.'
  ];
  
  async function handler(m) {
      const text = m.text?.trim();
      
      if (!text) {
          return m.reply(`⏰ *ᴋᴀᴘᴀɴ*\n\n> Daalein sawal!\n\n*Misaal:*\n> .kapan main Marriage?`);
      }
      
      const answer = answers[Math.floor(Math.random() * answers.length)];
      
      await m.reply(`${m.body.slice(1)}?\n*${answer}*`);
  }
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
