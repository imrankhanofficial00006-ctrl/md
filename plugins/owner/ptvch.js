// cr: Abdul MD
// owner/ptvch — ek file: metadata + code feature (gabungan se engine3/plugins/owner/ptvch.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "ptvch",
  "command": [
    "ptvch",
    "ptvchanel",
    "ptvstory"
  ],
  "category": "owner",
  "desc": "bhejein video ke taur par PTV ke channel",
  "usage": ".ptvch (reply video)",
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
module.exports = __hm.plugin("owner/ptvch", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/ptvch.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const config = __hmDef(require("../../lib/ext/config.e3.js"));
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.js"));
  const pluginConfig = {
      name: 'ptvch',
      alias: ['ptvchanel', 'ptvstory'],
      category: 'owner',
      description: 'Bhejein video ke taur par PTV ke channel',
      usage: '.ptvch (reply video)',
      example: '.ptvch',
      isOwner: true,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 5,
      energi: 0,
      isEnabled: true
  }
  
  async function handler(m, { sock }) {
      let video = null
      
      if (m.quoted && m.quoted.isVideo) {
          try {
              video = await m.quoted.download()
          } catch (e) {
              return m.reply(`❌ Nakaam download video se quoted.`)
          }
      } else if (m.isVideo) {
          try {
              video = await m.download()
          } catch (e) {
              return m.reply(`❌ Nakaam download video.`)
          }
      }
      
      if (!video) {
          return m.reply(
              `⚠️ *ᴄᴀʀᴀ ᴘᴀᴋᴀɪ*\n\n` +
              `> Bhejein *video* ya *reply karein video* phir type karein:\n` +
              `> \`${m.prefix}ptvch\``
          )
      }
      
      const channelId = config.saluran?.id || '120363424132521336@newsletter'
      
      await m.reply(`🕕 *ᴍᴇɴɢɪʀɪᴍ ᴘᴛᴠ ᴋᴇ ᴄʜᴀɴɴᴇʟ...*`)
      
      try {
          await sock.sendMessage(channelId, {
              video: video,
              mimetype: 'video/mp4',
              gifPlayback: true,
              ptv: true
          })
          
          await m.react('✅')
          return m.reply(`✅ *sᴜᴋsᴇs*\n\n> Video kamyab bheja gaya ke channel ke taur par PTV.`)
          
      } catch (err) {
          return m.reply(te(m.prefix, m.command, m.pushName))
      }
  }
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
