// cr: Abdul MD
// owner/pluginlog — ek file: metadata + code feature (gabungan se engine1/plugins/owner/pluginlog.js)
const __hm = require("../../lib/adapter/e1.js")
const __meta = {
  "name": "pluginlog",
  "command": ["pluginlog", "plog", "logerr", "errplugin", "pluginerr", "cekerrplugin"],
  "category": "owner",
  "desc": "Filter error log per Name plugin/command, dekhein stacktrace Complete, aur analisis pattern error",
  "usage": ".pluginlog <nama> | .pluginlog <nama> full | .pluginlog <nama> clear",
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
module.exports = __hm.plugin("owner/pluginlog", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/pluginlog.js'
  const module = { exports: {} }; const exports = module.exports;
  const path = require('path')
  const fs   = require('fs')
  
  // ── Load errorLog library ────────────────────────────────────────────────────
  let errLib = null
  try { errLib = require("../../lib/ext/src/lib/errorLog.js") } catch { errLib = null }
  
  const pluginConfig = {
      name: 'pluginlog',
      alias: ['plog', 'logerr', 'errplugin', 'pluginerr', 'cekerrplugin'],
      category: 'owner',
      description: 'Filter error log per naam plugin/command, dekhein stacktrace Complete, aur analisis pattern error',
      usage: '.pluginlog <naam> | .pluginlog <naam> full | .pluginlog <naam> clear',
      example: '.pluginlog smeme | .pluginlog tiktokdl full | .pluginlog autoai clear',
      isOwner: true,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 5,
      energi: 0,
      isEnabled: true
  }
  
  // ─── Helpers ──────────────────────────────────────────────────────────────────
  
  function timeAgo(isoString) {
      const diff = Date.now() - new Date(isoString).getTime()
      const s = Math.floor(diff / 1000)
      if (s < 60)  return `${s}d phir`
      const m = Math.floor(s / 60)
      if (m < 60)  return `${m}m phir`
      const h = Math.floor(m / 60)
      if (h < 24)  return `${h}j phir`
      const d = Math.floor(h / 24)
      return `${d}hr phir`
  }
  
  /**
 * Match entry ke keyword.
 * Check karein mein: command, plugin, stack (Name file), message.
 * Example: keyword "smeme" cocok ke sath command="smeme" YA stack jo maujood hai "smeme.js"
 */
  function matchEntry(entry, keyword) {
      const kw = keyword.toLowerCase()
  
      // Match seedha mein command name
      if (entry.command?.toLowerCase() === kw) return true
  
      // Match partial mein command (Example "tiktok" cocok "tiktokdl", "tiktokdl2")
      if (entry.command?.toLowerCase().includes(kw)) return true
  
      // Match di plugin field (agar maujood hai)
      if (entry.plugin?.toLowerCase().includes(kw)) return true
  
      // Match di stacktrace — naam file plugin
      if (entry.stack?.toLowerCase().includes(`${kw}.js`)) return true
      if (entry.stack?.toLowerCase().includes(`plugins/${kw}`)) return true
  
      // Match di paigham error
      if (entry.message?.toLowerCase().includes(kw)) return true
  
      return false
  }
  
  function formatEntryShort(e, idx) {
      const lines = [
          `╭┈┈⬡「 ❌ *ERROR #${idx}* — ${timeAgo(e.timestamp)} 」`,
      ]
      if (e.command) lines.push(`┃ ⚡ Command  : \`.${e.command}\``)
      if (e.sender)  lines.push(`┃ 👤 Sender   : ${e.sender.split('@')[0]}`)
      lines.push(    `┃ 💔 Error    : ${(e.message || '-').substring(0, 100)}`)
  
      // Ek Row stack sab se relevan (Row jo maujood hai "plugins/")
      if (e.stack) {
          const relevantLine = e.stack.split('\n')
              .find(l => l.includes('plugins/') || l.includes('at handler'))
              ?.trim()
          if (relevantLine) lines.push(`┃ 📍 Stack    : ${relevantLine.substring(0, 90)}`)
      }
  
      lines.push(`╰┈┈⬡`)
      return lines.join('\n')
  }
  
  function formatEntryFull(e, idx) {
      const lines = [
          `╭┈┈⬡「 ❌ *ERROR #${idx}* 」`,
          `┃ 🕐 Waqt    : ${e.timestamp} (${timeAgo(e.timestamp)})`,
      ]
      if (e.command) lines.push(`┃ ⚡ Command  : \`.${e.command}\``)
      if (e.plugin)  lines.push(`┃ 🔌 Plugin   : ${e.plugin}`)
      if (e.sender)  lines.push(`┃ 👤 Sender   : ${e.sender.split('@')[0]}`)
      if (e.chat)    lines.push(`┃ 💬 Chat     : ${e.chat.split('@')[0]}`)
      if (e.args?.length) lines.push(`┃ 📝 Args     : ${JSON.stringify(e.args).substring(0, 60)}`)
      lines.push(    `┃ 💔 Error    : ${e.message || '-'}`)
      lines.push(    `╰┈┈⬡`)
  
      if (e.stack) {
          lines.push(`\`\`\`\n${e.stack.substring(0, 600)}\`\`\``)
      }
  
      return lines.join('\n')
  }
  
  // ─── Analisis pattern error ke liye ek plugin ───────────────────────────────────
  
  function analyzeErrors(entries) {
      if (!entries.length) return null
  
      // Frequency paigham error
      const msgCount = {}
      for (const e of entries) {
          const key = (e.message || 'unknown').substring(0, 80)
          msgCount[key] = (msgCount[key] || 0) + 1
      }
      const topMsgs = Object.entries(msgCount)
          .sort((a, b) => b[1] - a[1])
          .slice(0, 3)
  
      // Frequency sender jo trigger error
      const senderCount = {}
      for (const e of entries) {
          if (e.sender) {
              const s = e.sender.split('@')[0]
              senderCount[s] = (senderCount[s] || 0) + 1
          }
      }
      const topSenders = Object.entries(senderCount)
          .sort((a, b) => b[1] - a[1])
          .slice(0, 3)
  
      // Error mein 24 ghanta aakhri
      const last24h = entries.filter(e => Date.now() - new Date(e.timestamp).getTime() < 86400000).length
  
      // Deteksi pattern repeating — agar paigham error top 1 appeared > 50% → possibility bug sistematis
      const dominantPct = entries.length > 0 ? ((topMsgs[0]?.[1] || 0) / entries.length) * 100 : 0
  
      return { topMsgs, topSenders, last24h, dominantPct }
  }
  
  // ─── Handler ──────────────────────────────────────────────────────────────────
  
  async function handler(m, { sock }) {
      // Check karein library
      if (!errLib) {
          return m.reply(
              `❌ *Library errorLog nahi mila!*\n\n` +
              `> Make sure karein file \`src/lib/errorLog.js\` maujood hai.\n` +
              `> Aur \`logError\` ho chuka di-import di \`src/handler.js\`.`
          )
      }
  
      const args    = m.args || []
      const keyword = args[0]?.toLowerCase().replace(/^\./, '')
      const sub     = args[1]?.toLowerCase() || ''
  
      // ── Nahi maujood hai keyword → dikhayein summary sab command jo kabhi error ──
      if (!keyword) {
          m.react('📋')
          const all = errLib.getAllErrors()
  
          if (!all.length) {
              return m.reply(
                  `📭 *Log khali~*\n\n` +
                  `> Abhi nahi maujood hai error jo Recorded. Bot healthy! 💪`
              )
          }
  
          // Kelompokkan per command
          const byCmd = {}
          for (const e of all) {
              const key = e.command || e.plugin || '(unknown)'
              if (!byCmd[key]) byCmd[key] = { count: 0, last: e.timestamp }
              byCmd[key].count++
              // timestamp ho chuka sort Latest upar, toh first = Latest
          }
  
          const sorted = Object.entries(byCmd).sort((a, b) => b[1].count - a[1].count)
  
          let txt = `📋 *ᴘʟᴜɢɪɴ ʟᴏɢ — ꜱᴇᴍᴜᴀ ᴄᴏᴍᴍᴀɴᴅ ᴇʀʀᴏʀ*\n`
          txt += `> Total: *${all.length}* error se *${sorted.length}* command\n\n`
          txt += `╭┈┈⬡「 🔥 *ᴇʀʀᴏʀ ᴛᴇʀʙᴀɴʏᴀᴋ* 」\n`
  
          for (const [cmd, info] of sorted.slice(0, 15)) {
              txt += `┃ \`.${cmd}\` — *${info.count}x* (${timeAgo(info.last)})\n`
          }
          if (sorted.length > 15) txt += `┃ ...aur ${sorted.length - 15} command baqi\n`
  
          txt += `╰┈┈⬡\n\n`
          txt += `_Filter per plugin: \`.pluginlog <naam>\`_\n`
          txt += `_Stacktrace Complete: \`.pluginlog <naam> full\`_`
  
          return m.reply(txt)
      }
  
      // ── Maujood hai keyword → filter errors ke liye plugin wo ────────────────────────────
      m.react('🔍')
      const all     = errLib.getAllErrors()
      const matched = all.filter(e => matchEntry(e, keyword))
  
      if (!matched.length) {
          return m.reply(
              `📭 *Nahi maujood hai error ke liye "${keyword}"*\n\n` +
              `> Plugin ye abhi nahi kabhi Recorded error~ 🎉\n` +
              `> Ya koshish karein keyword doosra (naam command, alias, ya keyword mein stacktrace).`
          )
      }
  
      // ── Sub: clear — delete karein error ke liye plugin ye ────────────────────────────
      if (sub === 'clear' || sub === 'hapus' || sub === 'reset') {
          const remaining = all.filter(e => !matchEntry(e, keyword))
  
          // Likhein repeat log baghair entry jo matched
          // errLib nahi ke paas hai clearByFilter, toh Access file seedha
          const LOG_FILE = path.join(process.cwd(), 'logs', 'error.log')
          try {
              fs.writeFileSync(LOG_FILE, JSON.stringify(remaining, null, 2), 'utf-8')
          } catch (e) {
              return m.reply(`❌ *Gomen ne~* Nakaam delete karein log: ${e.message} 🥺`)
          }
  
          m.react('✅')
          return m.reply(
              `✅ *Error log "${keyword}" delete kiya gaya!*\n\n` +
              `╭┈┈⬡「 📋 *ᴅᴇᴛᴀɪʟ* 」\n` +
              `┃ 🗑️ Delete kiya gaya  : *${matched.length}* entry\n` +
              `┃ 📦 Remaining log : *${remaining.length}* entry\n` +
              `╰┈┈⬡`
          )
      }
  
      // ── Sub: full — dikhayein ke sath stacktrace Complete ──────────────────────
      if (sub === 'full' || sub === 'stack' || sub === 'detail') {
          const limit   = Math.min(matched.length, 5)
          const entries = matched.slice(0, limit)
          const analysis = analyzeErrors(matched)
  
          let txt = `🔍 *ᴘʟᴜɢɪɴ ʟᴏɢ (ꜰᴜʟʟ): ${keyword}*\n`
          txt += `> ${matched.length} error — show kar raha hai ${limit} terbaru\n\n`
  
          if (analysis) {
              txt += `╭┈┈⬡「 📊 *ᴀɴᴀʟɪꜱɪꜱ* 」\n`
              txt += `┃ 24 ghanta aakhri : *${analysis.last24h}x*\n`
              if (analysis.dominantPct > 50) {
                  txt += `┃ ⚠️ Bug sistematis: *${analysis.dominantPct.toFixed(0)}%* error sama\n`
              }
              if (analysis.topSenders.length) {
                  txt += `┃ Aksar se : ${analysis.topSenders.map(([s,c]) => `${s}(${c}x)`).join(', ')}\n`
              }
              txt += `╰┈┈⬡\n\n`
          }
  
          txt += entries.map((e, i) => formatEntryFull(e, i + 1)).join('\n\n')
  
          if (matched.length > limit) {
              txt += `\n\n> _(${matched.length - limit} error baqi nahi show kiya gaya)_`
          }
  
          return m.reply(txt)
      }
  
      // ── Default: dikhayein summary + analisis ───────────────────────────────
      const limit    = Math.min(matched.length, 8)
      const entries  = matched.slice(0, limit)
      const analysis = analyzeErrors(matched)
  
      let txt = `🔍 *ᴘʟᴜɢɪɴ ʟᴏɢ: ${keyword}*\n`
      txt += `> *${matched.length}* error mila\n\n`
  
      // Analisis
      if (analysis) {
          txt += `╭┈┈⬡「 📊 *ᴀɴᴀʟɪꜱɪꜱ* 」\n`
          txt += `┃ 24j aakhri : *${analysis.last24h}x*\n`
  
          if (analysis.topMsgs.length) {
              txt += `┃ Error Most:\n`
              for (const [msg, count] of analysis.topMsgs) {
                  txt += `┃   [${count}x] ${msg.substring(0, 60)}\n`
              }
          }
  
          if (analysis.dominantPct > 60) {
              txt += `┃ ⚠️ *${analysis.dominantPct.toFixed(0)}%* error identik — possibility bug konsisten\n`
          }
  
          if (analysis.topSenders.length) {
              txt += `┃ Trigger Most se:\n`
              for (const [s, c] of analysis.topSenders) {
                  txt += `┃   ${s} (${c}x)\n`
              }
          }
          txt += `╰┈┈⬡\n\n`
      }
  
      // List error
      txt += entries.map((e, i) => formatEntryShort(e, i + 1)).join('\n\n')
  
      if (matched.length > limit) {
          txt += `\n\n> _(${matched.length - limit} error baqi — istemal karein \`.pluginlog ${keyword} full\` ke liye detail)_`
      }
  
      txt += `\n\n_Subcommand:_\n`
      txt += `> \`.pluginlog ${keyword} full\` — stacktrace Complete\n`
      txt += `> \`.pluginlog ${keyword} clear\` — delete karein log ye`
  
      return m.reply(txt)
  }
  
  module.exports = { config: pluginConfig, handler }
  return module.exports
})
