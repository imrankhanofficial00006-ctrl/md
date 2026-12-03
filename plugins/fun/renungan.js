// cr: Abdul MD
// fun/renungan — ek file: metadata + code feature (gabungan se engine3/plugins/fun/renungan.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "renungan",
  "command": [
    "renungan",
    "mutiara"
  ],
  "category": "fun",
  "desc": "Random Image renungan/motivasi",
  "usage": ".renungan",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 5,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/fun").split('\\').join('/')
module.exports = __hm.plugin("fun/renungan", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/renungan.js'
  const __hmExports = {};
  const { getRandomItem } = require("../../lib/ext/src/lib/haimiya-game-data.js");
  const { fetchBuffer } = require("../../lib/ext/src/lib/haimiya-utils.js");
  const pluginConfig = {
      name: 'renungan',
      alias: ['motivasi', 'mutiara'],
      category: 'fun',
      description: 'Random tasveer renungan/motivasi',
      usage: '.renungan',
      example: '.renungan',
      isOwner: false,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 5,
      energi: 0,
      isEnabled: true
  };
  
  async function handler(m, { sock }) {
      m.react('🕕')
      try {
          await sock.sendMedia(m.chat, getRandomItem('renungan.json'), null, m, {
              type: 'image'
          })
          m.react('✅')
      } catch (error) {
          m.react('❌')
          await m.reply('❌ Nakaam fetch kar raha hai tasveer. Koshish karein dobara!');
      }
  }
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
