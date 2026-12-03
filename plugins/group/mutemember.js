// cr: Abdul MD
// group/mutemember — ek file: metadata + code feature (gabungan se engine3/plugins/group/mutemember.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "mutemember",
  "command": [
    "mutemember",
    "mutmember",
    "silentmember",
    "bisukanmember"
  ],
  "category": "group",
  "desc": "Bisukan member khaas (Message hoga deleted bot)",
  "usage": ".mutemember <@tag/reply/nomor>",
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
module.exports = __hm.plugin("group/mutemember", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/mutemember.js'
  const __hmExports = {};
  const { getDatabase } = require("../../lib/ext/src/lib/haimiya-database.js");
  const { isLid, lidToJid, resolveAnyLidToJid } = require("../../lib/ext/src/lib/haimiya-lid.js");
  
  const pluginConfig = {
      name: 'mutemember',
      alias: ['mutmember', 'silentmember', 'bisukanmember'],
      category: 'group',
      description: 'Bisukan member khaas (paigham hoga delete kiya gaya bot)',
      usage: '.mutemember <@tag/reply/number>',
      example: '.mutemember @user',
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
      const targetJid = resolveTarget(m)
  
      if (!targetJid) {
          return m.reply(
              `🔇 *MUTE MEMBER*\n\n` +
              `> Bisukan member khaas Group mein ye\n` +
              `> Paigham member jo dimute hoga delete kiya gaya ki taraf se bot\n\n` +
              `\`Contoh:\`\n` +
              `> ${m.prefix}mutemember @user\n` +
              `> ${m.prefix}mutemember 6281234567890\n` +
              `> Paigham ko reply karein member + ${m.prefix}mutemember`
          )
      }
  
      const targetNumber = targetJid.replace(/@.+/g, '')
  
      if (m.isGroup) {
          const isTargetAdmin = m.groupMetadata?.participants?.some(p => {
              const pJid = (p.id || p.jid || '').replace(/@.+/g, '')
              return pJid === targetNumber && (p.admin === 'admin' || p.admin === 'superadmin')
          })
          if (isTargetAdmin) {
              return m.reply(`❌ *ɢᴀɢᴀʟ*\n\n> Nahi sakta hai mute admin group`)
          }
      }
  
      const db = getDatabase()
      const groupData = db.getGroup(m.chat) || {}
      const mutedMembers = groupData.mutedMembers || []
  
      const alreadyMuted = mutedMembers.some(jid => {
          const c = jid.replace(/@.+/g, '')
          return c === targetNumber || c.endsWith(targetNumber) || targetNumber.endsWith(c)
      })
  
      if (alreadyMuted) {
          return m.reply(`❌ *ɢᴀɢᴀʟ*\n\n> Member @${targetNumber} ho chuka dimute`, { mentions: [targetJid] })
      }
  
      mutedMembers.push(targetJid)
      db.setGroup(m.chat, { ...groupData, mutedMembers })
  
      m.react('🔇')
      await m.reply(
          `🔇 *MEMBER DIMUTE*\n\n` +
          `╭┈┈⬡「 📋 *ᴅᴇᴛᴀɪʟ* 」\n` +
          `┃ 👤 ᴍᴇᴍʙᴇʀ: @${targetNumber}\n` +
          `┃ 🔇 sᴛᴀᴛᴜs: \`Muted\`\n` +
          `┃ 📊 ᴛᴏᴛᴀʟ ᴍᴜᴛᴇ: \`${mutedMembers.length}\` ᴍᴇᴍʙᴇʀ\n` +
          `╰┈┈⬡\n\n` +
          `> Sab paigham se member ye hoga delete kiya gaya automatic\n` +
          `> Istemal karein \`${m.prefix}unmutemember\` ke liye unmute`,
          { mentions: [targetJid] }
      )
  }
  
  function isMutedMember(groupJid, senderJid, db) {
      const groupData = db.getGroup(groupJid) || {}
      const mutedMembers = groupData.mutedMembers || []
      if (mutedMembers.length === 0) return false
  
      const senderNumber = senderJid.replace(/@.+/g, '')
      return mutedMembers.some(jid => {
          const c = jid.replace(/@.+/g, '')
          return c === senderNumber || c.endsWith(senderNumber) || senderNumber.endsWith(c)
      })
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  Object.defineProperty(__hmExports, "isMutedMember", { enumerable: true, get: () => isMutedMember });
  return __hmExports
})
