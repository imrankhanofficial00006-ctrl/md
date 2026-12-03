// cr: Abdul MD
// fun/kyun — ek file: metadata + code feature (gabungan se engine3/plugins/fun/kyun.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "kyun",
  "command": [
    "mengapa",
    "kenapa",
    "why"
  ],
  "category": "fun",
  "desc": "Ask bot kyun koi cheez",
  "usage": ".mengapa <pertanyaan>",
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
module.exports = __hm.plugin("fun/mengapa", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/mengapa.js'
  const __hmExports = {};
  const pluginConfig = {
      name: 'mengapa',
      alias: ['kenapa', 'why'],
      category: 'fun',
      description: 'Ask bot kyun koi cheez',
      usage: '.mengapa <sawal>',
      example: '.mengapa Sky Blue?',
      isOwner: false,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 3,
      energi: 0,
      isEnabled: true
  };
  
  const answers = [
      'Karena memang sudah takdirnya begitu.',
      'Hmm, Question accha! Main bhi confused.',
      'Kyunki itulah Method kerjanya.',
      'Kyunki Tuhan berkehendak is tarah.',
      'Main nahi pata, search karein mein Google sirf.',
      'Kyunki ya gitu sirf.',
      'Shayad kyunki kebetulan?',
      'Kyunki World waqai full mystery.',
      'Hmm, mushkil explained .',
      'Kyunki Nature Universe working is tareeqe se jo misterius.',
      'Main bhi penasaran, kyun ya?',
      'Kyunki hal wo waqai seharusnya Occurred.',
      'Question jo accha! Sayangnya main nahi ke paas hai jawabannya.',
      'Kyunki itulah keunikan Alive.',
      'Kyunki har hal ke paas hai alasannya har ek.',
      'Hmm... main zaroorat hai Time ke liye memikirkannya.',
      'Kyunki begitulah logikanya.',
      'Main Taste kyunki waqai zaroori waise.',
      'Kyunki tamam koi cheez aapas mein related.',
      'Nah itu aku juga mikir!'
  ];
  
  async function handler(m) {
      const text = m.text?.trim();
      
      if (!text) {
          return m.reply(`🤔 *ᴍᴇɴɢᴀᴘᴀ*\n\n> Daalein sawal!\n\n*Misaal:*\n> .mengapa Sky Blue?`);
      }
      
      const answer = answers[Math.floor(Math.random() * answers.length)];
      
      await m.reply(`${m.body.slice(1)}?\n*${answer}*`);
  }
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
