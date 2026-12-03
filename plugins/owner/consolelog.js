// cr: Abdul MD
// owner/consolelog — ek file: metadata + code feature (gabungan se engine1/plugins/owner/consolelog.js)
const __hm = require("../../lib/adapter/e1.js")
const __meta = {
  "name": "consolelog",
  "command": [
    "consolelog",
    "clog",
    "ceklog",
    "logconsole",
    "clearconsolelog",
    "statsclog"
  ],
  "category": "owner",
  "desc": "dekhein, filter, aur kelola console.log se file plugin",
  "usage": ".consolelog [recent|stats|clear|clearold <hari>|find <kata>]",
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
module.exports = __hm.plugin("owner/consolelog", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/consolelog.js'
  const module = { exports: {} }; const exports = module.exports;
  const path = require('path')
  const fs   = require('fs')
  const config = require("../../lib/ext/config.js")
  const { generateWAMessageFromContent, proto } = require("../../lib/baileys-compat.js")
  
  let logLib = null
  try {
      logLib = require("../../lib/ext/src/lib/consoleLog.js")
  } catch {
      logLib = null
  }
  
  const pluginConfig = {
      name: 'consolelog',
      alias: ['clog', 'ceklog', 'logconsole', 'clearconsolelog', 'statsclog'],
      category: 'owner',
      description: 'Dekhein, filter, aur kelola console.log se file plugin',
      usage: '.consolelog [recent|stats|clear|clearold <din>|find <kata>]',
      example: '.consolelog recent | .consolelog stats | .consolelog clear | .consolelog find fetch',
      isOwner: true,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 5,
      energi: 0,
      isEnabled: true
  }
  
  // ── Formatter waqt relatif ───────────────────────────────────────────────────
  function timeAgo(isoString) {
      const diff = Date.now() - new Date(isoString).getTime()
      const s = Math.floor(diff / 1000)
      if (s < 60)   return `${s}d phir`
      const m = Math.floor(s / 60)
      if (m < 60)   return `${m}m phir`
      const h = Math.floor(m / 60)
      if (h < 24)   return `${h}j phir`
      const d = Math.floor(h / 24)
      return `${d}hr phir`
  }
  
  // ── Format ek entry log ─────────────────────────────────────────────────────
  function formatEntry(l, idx) {
      const lines = [
          `╭┈┈⬡「 📝 *LOG #${idx}* 」`,
          `┃ 🕐 ${timeAgo(l.timestamp)}`,
          `┃ 📄 File: \`${l.file}\``,
          `┃ 💬 ${l.message.substring(0, 200)}`,
          `╰┈┈┈┈┈┈┈┈⬡`
      ]
      return lines.join('\n')
  }
  
  // ── Format Complete ke liye fill karein copy button ──────────────────────────────────────
  function formatEntryCopy(l) {
      const lines = [
          `CONSOLE LOG`,
          `Waqt: ${new Date(l.timestamp).toLocaleString('id-ID')}`,
          `File: ${l.file}`,
          `Paigham: ${l.message}`
      ]
      return lines.join('\n')
  }
  
  // ── Bhejein list log + Button select contains sab button copy karein ─────────────────
  async function sendWithCopyButtons(m, sock, entries, headerText, refreshCmd) {
      const prefix = m.prefix || '.'
  
      const buttons = [
          {
              name: 'quick_reply',
              buttonParamsJson: JSON.stringify({
                  display_text: '🔄 Refresh Console Log',
                  id: `${prefix}${refreshCmd}`
              })
          },
          ...entries.map((l, i) => ({
              name: 'cta_copy',
              buttonParamsJson: JSON.stringify({
                  display_text: `📋 Copy karein Log ${i + 1}`,
                  copy_code: formatEntryCopy(l)
              })
          }))
      ]
  
      const saluranId   = config.saluran?.id || config.info?.website
      const saluranName = config.saluran?.name || config.bot?.name || 'Abdul MD'
  
      const msg = generateWAMessageFromContent(
          m.chat,
          {
              viewOnceMessage: {
                  message: {
                      messageContextInfo: {
                          deviceListMetadata: {},
                          deviceListMetadataVersion: 2,
                      },
                      interactiveMessage: proto.Message.InteractiveMessage.fromObject({
                          body: proto.Message.InteractiveMessage.Body.fromObject({
                              text: headerText,
                          }),
                          footer: proto.Message.InteractiveMessage.Footer.fromObject({
                              text: `© ${config.bot?.name || 'Abdul MD'}`,
                          }),
                          nativeFlowMessage: proto.Message.InteractiveMessage.NativeFlowMessage.fromObject({
                              messageParamsJson: JSON.stringify({
                                  bottom_sheet: {
                                      in_thread_buttons_limit: 2,
                                      divider_indices: [1],
                                      list_title: 'Select karein log jo chahte hain copied~',
                                      button_title: '📋 Copy karein Log'
                                  }
                              }),
                              buttons: buttons
                          }),
                          contextInfo: {
                              mentionedJid: [m.sender],
                              forwardingScore: 9999,
                              isForwarded: true,
                              forwardedNewsletterMessageInfo: {
                                  newsletterJid: saluranId,
                                  newsletterName: saluranName,
                                  serverMessageId: 127,
                              },
                          },
                      }),
                  },
              },
          },
          { userJid: m.sender, quoted: m },
      )
  
      await sock.relayMessage(m.chat, msg.message, { messageId: msg.key.id })
  }
  
  async function handler(m, { sock }) {
      // ── Check karein library Available ──────────────────────────────────────────────────
      if (!logLib) {
          return m.reply(
              `❌ *Library consoleLog abhi nahi diinstall!*\n\n` +
              `> Taruh file \`src/lib/consoleLog.js\` pehle~\n` +
              `> Phir add karein mein sab se upar entry point (index.js), pehle plugin mein-load:\n\n` +
              `\`\`\`require('./src/lib/consoleLog')\`\`\``
          )
      }
  
      const sub  = (m.args?.[0] || 'recent').toLowerCase()
      const arg2 = m.args?.[1] || ''
  
      // ── .consolelog stats ─────────────────────────────────────────────────────
      if (sub === 'stats') {
          m.react('📊')
          const stats = logLib.getLogStats()
  
          if (!stats) {
              return m.reply(
                  `📭 *Log abhi bhi khali~*\n\n` +
                  `> Abhi nahi maujood hai console.log jo Recorded se plugin. 💖`
              )
          }
  
          let txt = `📊 *ꜱᴛᴀᴛɪꜱᴛɪᴋ ᴄᴏɴꜱᴏʟᴇ ʟᴏɢ*\n\n`
          txt += `╭┈┈⬡「 📋 *ᴏᴠᴇʀᴠɪᴇᴡ* 」\n`
          txt += `┃ 📦 Total: *${stats.total}* log\n`
          txt += `┃ 🕐 24 ghanta aakhri: *${stats.last24h}* log\n`
          txt += `┃ 📅 7 din aakhri: *${stats.last7d}* log\n`
          txt += `┃ 🕰️ Log Oldest: ${stats.oldest ? timeAgo(stats.oldest) : '-'}\n`
          txt += `┃ 🆕 Log Latest: ${stats.newest ? timeAgo(stats.newest) : '-'}\n`
          txt += `╰┈┈┈┈┈┈┈┈⬡\n\n`
  
          if (stats.topFile.length) {
              txt += `╭┈┈⬡「 📄 *ꜰɪʟᴇ ᴘᴀʟɪɴɢ sᴇʀɪɴɢ ʟᴏɢ* 」\n`
              for (const [file, count] of stats.topFile) {
                  txt += `┃ ${file} → *${count}x*\n`
              }
              txt += `╰┈┈┈┈┈┈┈┈⬡`
          }
  
          return m.reply(txt)
      }
  
      // ── .consolelog clear ─────────────────────────────────────────────────────
      if (sub === 'clear' || m.command === 'clearconsolelog') {
          m.react('🗑️')
          logLib.clearLogs()
          m.react('✅')
          return m.reply(
              `✅ *Console log kamyab delete kiya gaya!*\n\n` +
              `> Sab log ho chuka cleaned~ Fresh start! 💖✨`
          )
      }
  
      // ── .consolelog clearold <din> ───────────────────────────────────────────
      if (sub === 'clearold') {
          const days = parseInt(arg2) || 7
          m.react('🧹')
          const remaining = logLib.clearOlderThan(days)
          m.react('✅')
          return m.reply(
              `✅ *Log purana kamyab cleaned!*\n\n` +
              `╭┈┈⬡「 📋 *ᴅᴇᴛᴀɪʟ* 」\n` +
              `┃ 🗑️ Delete karein log > *${days} din*\n` +
              `┃ 📦 Remaining log: *${remaining}* entry\n` +
              `╰┈┈┈┈┈┈┈┈⬡`
          )
      }
  
      // ── .consolelog find <keyword> ────────────────────────────────────────────
      if (sub === 'find') {
          if (!arg2) return m.reply(`❌ Masukin keyword-nya ya~\n\n> Misaal: \`.consolelog find fetch\``)
  
          m.react('🔍')
          const keyword = arg2.toLowerCase()
          const all     = logLib.getAllLogs()
          const found   = all.filter(l =>
              l.message?.toLowerCase().includes(keyword) ||
              l.file?.toLowerCase().includes(keyword)
          ).slice(0, 5)
  
          if (!found.length) {
              return m.reply(
                  `🔍 *Nahi mila~*\n\n` +
                  `> Keyword "*${arg2}*" nahi maujood hai console mein log.`
              )
          }
  
          let txt = `🔍 *ʜᴀꜱɪʟ ᴘᴇɴᴄᴀʀɪᴀɴ: "${arg2}"*\n`
          txt += `> Mila ${found.length} log\n\n`
          txt += found.map((l, i) => formatEntry(l, i + 1)).join('\n\n')
  
          return sendWithCopyButtons(m, sock, found, txt, `consolelog find ${arg2}`)
      }
  
      // ── .consolelog recent (default) ──────────────────────────────────────────
      m.react('📋')
      const n      = parseInt(arg2) || 5
      const limit  = Math.min(n, 20)  // max 20 sekaligus
      const recent = logLib.getRecentLogs(limit)
  
      if (!recent.length) {
          return m.reply(
              `📭 *Log abhi bhi khali~*\n\n` +
              `> Abhi nahi maujood hai console.log jo Recorded se plugin. 💪✨`
          )
      }
  
      const stats = logLib.getLogStats()
      let txt = `📋 *${limit} ʟᴏɢ ᴛᴇʀʙᴀʀᴜ*\n`
      txt += `> Total: ${stats?.total || recent.length} log Saved\n\n`
      txt += recent.map((l, i) => formatEntry(l, i + 1)).join('\n\n')
      txt += `\n\n> Type karein \`.consolelog stats\` ke liye aadad-o-shumar Complete~`
  
      return sendWithCopyButtons(m, sock, recent, txt, `consolelog recent ${limit}`)
  }
  
  module.exports = {
      config: pluginConfig,
      handler
  }
  return module.exports
})
