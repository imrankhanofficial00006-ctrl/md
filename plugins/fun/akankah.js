// cr: Abdul MD
// fun/akankah — ek file: metadata + code feature (gabungan se engine3/plugins/fun/akankah.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "akankah",
  "command": [
    "akankah",
    "akan",
    "will"
  ],
  "category": "fun",
  "desc": "Ask bot akankah koi cheez Occurred",
  "usage": ".akankah <pertanyaan>",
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
module.exports = __hm.plugin("fun/akankah", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/akankah.js'
  const __hmExports = {};
  const pluginConfig = {
      name: 'akankah',
      alias: ['akan', 'will'],
      category: 'fun',
      description: 'Ask bot akankah koi cheez Occurred',
      usage: '.akankah <sawal>',
      example: '.akankah main Success?',
      isOwner: false,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 3,
      energi: 0,
      isEnabled: true
  };
  
  const answers = [
      'Ya, pasti akan terjadi!',
      'Nahi, lagta hai nahi hoga.',
      'Shayad hoga, shayad nahi.',
      'InsyaAllah hoga Occurred!',
      'Hmm, mushkil diprediksi.',
      'Zaroor! Yaqeen sirf!',
      'Lagta hai nahi .',
      'Hoga Occurred agar aap chahte hain berusaha.',
      'Ek waqt baad mein, zaroor.',
      'Nahi hoga, Sorry.',
      'Zaroor hoga! Wait karein sirf!',
      'Hmm, main shak.',
      'Hoga! Yaqeen sama Process!',
      'Kemungkinannya chota.',
      'Zaroor hoga, main yaqeen!',
      'Nahi hoga, search karein doosra sirf.',
      'Hoga, lekin zaroorat hai Time.',
      'InsyaAllah!',
      'Agar Soulmate, zaroor hoga.',
      'Akan terjadi di saat yang tepat!'
  ];
  
  async function handler(m) {
      const text = m.text?.trim();
      
      if (!text) {
          return m.reply(`🔮 *ᴀᴋᴀɴᴋᴀʜ*\n\n> Daalein sawal!\n\n*Misaal:*\n> .akankah main kamyab?`);
      }
      
      const answer = answers[Math.floor(Math.random() * answers.length)];
      
      await m.reply(`${m.body.slice(1)}?
  *${answer}*`);
  }
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
