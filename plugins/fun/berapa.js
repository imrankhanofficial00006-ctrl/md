// cr: Abdul MD
// fun/kitna — ek file: metadata + code feature (gabungan se engine3/plugins/fun/kitna.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "kitna",
  "command": [
    "berapa",
    "howmuch",
    "howmany"
  ],
  "category": "fun",
  "desc": "Ask bot kitna koi cheez",
  "usage": ".berapa <pertanyaan>",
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
module.exports = __hm.plugin("fun/berapa", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/berapa.js'
  const __hmExports = {};
  const pluginConfig = {
      name: 'berapa',
      alias: ['howmuch', 'howmany'],
      category: 'fun',
      description: 'Ask bot kitna koi cheez',
      usage: '.berapa <sawal>',
      example: '.berapa Age jodohku?',
      isOwner: false,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 3,
      energi: 0,
      isEnabled: true
  };
  
  const answers = [
      '1',
      '7',
      '12',
      '21',
      '99',
      '69',
      '100',
      '50',
      '25',
      '1000',
      '5',
      '17',
      '88',
      '33',
      'nothing (jawabannya hamesha nothing)',
      'Bohot bohot!',
      'Sirf thora.',
      'Nahi terhitung!',
      'Hmm, taqreeban 10-an.',
      'Se zyada jo aap kira!',
      'Gak tau ah, males'
  ];
  
  async function handler(m) {
      const text = m.text?.trim();
      
      if (!text) {
          return m.reply(`🔢 *ʙᴇʀᴀᴘᴀ*\n\n> Daalein sawal!\n\n*Misaal:*\n> .berapa Age jodohku?`);
      }
      
      const answer = answers[Math.floor(Math.random() * answers.length)];
      
      await m.reply(`${m.body.slice(1)}?
  *${answer}*`);
  }
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
