// cr: Abdul MD
// group/unmutemember — ek file: metadata + code feature (gabungan se engine3/plugins/group/unmutemember.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "unmutemember",
  "command": [
    "unmutemember",
    "unmutmember",
    "unsilentmember",
    "unbisukanmember",
    "listmutemember"
  ],
  "category": "group",
  "desc": "Open kar raha hai mute member khaas",
  "usage": ".unmutemember <@tag/reply/nomor>",
  "owner": false,
  "group": true,
  "private": false,
  "premium": false,
  "admin": true,
  "botAdmin": true,
  "cooldown": 5,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/group").split('\\').join('/')
module.exports = __hm.plugin("group/unmutemember", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/unmutemember.js'
  const __hmExports = {};
  const { getDatabase } = require("../../lib/ext/src/lib/haimiya-database.js");
  const { isLid, lidToJid } = require("../../lib/ext/src/lib/haimiya-lid.js");
  
  const pluginConfig = {
      name: 'unmutemember',
      alias: ['unmutmember', 'unsilentmember', 'unbisukanmember', 'listmutemember', 'listmute'],
      category: 'group',
      description: 'Open kar raha hai mute member khaas',
      usage: '.unmutemember <@tag/reply/number>',
      example: '.unmutemember @user',
      isOwner: false,
      isPremium: false,
      isGroup: true,
      isPrivate: false,
      isAdmin: true,
      isBotAdmin: true,
      cooldown: 5,
      energi: 0,
      isEnabled: true
  }
  
  function resolveTarget(m) {
      let raw = ''
  
      if (m.quoted) {
          raw = m.quoted.sender || ''
      } else if (m.mentionedJid?.length) {
          raw = m.mentionedJid[0] || ''
      } else if (m.args[0]) {
          raw = m.args[0]
      }
  
      if (!raw) return ''
  
      if (isLid(raw)) raw = lidToJid(raw)
      if (!raw.includes('@')) raw = raw.replace(/[^0-9]/g, '') + '@s.whatsapp.net'
  
      return raw
  }
  
  async function handler(m, { sock }) {
      const db = getDatabase()
      const groupData = db.getGroup(m.chat) || {}
      const mutedMembers = groupData.mutedMembers || []
  
      if (m.command === 'listmutemember' || m.command === 'listmute') {
          if (mutedMembers.length === 0) {
              return m.reply(`🔇 *LIST MUTED Members*\n\n> Nahi maujood hai member jo dimute Group mein ye`)
          }
  
          let txt = `🔇 *LIST MUTED Members*\n\n╭┈┈⬡「 📋 *ᴅᴀꜰᴛᴀʀ* 」\n`
          mutedMembers.forEach((jid, i) => {
              const num = jid.replace(/@.+/g, '')
              txt += `┃ ${i + 1}. @${num}\n`
          })
          txt += `╰┈┈⬡\n\n> Total: \`${mutedMembers.length}\` member dimute`
  
          return m.reply(txt, { mentions: mutedMembers })
      }
  
      const targetJid = resolveTarget(m)
  
      if (!targetJid) {
          return m.reply(
              `🔊 *UNMUTE MEMBER*\n\n` +
              `> Open kar raha hai mute member khaas\n\n` +
              `\`Contoh:\`\n` +
              `> ${m.prefix}unmutemember @user\n` +
              `> ${m.prefix}unmutemember 6281234567890\n` +
              `> Paigham ko reply karein member + ${m.prefix}unmutemember`
          )
      }
  
      const targetNumber = targetJid.replace(/@.+/g, '')
  
      const index = mutedMembers.findIndex(jid => {
          const c = jid.replace(/@.+/g, '')
          return c === targetNumber || c.endsWith(targetNumber) || targetNumber.endsWith(c)
      })
  
      if (index === -1) {
          return m.reply(`❌ *ɢᴀɢᴀʟ*\n\n> Member @${targetNumber} nahi ho raha dimute`, { mentions: [targetJid] })
      }
  
      mutedMembers.splice(index, 1)
      db.setGroup(m.chat, { ...groupData, mutedMembers })
  
      m.react('🔊')
      await m.reply(
          `🔊 *MEMBER DIUNMUTE*\n\n` +
          `╭┈┈⬡「 📋 *ᴅᴇᴛᴀɪʟ* 」\n` +
          `┃ 👤 ᴍᴇᴍʙᴇʀ: @${targetNumber}\n` +
          `┃ 🔊 sᴛᴀᴛᴜs: \`Unmuted\`\n` +
          `┃ 📊 sɪsᴀ ᴍᴜᴛᴇ: \`${mutedMembers.length}\` ᴍᴇᴍʙᴇʀ\n` +
          `╰┈┈⬡`,
          { mentions: [targetJid] }
      )
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
