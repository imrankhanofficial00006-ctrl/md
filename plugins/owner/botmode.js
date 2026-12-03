// cr: Abdul MD
// owner/botmode — ek file: metadata + code feature (gabungan se engine3/plugins/owner/botmode.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "botmode",
  "command": [
    "botmode",
    "setmode"
  ],
  "category": "owner",
  "desc": "Setting mode bot (md/cpanel/store/pushkontak/all)",
  "usage": ".botmode <mode>",
  "owner": true,
  "group": false,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 3,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/owner").split('\\').join('/')
module.exports = __hm.plugin("owner/botmode", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/botmode.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const config = __hmDef(require("../../lib/ext/config.e3.js"));
  const { getDatabase } = require("../../lib/ext/src/lib/haimiya-database.js");
  
  const pluginConfig = {
      name: 'botmode',
      alias: ['setmode', 'mode'],
      category: 'owner',
      description: 'Setting mode bot (md/cpanel/store/pushkontak/all)',
      usage: '.botmode <mode>',
      example: '.botmode store',
      isOwner: true,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 3,
      energi: 0,
      isEnabled: true
  }
  
  const VALID_MODES = ['md', 'cpanel', 'store', 'pushkontak', 'otp', 'all']
  
  const MODE_DESCRIPTIONS = {
      md: 'Mode default, tamam Feature siwaye panel/store/pushkontak',
      cpanel: 'Mode panel, main + group + sticker + owner + tools + panel',
      store: 'Mode store manual, main + group + sticker + owner + store',
      pushkontak: 'Mode pushkontak, main + group + sticker + owner + pushkontak',
      otp: 'Mode OTP service, main + group + sticker + owner + otp',
      all: 'Mode full, TAMAM Feature se tamam mode sakta diakses'
  }
  
  async function handler(m, { sock }) {
      const db = getDatabase()
      const args = m.args || []
      
      let mode = (args[0] || '').toLowerCase()
      const flags = args.slice(1).map(f => f.toLowerCase())
      const globalMode = db.setting('botMode') || 'all'
      const groupData = m.isGroup ? (db.getGroup(m.chat) || {}) : {}
      const groupMode = groupData.botMode || null
      
      if (!mode) {
          let txt = `╭┈┈⬡「 🤖 *ʙᴏᴛ ᴍᴏᴅᴇ* 」\n`
          txt += `┃ ㊗ ɢʟᴏʙᴀʟ: *${globalMode.toUpperCase()}*\n`
          
          if (m.isGroup) {
              txt += `┃ ㊗ ɢʀᴜᴘ: *${(groupMode || 'INHERIT').toUpperCase()}*\n`
          }
          txt += `╰┈┈⬡\n\n`
          
          txt += `╭┈┈⬡「 📋 *ᴀᴠᴀɪʟᴀʙʟᴇ ᴍᴏᴅᴇs* 」\n`
          
          const currentMode = m.isGroup ? (groupMode || globalMode) : globalMode
          
          for (const [key, desc] of Object.entries(MODE_DESCRIPTIONS)) {
              const isActive = key === currentMode ? ' ✅' : ''
              txt += `┃ ㊗ *${key.toUpperCase()}*${isActive}\n`
              txt += `┃   ${desc}\n`
          }
          txt += `╰┈┈⬡\n\n`
          
          txt += `*ꜰʟᴀɢ sᴛᴏʀᴇ:*\n`
          txt += `> \`${m.prefix}botmode store\` - Manual order\n`
          txt += `> \`${m.prefix}botmode md\` → Mode default\n`
          txt += `> \`${m.prefix}botmode all\` → Sab feature`
          
          await m.reply(txt)
          return
      }
  
      if (!VALID_MODES.includes(mode)) {
          return m.reply(
              `❌ *ᴍᴏᴅᴇ ᴛɪᴅᴀᴋ ᴠᴀʟɪᴅ*\n\n` +
              `> Mode Available: \`${VALID_MODES.join(', ')}\``
          )
      }
  
      if (m.isGroup) {
          const newGroupData = {
              ...groupData,
              botMode: mode
          }
  
          if (mode === 'store') {
              newGroupData.storeConfig = {
                  ...(groupData.storeConfig || {}),
                  products: groupData.storeConfig?.products || []
              }
          }
  
          db.setGroup(m.chat, newGroupData)
      } else {
          db.setting('botMode', mode)
      }
  
      db.save()
      await m.react('✅')
  
      let extraInfo = ''
      if (mode === 'store' && m.isGroup) {
          extraInfo = `\n\n📋 *Manual mode*\n> Admin zaroorat hai confirm order manual`
      }
  
      await m.reply(
          `✅ *ᴍᴏᴅᴇ ᴅɪᴜʙᴀʜ*\n\n` +
          `> Mode: *${mode.toUpperCase()}*\n` +
          `> ${MODE_DESCRIPTIONS[mode]}\n` +
          extraInfo +
          `\n\n` +
          (m.isGroup ? `> _Mode group ye bhi tabdeel kiya gaya._` : `> _Mode global tabdeel kiya gaya._`)
      )
  
      console.log(`[BotMode] Changed to ${mode.toUpperCase()} by ${m.pushName} (${m.sender})`)
  }
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  Object.defineProperty(__hmExports, "VALID_MODES", { enumerable: true, get: () => VALID_MODES });
  Object.defineProperty(__hmExports, "MODE_DESCRIPTIONS", { enumerable: true, get: () => MODE_DESCRIPTIONS });
  return __hmExports
})
