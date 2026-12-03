// cr: Abdul MD
// owner/gantiapi — ek file: metadata + code feature (gabungan se engine7/plugins/owner/gantiapi.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "gantiapi",
  "command": [
    "gantiapi",
    "setapi"
  ],
  "category": "owner",
  "desc": "Change kar raha hai API mein plugin khaas",
  "usage": ".gantiapi <plugin> <api>",
  "owner": true,
  "group": false,
  "private": false,
  "premium": false,
  "cooldown": 3,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/owner").split('\\').join('/')
module.exports = __hm.plugin("owner/gantiapi", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/gantiapi.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const fs = __hmDef(require("fs"));
  const path = __hmDef(require("path"));
  const pluginConfig = {
      name: 'gantiapi',
      alias: ['setapi'],
      category: 'owner',
      description: 'Change kar raha hai API mein plugin khaas',
      usage: '.gantiapi <plugin> <api>',
      example: '.gantiapi tomediafire sk-xxxx',
      isOwner: true,
      cooldown: 3,
      energi: 0,
      isEnabled: true
  }
  
  async function handler(m) {
  
      const args = m.args || []
  
      if (args.length < 2) {
          return m.reply(
  `╭━━〔 💗 Abdul MD API SYSTEM 💗 〕━━⬣
 ┃
 ┃ Darling, formatnya ghalat 😖
 ┃
 ┃ Example :
 ┃ .gantiapi tomediafire sk-xxxx
  ┃
  ╰━━━━━━━━━━━━━━━━⬣`)
      }
  
      const pluginName = args[0]
      const newApi = args.slice(1).join(' ')
  
      const pluginPath = path.join(process.cwd(), 'plugins', `${pluginName}.js`)
  
      if (!fs.existsSync(pluginPath)) {
          return m.reply(
  `╭━━〔 ❌ Abdul MD SYSTEM 〕━━⬣
  ┃ Plugin *${pluginName}* nahi mila
  ╰━━━━━━━━━━━━━━━━⬣`)
      }
  
      try {
  
          let file = fs.readFileSync(pluginPath, 'utf8')
  
          const apiRegex = /(apiKey\s*[:=]\s*['"`])(.*?)(['"`])/i
  
          if (!apiRegex.test(file)) {
              return m.reply(
  `╭━━〔 ⚠️ Abdul MD SYSTEM 〕━━⬣
  ┃ API nahi mila di plugin
  ┃ *${pluginName}*
  ╰━━━━━━━━━━━━━━━━⬣`)
          }
  
          file = file.replace(apiRegex, `$1${newApi}$3`)
  
          fs.writeFileSync(pluginPath, file)
  
          await m.reply(
  `╭━━〔 💗 Abdul MD API UPDATED 💗 〕━━⬣
  ┃
  ┃ Plugin : *${pluginName}*
  ┃ API naya : *${newApi}*
 ┃
 ┃ API kamyab change kiya ja sakta hai darling 😋
 ┃ Mat bhool gaya restart bot ya
 ┃
 ╰━━━━━━━━━━━━━━━━⬣`
          )
  
      } catch (err) {
  
          m.reply(
  `╭━━〔 ❌ Abdul MD ERROR 〕━━⬣
  ┃ ${err.message}
  ╰━━━━━━━━━━━━━━━━⬣`)
      }
  
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
