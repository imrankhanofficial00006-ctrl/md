// cr: Abdul MD
// canvas/pakustad — ek file: metadata + code feature (gabungan se engine3/plugins/canvas/pakustad.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "pakustad",
  "command": [
    "pakustad",
    "pak-ustad",
    "tanyaustad"
  ],
  "category": "image",
  "desc": "Ask pak ustad (Image)",
  "usage": ".pakustad <pertanyaan>",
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
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/canvas").split('\\').join('/')
module.exports = __hm.plugin("canvas/pakustad", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/pakustad.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const { f } = require("../../lib/ext/src/lib/haimiya-http.js");
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.js"));
  const pluginConfig = {
      name: ['pakustad', 'pak-ustad', 'tanyaustad'],
      alias: [],
      category: 'fun',
      description: 'Ask pak ustad (tasveer)',
      usage: '.pakustad <sawal>',
      example: '.pakustad kyun main handsome',
      isOwner: false,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 10,
      energi: 1,
      isEnabled: true
  }
  
  async function handler(m, { sock }) {
      const text = m.text || m.quoted?.text
      
      if (!text) {
          return m.reply(
              `⚠️ *ᴄᴀʀᴀ ᴘᴀᴋᴀɪ*\n\n` +
              `> \`${m.prefix}pakustad <sawal>\`\n\n` +
              `> Misaal: \`${m.prefix}pakustad kyun main handsome\``
          )
      }
      
      await m.react('🕕')
      
      try {
          const apiUrl = `https://api.cuki.biz.id/api/canvas/ustadz?apikey=${(global.apiKeys && global.apiKeys.cuki) || ''}&text=${encodeURIComponent(text)}`
          const { results } = await f(apiUrl)
          await sock.sendMedia(m.chat, results.url, text, m, {
              type: 'image'
          })
          
          m.react('✅')
          
      } catch (err) { globalThis.__haimiyaCatch?.(err);
          m.react('☢')
          return m.reply(te(m.prefix, m.command, m.pushName))
      }
  }
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
