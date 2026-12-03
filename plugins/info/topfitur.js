// cr: Abdul MD
// info/topfitur — ek file: metadata + code feature (gabungan se engine1/plugins/info/topfitur.js)
const __hm = require("../../lib/adapter/e1.js")
const __meta = {
  "name": "topfitur",
  "command": [
    "topfitur",
    "topfeature",
    "fiturterpakai",
    "topf",
    "rankfitur"
  ],
  "category": "info",
  "desc": "dekhein ranking Feature jo sab se aksar used (global ya per Group)",
  "usage": ".topfitur [global/Group] [limit]",
  "owner": false,
  "group": false,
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
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/info").split('\\').join('/')
module.exports = __hm.plugin("info/topfitur", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/topfitur.js'
  const module = { exports: {} }; const exports = module.exports;
  const { getDatabase } = require("../../lib/ext/src/lib/database.js")
  const { pluginStore } = require("../../lib/ext/src/lib/plugins.js")
  
  const pluginConfig = {
      name: 'topfitur',
      alias: ['topfeature', 'fiturterpakai', 'topf', 'rankfitur'],
      category: 'info',
      description: 'dekhein ranking feature jo sab se aksar istemal hota hai (global ya per group)',
      usage: '.topfitur [global/group] [limit]',
      example: '.topfitur global 10',
      isOwner: false,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 10,
      energi: 0,
      isEnabled: true
  }
  
  function toSmallCaps(text) {
      const map = {
          'a':'ᴀ','b':'ʙ','c':'ᴄ','d':'ᴅ','e':'ᴇ','f':'ꜰ','g':'ɢ','h':'ʜ','i':'ɪ',
          'j':'ᴊ','k':'ᴋ','l':'ʟ','m':'ᴍ','n':'ɴ','o':'ᴏ','p':'ᴘ','q':'ǫ','r':'ʀ',
          's':'s','t':'ᴛ','u':'ᴜ','v':'ᴠ','w':'ᴡ','x':'x','y':'ʏ','z':'ᴢ'
      }
      return text.toLowerCase().split('').map(c => map[c] || c).join('')
  }
  
  function formatNumber(num) {
      if (num >= 1_000_000) return (num / 1_000_000).toFixed(1) + 'M'
      if (num >= 1_000) return (num / 1_000).toFixed(1) + 'K'
      return num.toString()
  }
  
  function getRankMedal(rank) {
      if (rank === 1) return '🥇'
      if (rank === 2) return '🥈'
      if (rank === 3) return '🥉'
      return `${rank}.`
  }
  
  function getUsageBar(count, max, bars = 8) {
      const filled = Math.round((count / max) * bars)
      return '▰'.repeat(filled) + '▱'.repeat(bars - filled)
  }
  
  /**
 * Lein set command name jo isOwner: true se pluginStore
 */
  function getOwnerCommandSet() {
      const ownerSet = new Set()
      for (const [cmdName, plugin] of pluginStore.commands.entries()) {
          if (plugin.config?.isOwner === true) {
              ownerSet.add(cmdName.toLowerCase())
          }
      }
      return ownerSet
  }
  
  /**
 * Read karein tamam stats Feature global se database.stats
 * key format: command_<cmdname> (added handler.js har eksekusi Success)
 * Filter: delete karein command isOwner, delete karein non-command keys
 */
  function getGlobalFeatureRanking(limit = 15) {
      const db = getDatabase()
      const stats = db.getStats()
      const ownerSet = getOwnerCommandSet()
  
      const entries = []
      for (const [key, count] of Object.entries(stats)) {
          if (!key.startsWith('command_')) continue
          const cmd = key.replace('command_', '').toLowerCase()
          if (ownerSet.has(cmd)) continue
          if (!count || count <= 0) continue
          entries.push({ cmd, count })
      }
  
      entries.sort((a, b) => b.count - a.count)
      return entries.slice(0, limit)
  }
  
  /**
 * Read karein stats Feature per Group se db.groups[groupJid].featureStats
   * format: groups[jid].featureStats = { cmdname: count }
   */
  function getGroupFeatureRanking(groupJid, limit = 15) {
      const db = getDatabase()
      const ownerSet = getOwnerCommandSet()
  
      const group = db.getGroup(groupJid)
      if (!group || !group.featureStats) return []
  
      const entries = []
      for (const [cmd, count] of Object.entries(group.featureStats)) {
          const cmdLower = cmd.toLowerCase()
          if (ownerSet.has(cmdLower)) continue
          if (!count || count <= 0) continue
          entries.push({ cmd: cmdLower, count })
      }
  
      entries.sort((a, b) => b.count - a.count)
      return entries.slice(0, limit)
  }
  
  async function handler(m, { sock }) {
      const args = m.body?.trim().split(/\s+/).slice(1) || []
  
      // Parse mode: global / group
      let mode = 'global'
      let limit = 15
  
      for (const arg of args) {
          if (['global', 'all', 'semua'].includes(arg.toLowerCase())) mode = 'global'
          if (['grup', 'group', 'here', 'sini'].includes(arg.toLowerCase())) mode = 'group'
          if (/^\d+$/.test(arg)) {
              limit = Math.min(25, Math.max(5, parseInt(arg)))
          }
      }
  
      // Agar mein private chat aur request karein mode group → fallback ke global
      if (mode === 'group' && !m.isGroup) {
          mode = 'global'
          await m.react('ℹ️')
      }
  
      await m.react('📊')
  
      if (mode === 'global') {
          // ── GLOBAL ──────────────────────────────────────────────
          const ranking = getGlobalFeatureRanking(limit)
  
          if (ranking.length === 0) {
              return m.reply(
                  `📊 *ᴛᴏᴘ ꜰɪᴛᴜʀ ɢʟᴏʙᴀʟ*\n\n` +
                  `> Abhi nahi maujood hai data Usage feature ye~\n` +
                  `> Shuru karein istemal karein feature bot taake appeared mein ranking! 🌟`
              )
          }
  
          const maxCount = ranking[0].count
          const totalUsage = ranking.reduce((s, e) => s + e.count, 0)
  
          let txt = `╔══════════════════════╗\n`
          txt += `   📊 *${toSmallCaps('TOP FEATURE GLOBAL')}*\n`
          txt += `╚══════════════════════╝\n\n`
  
          txt += `╭┈┈⬡「 🌐 *sᴛᴀᴛɪsᴛɪᴋ* 」\n`
          txt += `┃ 🔢 Total Pemakaian: *${formatNumber(totalUsage)}x*\n`
          txt += `┃ 📌 Top ${ranking.length} Feature Terpopuler\n`
          txt += `╰┈┈┈┈┈┈┈┈⬡\n\n`
  
          ranking.forEach((entry, i) => {
              const medal = getRankMedal(i + 1)
              const bar = getUsageBar(entry.count, maxCount)
              const pct = ((entry.count / totalUsage) * 100).toFixed(1)
              txt += `${medal} *.${entry.cmd}*\n`
              txt += `  ${bar} *${formatNumber(entry.count)}x* _(${pct}%)_\n`
          })
  
          txt += `\n*━━━━━━━━━━━━━━━━*\n`
          txt += `💡 *.topfitur group* — dekhein ranking Group mein ye`
  
          await m.reply(txt)
  
      } else {
          // ── PER Group ─────────────────────────────────────────────
          const ranking = getGroupFeatureRanking(m.chat, limit)
  
          let groupName = m.chat
          try {
              const meta = await sock.groupMetadata(m.chat)
              groupName = meta.subject || m.chat
          } catch {}
  
          if (ranking.length === 0) {
              return m.reply(
                  `📊 *ᴛᴏᴘ ꜰɪᴛᴜʀ ɢʀᴜᴘ*\n\n` +
                  `> Abhi nahi maujood hai data Usage feature Group mein ye~\n` +
                  `> Shuru karein istemal karein feature bot taake appeared mein ranking! 🌟`
              )
          }
  
          const maxCount = ranking[0].count
          const totalUsage = ranking.reduce((s, e) => s + e.count, 0)
  
          let txt = `╔══════════════════════╗\n`
          txt += `   📊 *${toSmallCaps('TOP FEATURE GROUP')}*\n`
          txt += `╚══════════════════════╝\n\n`
  
          txt += `╭┈┈⬡「 👥 *ɪɴꜰᴏ* 」\n`
          txt += `┃ 🏠 Group: *${groupName}*\n`
          txt += `┃ 🔢 Total Pemakaian: *${formatNumber(totalUsage)}x*\n`
          txt += `┃ 📌 Top ${ranking.length} Feature Terpopuler\n`
          txt += `╰┈┈┈┈┈┈┈┈⬡\n\n`
  
          ranking.forEach((entry, i) => {
              const medal = getRankMedal(i + 1)
              const bar = getUsageBar(entry.count, maxCount)
              const pct = ((entry.count / totalUsage) * 100).toFixed(1)
              txt += `${medal} *.${entry.cmd}*\n`
              txt += `  ${bar} *${formatNumber(entry.count)}x* _(${pct}%)_\n`
          })
  
          txt += `\n*━━━━━━━━━━━━━━━━*\n`
          txt += `💡 *.topfitur global* — dekhein ranking sab group`
  
          await m.reply(txt)
      }
  
      await m.react('✅')
  }
  
  module.exports = {
      config: pluginConfig,
      handler
  }
  return module.exports
})
