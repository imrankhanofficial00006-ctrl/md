// cr: Abdul MD
// group/antitagsw — ek file: metadata + code feature (gabungan se engine3/plugins/group/antitagsw.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "antitagsw",
  "command": [
    "antitag",
    "antistatustag"
  ],
  "category": "group",
  "desc": "Enabling/disabling anti tag status Group mein",
  "usage": ".antitagsw <on/off>",
  "owner": false,
  "group": true,
  "private": false,
  "premium": false,
  "admin": true,
  "botAdmin": true,
  "cooldown": 3,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/group").split('\\').join('/')
module.exports = __hm.plugin("group/antitagsw", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/antitagsw.js'
  const __hmExports = {};
  const pluginConfig = {
      name: 'antitagsw',
      alias: ['antitag', 'antistatustag'],
      category: 'group',
      description: 'Enabling/disabling anti tag status Group mein',
      usage: '.antitagsw <on/off>',
      example: '.antitagsw on',
      isOwner: false,
      isPremium: false,
      isGroup: true,
      isPrivate: false,
      cooldown: 3,
      energi: 0,
      isEnabled: true,
      isAdmin: true,
      isBotAdmin: true
  }
  
  async function handler(m, { sock, db }) {
      const args = m.args || []
      const action = args[0]?.toLowerCase()
      const groupId = m.chat
      const group = db.getGroup(groupId) || {}
  
      if (!action) {
          const status = group.antitagsw || 'off'
  
          await m.reply(
              `📢 *ᴀɴᴛɪᴛᴀɢsᴡ sᴇᴛᴛɪɴɢs*\n\n` +
              `> Status: *${status === 'on' ? '✅ Active' : '❌ Inactive'}*\n\n` +
              `> Feature ye delete kar raha paigham tag status\n` +
              `> (groupStatusMentionMessage)\n\n` +
              `\`\`\`━━━ ᴘɪʟɪʜᴀɴ ━━━\`\`\`\n` +
              `> \`${m.prefix}antitagsw on\` → On karein\n` +
              `> \`${m.prefix}antitagsw off\` → Off karein`
          )
          return
      }
  
      if (action === 'on') {
          db.setGroup(groupId, { ...group, antitagsw: 'on' })
          await m.reply(
              `✅ *ᴀɴᴛɪᴛᴀɢsᴡ ᴀᴋᴛɪꜰ*\n\n` +
              `> Anti tag status kamyab enabled!\n` +
              `> Paigham tag status hoga delete kiya gaya automatic.`
          )
          return
      }
  
      if (action === 'off') {
          db.setGroup(groupId, { ...group, antitagsw: 'off' })
          await m.reply(
              `❌ *ᴀɴᴛɪᴛᴀɢsᴡ ɴᴏɴᴀᴋᴛɪꜰ*\n\n` +
              `> Anti tag status kamyab disabled.`
          )
          return
      }
  
      await m.reply(
          `❌ *ᴘɪʟɪʜᴀɴ ᴛɪᴅᴀᴋ ᴠᴀʟɪᴅ*\n\n` +
          `> Istemal karein: on ya off`
      )
  }
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
