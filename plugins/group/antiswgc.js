// cr: Abdul MD
// group/antiswgc — ek file: metadata + code feature (gabungan se engine3/plugins/group/antiswgc.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "antiswgc",
  "command": [
    "antiswgc",
    "antiswgroup",
    "antiswmentiongc",
    "antiswtaggc"
  ],
  "category": "group",
  "desc": "Deteksi Type SW group mention ya status mention jo enter karein Group mein",
  "usage": ".antiswgc <on/off>",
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
module.exports = __hm.plugin("group/antiswgc", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/antiswgc.js'
  const __hmExports = {};
  const { getDatabase } = require("../../lib/ext/src/lib/haimiya-database.js");
  
  const pluginConfig = {
      name: 'antiswgc',
      alias: ['antiswgroup', 'antiswmentiongc', 'antiswtaggc'],
      category: 'group',
      description: 'Deteksi Type SW group mention ya status mention jo dakhil hon Group mein',
      usage: '.antiswgc <on/off>',
      example: '.antiswgc on',
      isOwner: false,
      isPremium: false,
      isGroup: true,
      isPrivate: false,
      isAdmin: true,
      isBotAdmin: true,
      cooldown: 3,
      energi: 0,
      isEnabled: true
  }
  
  async function handler(m, { db }) {
      const action = (m.args || [])[0]?.toLowerCase()
      const group = db.getGroup(m.chat) || {}
  
      if (!action) {
          const status = group.antiswgc || 'off'
          await m.reply(
              `📡 *ᴀɴᴛɪsᴡɢᴄ*\n\n` +
              `> Status: *${status === 'on' ? '✅ Active' : '❌ Inactive'}*\n\n` +
              `> Feature ye mendeteksi Type SW group mention jaise:\n` +
              `> • groupStatusMentionMessage\n` +
              `> • groupMentionedMessage\n` +
              `> • statusMentionMessage\n` +
              `> • contextInfo.groupMentions\n\n` +
              `> \`${m.prefix}antiswgc on\`\n` +
              `> \`${m.prefix}antiswgc off\``
          )
          return
      }
  
      if (action === 'on') {
          db.setGroup(m.chat, { ...group, antiswgc: 'on' })
          await m.reply('✅ *AntiSWGC Active*\n\n> Type SW group mention hoga deleted automatic.')
          return
      }
  
      if (action === 'off') {
          db.setGroup(m.chat, { ...group, antiswgc: 'off' })
          await m.reply('❌ *AntiSWGC off*')
          return
      }
  
      await m.reply('❌ Istemal karein: on ya off')
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
