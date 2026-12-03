// cr: Abdul MD
// owner/setversi — ek file: metadata + code feature (gabungan se engine7/plugins/owner/setversi.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "setversi",
  "command": [
    "setversi",
    "setversion",
    "gantiversi",
    "updateversion"
  ],
  "category": "owner",
  "desc": "Update Version bot di config.js",
  "usage": ".setversi <versi_baru>",
  "owner": true,
  "group": false,
  "private": false,
  "premium": false,
  "cooldown": 5,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/owner").split('\\').join('/')
module.exports = __hm.plugin("owner/setversi", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/setversi.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const fs = __hmDef(require("fs"));
  const path = __hmDef(require("path"));
  const { HAIMIYA_CORE_CONFIG } = require("../../lib/ext/config.e7.js");
  const config = __hmDef(require("../../lib/ext/config.e7.js"));
  const pluginConfig = {
      name: 'setversi',
      alias: ['setversion', 'gantiversi', 'updateversion'],
      category: 'owner',
      description: 'Update Version bot di config.js',
      usage: '.setversi <versi_baru>',
      example: '.setversi 2.5.1',
      isOwner: true,
      cooldown: 5,
      isEnabled: true
  }
  
  async function handler(m) {
      const args = m.args || []
      const newVersion = args[0]
      
      // Validasi format Version (semver: x.x.x ya x.x)
      const versionRegex = /^\d+(\.\d+){1,2}$/
      
      if (!newVersion || !versionRegex.test(newVersion)) {
          return m.reply(
  `╭───〔 𝗦𝗘𝗧𝗩𝗘𝗥𝗦𝗜 〕───⬣
 │
 │ ✦ *Method Istemal karein*
 │
 │ 𖦹 .setversi <versi_baru>
 │
 │ ✦ *Example*
 │
 │ 𖦹 .setversi 2.5.1
  │  𖦹 .setversi 3.0.0
  │
  │ ✦ *Format*
  │
  │  𖦹 x.x.x ya x.x
  │
  ╰──────────────────⬣`
          )
      }
      
      m.react('⏳')
      
      try {
          const configPath = path.join(process.cwd(), 'config.js')
          
          if (!fs.existsSync(configPath)) {
              throw new Error('File config.js nahi mila!')
          }
          
          // Read karein file config.js
          let configContent = fs.readFileSync(configPath, 'utf8')
          
          // Talash karein Version purana
          const oldVersionMatch = configContent.match(/version:\s*['"`]([^'"`]+)['"`]/)
          const oldVersion = oldVersionMatch ? oldVersionMatch[1] : 'nahi known'
          
          // Badlein Version ke sath regex
          const newConfigContent = configContent.replace(
              /(version:\s*['"`])[^'"`]+(['"`])/,
              `$1${newVersion}$2`
          )
          
          // Likhein wapis ke config.js
          fs.writeFileSync(configPath, newConfigContent, 'utf8')
          
          // Update config jo ho chuka di-require
          if (config.bot) {
              HAIMIYA_CORE_CONFIG.bot.version = newVersion
          }
          
          m.react('✅')
          
          return m.reply(
  `╭───〔 𝗦𝗘𝗧𝗩𝗘𝗥𝗦𝗜 〕───⬣
  │
  │ ✦ *ᴠᴇʀꜱɪ ʙᴇʀʜᴀꜱɪʟ ᴅɪᴜʙᴀʜ*
  │
  │  🗑️ ᴠᴇʀꜱɪ ʟᴀᴍᴀ: \`${oldVersion}\`
  │  ✨ ᴠᴇʀꜱɪ ʙᴀʀᴜ: \`${newVersion}\`
  │
  │ ✦ *ᴄᴀᴛᴀᴛᴀɴ*
  │
  │  💾 ʀᴇꜱᴛᴀʀᴛ ʙᴏᴛ ᴊɪᴋᴀ ᴘᴇʀʟᴜ
  │
  ╰──────────────────⬣`
          )
          
      } catch (error) {
          console.error('[SetVersi] Error:', error)
          m.react('❌')
          return m.reply(
  `╭───〔 𝗘𝗥𝗥𝗢𝗥 〕───⬣
  │
  │ ❌ *ɢᴀɢᴀʟ ᴍᴇɴɢᴜʙᴀʜ ᴠᴇʀꜱɪ*
  │
  │ > ${error.message}
  │
  ╰──────────────────⬣`
          )
      }
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
