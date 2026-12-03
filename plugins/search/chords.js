// cr: Abdul MD
// talash/chords — ek file: metadata + code feature (gabungan se engine3/plugins/talash/chords.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "chords",
  "command": [
    "chords",
    "chord",
    "kunci",
    "kuncigitar"
  ],
  "category": "search",
  "desc": "search karein chord/key gitar Music",
  "usage": ".chords <judul lagu>",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 5,
  "energi": 0,
  "needs": {
    "apikeys": [
      "neoxr"
    ],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/search").split('\\').join('/')
module.exports = __hm.plugin("search/chords", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/chords.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const axios = __hmDef(require("axios"));
  const config = __hmDef(require("../../lib/ext/config.e3.js"));
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.js"));
  const pluginConfig = {
      name: 'chords',
      alias: ['chord', 'kunci', 'kuncigitar'],
      category: 'search',
      description: 'Talash karein chord/key gitar gana',
      usage: '.chords <unwan gana>',
      example: '.chords komang',
      isOwner: false,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 5,
      energi: 0,
      isEnabled: true
  }
  
  const NEOXR_APIKEY = config.APIkey?.neoxr || ''
  
  async function handler(m, { sock }) {
      const text = m.text?.trim()
      
      if (!text) {
          return m.reply(
              `🎸 *ᴄʜᴏʀᴅs sᴇᴀʀᴄʜ*\n\n` +
              `> Talash karein chord/key gitar gana\n\n` +
              `> Misaal:\n` +
              `\`${m.prefix}chords komang\`\n` +
              `\`${m.prefix}chord Journey terindah\``
          )
      }
      
      m.react('🕕')
      
      try {
          const { data } = await axios.get(`https://api.neoxr.eu/api/chord?q=${encodeURIComponent(text)}&apikey=${NEOXR_APIKEY}`, {
              timeout: 30000
          })
          
          if (!data?.status || !data?.data?.chord) {
              m.react('❌')
              return m.reply(`❌ Chord nahi mila ke liye: \`${text}\``)
          }
          
          const chord = data.data.chord
  
          const caption = `${chord}`
          await m.reply(caption)
          m.react('✅')
          
      } catch (err) {
          m.react('☢')
          return m.reply(te(m.prefix, m.command, m.pushName))
      }
  }
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
