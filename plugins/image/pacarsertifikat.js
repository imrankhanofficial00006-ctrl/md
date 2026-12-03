// cr: Abdul MD
// canvas/pacarsertifikat — ek file: metadata + code feature (gabungan se engine7/plugins/canvas/pacarsertifikat.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "pacarsertifikat",
  "command": [
    "pacarsertifikat",
    "sertifikatpacar",
    "certpacar",
    "pacarcert"
  ],
  "category": "image",
  "desc": "banayein certificate Partner",
  "usage": ".pacarsertifikat <nama1> <nama2>",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "cooldown": 10,
  "energi": 1,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/canvas").split('\\').join('/')
module.exports = __hm.plugin("canvas/pacarsertifikat", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/pacarsertifikat.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const axios = __hmDef(require("axios"));
  const config = __hmDef(require("../../lib/ext/config.e7.js"));
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.e7.js"));
  
  const pluginConfig = {
      name: 'pacarsertifikat',
      alias: ['sertifikatpacar', 'certpacar', 'pacarcert'],
      category: 'image',
      description: 'Bana raha certificate Partner',
      usage: '.pacarsertifikat <nama1> <nama2>',
      example: '.pacarsertifikat Budi Ani',
      isOwner: false,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 10,
      energi: 1,
      isEnabled: true
  }
  
  async function handler(m, { sock }) {
      const args = m.args || []
      
      if (args.length < 2) {
          return m.reply(
              `💑 *sᴇʀᴛɪꜰɪᴋᴀᴛ ᴘᴀᴄᴀʀ*\n\n` +
              `╭┈┈⬡「 📋 *ᴄᴀʀᴀ ᴘᴀᴋᴀɪ* 」\n` +
              `┃ ◦ \`${m.prefix}pacarsertifikat <nama1> <nama2>\`\n` +
              `╰┈┈⬡\n\n` +
              `> Misaal: \`${m.prefix}pacarsertifikat Budi Ani\``
          )
      }
      
      const name1 = args[0]
      const name2 = args.slice(1).join(' ')
      
      m.react('💑')
      
      try {
          const apiKey = config.zeroApi?.lolhuman
          
          if (!apiKey) {
              throw new Error('API Key nahi mila di config')
          }
          
          const apiUrl = `https://api.lolhuman.xyz/api/pacarserti?apikey=${apiKey}&name1=${encodeURIComponent(name1)}&name2=${encodeURIComponent(name2)}`
          
          await sock.sendMedia(m.chat, apiUrl, null, m, {
              type: 'image',
          })
          
          m.react('✅')
          
      } catch (error) {
          m.react('☢')
          m.reply(te(m.prefix, m.command, m.pushName))
      }
  }
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
