// cr: Abdul MD
// ai/Math — ek file: metadata + code feature (gabungan se engine3/plugins/ai/Math.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "mathgpt",
  "command": [
    "mathgpt",
    "mathsolver"
  ],
  "category": "ai",
  "desc": "AI ke liye complete kar raha hai Question Math",
  "usage": ".matematika <soal>",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 10,
  "energi": 1,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/ai").split('\\').join('/')
module.exports = __hm.plugin("ai/matematika", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/matematika.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.js"));
  const axios = __hmDef(require("axios"));
  const config = __hmDef(require("../../lib/ext/config.e3.js"));
  
  const pluginConfig = {
      name: 'matematika',
      alias: ['mathgpt', 'math', 'mathsolver'],
      category: 'ai',
      description: 'AI ke liye complete kar raha hai Question Math',
      usage: '.matematika <soal>',
      example: '.matematika 2+2 kitna?',
      isOwner: false,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 10,
      energi: 1,
      isEnabled: true
  }
  
  async function handler(m, { sock }) {
      const text = m.args.join(' ')
  
      if (!text) {
          return m.reply(`📐 *ᴍᴀᴛʜ ɢᴘᴛ*\n\n> Daalein Question Math\n\n\`Misaal: ${m.prefix}Math 2+2 kitna?\``)
      }
  
      m.react('🕕')
  
      try {
          const url = `https://api.nexray.eu.cc/ai/mathgpt?text=${encodeURIComponent(text)}`
          
          const { data } = await axios.get(url, {
              timeout: 30000,
              headers: {
                  "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64)"
              }
          })
  
          if (!data.status || !data.result) {
              await m.react('❌')
              return m.reply("⚠️ Process karne mein nakami hui Question Math.")
          }
  
          const answer = data.result
  
          m.react('✅')
          await m.reply(`${answer}`)
  
      } catch (error) { globalThis.__haimiyaCatch?.(error);
          m.react('☢')
          m.reply(te(m.prefix, m.command, m.pushName))
      }
  }
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
