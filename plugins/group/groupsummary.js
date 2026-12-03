// cr: Abdul MD
// group/groupsummary — ek file: metadata + code feature (gabungan se engine1/plugins/group/groupsummary.js)
const __hm = require("../../lib/adapter/e1.js")
const __meta = {
  "name": "groupsummary",
  "command": [
    "groupsummary",
    "gsummary",
    "rekapgrup",
    "aktivitasgrup"
  ],
  "category": "group",
  "desc": "Rekap Activity Group 24 ghante: user sab se Active, command terpopuler, total Message",
  "usage": ".groupsummary [jam]",
  "owner": false,
  "group": true,
  "private": false,
  "premium": false,
  "cooldown": 10,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/group").split('\\').join('/')
module.exports = __hm.plugin("group/groupsummary", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/groupsummary.js'
  const module = { exports: {} }; const exports = module.exports;
  const { getSummary } = require("../../lib/ext/src/lib/groupActivity.js")
  
  const pluginConfig = {
      name: 'groupsummary',
      alias: ['gsummary', 'rekapgrup', 'aktivitasgrup'],
      category: 'group',
      description: 'Rekap Activity group 24 ghanta: user sab se on, command terpopuler, total paigham',
      usage: '.groupsummary [ghanta]',
      example: '.groupsummary | .groupsummary 12',
      isOwner: false,
      isPremium: false,
      isGroup: true,
      isPrivate: false,
      cooldown: 10,
      energi: 0,
      isEnabled: true
  }
  
  const handler = async (m) => {
      let hours = parseInt(m.args?.[0]) || 24
      if (hours < 1) hours = 1
      if (hours > 168) hours = 168 // max 7 din
  
      const summary = getSummary(m.chat, hours)
  
      if (summary.totalMessages === 0 && summary.totalCommands === 0) {
          return m.reply(
              `📊 *ɢʀᴏᴜᴘ sᴜᴍᴍᴀʀʏ*\n\n` +
              `> Abhi nahi maujood hai Activity Recorded mein ${hours} ghanta aakhri~ 😅\n` +
              `> Baad mein dobara koshish karein baad maujood hai jo chat ya~ 🌸`
          )
      }
  
      const periodLabel = hours === 24 ? '24 jam' : `${hours} jam`
  
      let txt = `📊 *ɢʀᴏᴜᴘ sᴜᴍᴍᴀʀʏ* (${periodLabel} terakhir)\n\n`
  
      // Summary General
      txt += `╭┈┈⬡「 📈 *ʀɪɴɢᴋᴀsᴀɴ* 」\n`
      txt += `┃ 💬 Total paigham: *${summary.totalMessages}*\n`
      txt += `┃ ⚡ Total command: *${summary.totalCommands}*\n`
      txt += `┃ 👥 User on: *${summary.activeUsers.length}*\n`
      txt += `╰┈┈┈┈┈┈┈┈⬡\n\n`
  
      // Top user sab se on
      const topUsers = summary.activeUsers.slice(0, 5)
      txt += `╭┈┈⬡「 🏆 *ᴛᴏᴘ ᴜsᴇʀ ᴀᴋᴛɪꜰ* 」\n`
      topUsers.forEach((u, i) => {
          const rank = i + 1
          let icon = '🔹'
          if (rank === 1) icon = '👑'
          else if (rank === 2) icon = '🥈'
          else if (rank === 3) icon = '🥉'
  
          const total = u.messages + u.commands
          txt += `┃ ${icon} @${u.jid.split('@')[0]} — *${total}* Activity\n`
          txt += `┃    └─ 💬 ${u.messages} paigham, ⚡ ${u.commands} command\n`
      })
      txt += `╰┈┈┈┈┈┈┈┈⬡\n\n`
  
      // Command terpopuler
      if (summary.topCommands.length) {
          const topCmds = summary.topCommands.slice(0, 5)
          txt += `╭┈┈⬡「 🔥 *ᴄᴏᴍᴍᴀɴᴅ ᴛᴇʀᴘᴏᴘᴜʟᴇʀ* 」\n`
          topCmds.forEach((c, i) => {
              txt += `┃ ${i + 1}. \`${c.cmd}\` — ${c.count}x\n`
          })
          txt += `╰┈┈┈┈┈┈┈┈⬡\n\n`
      }
  
      txt += `> ✨ Lagatar on ya~ Ai khush dekhein group busy! 💖`
  
      return m.reply(txt, { mentions: topUsers.map(u => u.jid) })
  }
  
  module.exports = {
      config: pluginConfig,
      handler,
  }
  return module.exports
})
