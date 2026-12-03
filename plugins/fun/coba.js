// cr: Abdul MD
// fun/koshish karein — ek file: metadata + code feature (gabungan se engine3/plugins/fun/koshish karein.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "try karein",
  "command": [
    "coba",
    "try"
  ],
  "category": "fun",
  "desc": "Try karein poochein koi cheez ke bot",
  "usage": ".coba <pertanyaan>",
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
module.exports = __hm.plugin("fun/coba", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/coba.js'
  const __hmExports = {};
  const pluginConfig = {
      name: 'coba',
      alias: ['try'],
      category: 'fun',
      description: 'Koshish karein poochein koi cheez ke bot',
      usage: '.koshish karein <sawal>',
      example: '.coba Guess karein kya jo main pikirkan',
      isOwner: false,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 3,
      energi: 0,
      isEnabled: true
  };
  
  const answers = [
      'Hmm, aku coba ya... Kamu lagi mikirin makanan!',
      'Main Guess karein... Aap dobara free!',
      'Try karein ya... Lagta hai aap dobara khush!',
      'Hmm, main Taste aap dobara confused.',
      'Main try karein nebak... Aap dobara yaad aa rahi hai koi shakhs?',
      'Lagta hai aap dobara chill .',
      'Main Guess karein aap dobara scroll HP lagatar.',
      'Hmm, zaroor dobara bore ya?',
      'Try karein guessed... Aap dobara pengen ghoomna phirna!',
      'Main Taste aap dobara zaroorat hai hiburan.',
      'Hmm, lagta hai aap dobara happy!',
      'Main try karein... Aap zaroor dobara penasaran!',
      'Tebakan main: aap dobara rebahan.',
      'Hmm, aap shayad dobara mikirin koi shakhs spesial.',
      'Main try karein: aap dobara chahte hain curhat?',
      'Lagta hai aap dobara pengen Game khelein!',
      'Hmm, main Guess karein aap dobara dengerin Music.',
      'Try karein main Guess karein... Aap dobara mein Room!',
      'Main Taste aap dobara waiting for something.',
      'Hmm, tebakan aku: kamu butuh temen ngobrol!'
  ];
  
  async function handler(m) {
      const text = m.text?.trim();
      
      if (!text) {
          return m.reply(`🎯 *ᴄᴏʙᴀ*\n\n> Daalein koi cheez!\n\n*Misaal:*\n> .koshish karein Guess karein kya jo main pikirkan`);
      }
      
      const answer = answers[Math.floor(Math.random() * answers.length)];
      
      await m.reply(`${m.body.slice(1)}?
  *${answer}*`);
  }
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
