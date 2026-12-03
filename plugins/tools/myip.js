// cr: Abdul MD
// tools/myip — ek file: metadata + code feature (gabungan se engine7/plugins/tools/myip.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "myip",
  "command": [
    "myip",
    "botip",
    "publicip"
  ],
  "category": "tools",
  "desc": "check karein IP Public server bot",
  "usage": ".myip",
  "owner": true,
  "group": false,
  "private": false,
  "premium": false,
  "cooldown": 10,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/tools").split('\\').join('/')
module.exports = __hm.plugin("tools/myip", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/myip.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  /*
 Extra Features Result audit FURINA V17 → Abdul MD.
 */
  
  const axios = __hmDef(require("axios"));
  
  const pluginConfig = {
      name: 'myip',
      alias: ['botip', 'publicip'],
      category: 'tools',
      description: 'Check karein IP Public server bot',
      usage: '.myip',
      example: '.myip',
      isOwner: true,
      cooldown: 10,
      energi: 0,
      isEnabled: true
  }
  
  async function handler(m) {
      try {
          m.react('🔎')
          const { data } = await axios.get('https://api.ipify.org?format=json', { timeout: 10000 })
          const ip = data?.ip
          if (!ip) throw new Error('IP khali')
          return m.reply(`🔎 *IP Public Bot:* ${ip}`)
      } catch (error) {
          console.error('[myip]', error)
          return m.reply('❌ Nakaam fetch kar raha hai IP Public server.')
      }
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
