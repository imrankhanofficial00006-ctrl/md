// cr: Abdul MD
// owner/setdelay — ek file: metadata + code feature (gabungan se engine7/plugins/owner/setdelay.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "setdelay",
  "command": [
    "setdelay",
    "delay",
    "setdelaybot",
    "botdelay"
  ],
  "category": "owner",
  "desc": "Setting delay respon bot (cooldown global)",
  "usage": ".setdelay <detik>",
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
module.exports = __hm.plugin("owner/setdelay", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/setdelay.js'
  const __hmExports = {};
  const { getDatabase } = require("../../lib/ext/src/lib/haimiya-database.e4.js");
  const pluginConfig = {
      name: 'setdelay',
      alias: ['delay', 'setdelaybot', 'botdelay'],
      category: 'owner',
      description: 'Setting delay respon bot (cooldown global)',
      usage: '.setdelay <second>',
      example: '.setdelay 3',
      isOwner: true,
      cooldown: 5,
      isEnabled: true
  }
  
  async function handler(m, { db }) {
      const args = m.args || []
      const delayInput = args[0]
      
      // Validasi input
      if (!delayInput) {
          const currentDelay = db.setting('botDelay') || 0
          return m.reply(
  `╭───〔 𝗦𝗘𝗧𝗗𝗘𝗟𝗔𝗬 〕───⬣
 │
 │ ✦ *Method Istemal karein*
 │
 │ 𖦹 .setdelay <second>
 │
 │ ✦ *Example*
 │
 │ 𖦹 .setdelay 3  (delay 3 second)
  │  𖦹 .setdelay 0  (baghair delay)
  │
  │ ✦ *Status Waqt Ye*
  │
  │  ⏱️ ᴅᴇʟᴀʏ: ${currentDelay} ᴅᴇᴛɪᴋ
  │
  ╰──────────────────⬣`
          )
      }
      
      const delay = parseInt(delayInput)
      
      if (isNaN(delay) || delay < 0) {
          return m.reply(`❌ *ᴇʀʀᴏʀ*\n\n> Delay zaroori hai berupa number positif!`)
      }
      
      if (delay > 60) {
          return m.reply(`⚠️ *ᴘᴇʀɪɴɢᴀᴛᴀɴ*\n\n> Delay Max 60 second!`)
      }
      
      m.react('⏳')
      
      // Save karein database mein
      db.setting('botDelay', delay)
      
      m.react('✅')
      
      return m.reply(
  `╭───〔 𝗦𝗘𝗧𝗗𝗘𝗟𝗔𝗬 〕───⬣
  │
  │ ✦ *ᴅᴇʟᴀʏ ʙᴇʀʜᴀꜱɪʟ ᴅɪᴜʙᴀʜ*
  │
  │  ⏱️ ᴅᴇʟᴀʏ ʟᴀᴍᴀ: \`${db.setting('botDelayBefore') || 0}\` ᴅᴇᴛɪᴋ
  │  ⏱️ ᴅᴇʟᴀʏ ʙᴀʀᴜ: \`${delay}\` ᴅᴇᴛɪᴋ
  │
  │ ✦ *ᴘᴇɴɢᴀʀᴜʜ*
  │
  │  ${delay === 0 ? '✅ Bot hoga seedha respon baghair delay' : `⏳ Bot hoga delay ${delay} second pehle merespon`}
  │
  ╰──────────────────⬣`
      )
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
