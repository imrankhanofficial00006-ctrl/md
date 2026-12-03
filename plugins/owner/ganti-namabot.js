// cr: Abdul MD
// owner/badlein-namabot — ek file: metadata + code feature (gabungan se engine3/plugins/owner/badlein-namabot.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "ganti-namabot",
  "command": [
    "ganti-namabot",
    "setnamabot",
    "setnamebot",
    "gantibot"
  ],
  "category": "owner",
  "desc": "change karein Name bot di config.js",
  "usage": ".ganti-namabot <nama baru>",
  "owner": true,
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
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/owner").split('\\').join('/')
module.exports = __hm.plugin("owner/ganti-namabot", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/ganti-namabot.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const fs = __hmDef(require("fs"));
  const path = __hmDef(require("path"));
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.js"));
  const pluginConfig = {
      name: 'ganti-namabot',
      alias: ['setnamabot', 'setnamebot', 'gantibot'],
      category: 'owner',
      description: 'Badlein naam bot di config.js',
      usage: '.badlein-namabot <naam naya>',
      example: '.ganti-namabot Abdul MD',
      isOwner: true,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 5,
      energi: 0,
      isEnabled: true
  }
  
  async function handler(m, { sock, config }) {
      const newName = m.args.join(' ')
      
      if (!newName) {
          return m.reply(`🤖 *ɢᴀɴᴛɪ ɴᴀᴍᴀ ʙᴏᴛ*\n\n> Naam waqt ye: *${config.bot?.name || '-'}*\n\n*Penggunaan:*\n\`${m.prefix}badlein-namabot <naam naya>\``)
      }
      
      try {
          const configPath = path.join(process.cwd(), 'config.js')
          let configContent = fs.readFileSync(configPath, 'utf8')
          
          configContent = configContent.replace(
              /bot:\s*\{[\s\S]*?name:\s*['"]([^'"]*)['"]/,
              (match, oldName) => match.replace(`'${oldName}'`, `'${newName}'`).replace(`"${oldName}"`, `'${newName}'`)
          )
          
          fs.writeFileSync(configPath, configContent)
          
          config.bot.name = newName
          
          m.reply(`✅ *ʙᴇʀʜᴀsɪʟ*\n\n> Naam bot change kiya ja sakta hai ke: *${newName}*`)
          
      } catch (error) {
          await m.reply(te(m.prefix, m.command, m.pushName))
      }
  }
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
