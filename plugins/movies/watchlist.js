// cr: Abdul MD
// Personal Movie Watchlist Manager (.watchlist)
'use strict'
const st = require('../../lib/jstore.js').open('movie_watchlist', { users: {} })
const { userOf } = require('../../lib/utils.js')

module.exports = {
  name: 'watchlist',
  command: ['watchlist', 'mywatchlist'],
  category: 'movies',
  emoji: '🍿',
  plain: true,
  desc: 'Apni personal Movie Watchlist banayein aur manage karein',
  usage: '<add/del/clear> [movie_name]',
  run: async ({ sender, args, prefix, reply }) => {
    const p = prefix || '.'
    const uid = userOf(sender)
    const list = (st.data.users[uid] ||= [])
    const sub = (args[0] || '').toLowerCase()
    const val = args.slice(1).join(' ').trim()

    if (sub === 'add') {
      if (!val) return reply(`⚠️ Movie ka naam likhein.\n*Example:* \`${p}watchlist add Inception\``)
      if (list.length >= 30) return reply('⚠️ Watchlist mein maximum 30 movies save ho sakti hain.')
      list.push(val)
      st.save()
      return reply(`✅ *${val}* aap ki Watchlist mein add ho gayi! (Total: ${list.length})`)
    }
    if (sub === 'del' || sub === 'remove') {
      const idx = parseInt(val, 10) - 1
      if (isNaN(idx) || idx < 0 || idx >= list.length) {
        return reply(`⚠️ Sahi number dein (1-${list.length || 1}).\n*Example:* \`${p}watchlist del 1\``)
      }
      const removed = list.splice(idx, 1)[0]
      st.save()
      return reply(`🗑️ *${removed}* Watchlist se hata di gayi.`)
    }
    if (sub === 'clear') {
      st.data.users[uid] = []
      st.save()
      return reply('🧹 Aap ki poori Watchlist clear ho gayi!')
    }

    if (!list.length) {
      return reply([
        '╭───「 🍿 *YOUR MOVIE WATCHLIST* 」───╮',
        '│ Abhi aap ki Watchlist khali hai.',
        `│ • Add: \`${p}watchlist add Interstellar\``,
        `│ • Delete: \`${p}watchlist del 1\``,
        `│ • Clear: \`${p}watchlist clear\``,
        '╰────────────────────────────────────╯'
      ].join('\n'))
    }
    const rows = list.map((m, i) => `│ ${i + 1}. 🎬 ${m}`).join('\n')
    return reply([
      `╭───「 🍿 *YOUR WATCHLIST (${list.length})* 」───╮`,
      rows,
      '├────────────────────────────────────┤',
      `│ Add: \`${p}watchlist add <name>\` | Del: \`${p}watchlist del <#>\``,
      '╰────────────────────────────────────╯'
    ].join('\n'))
  }
}
