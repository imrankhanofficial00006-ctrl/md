// cr: Abdul MD
// .yts / .ytsearch — Fast Reliable YouTube Search
'use strict'
const yt = require('../../lib/youtube')

module.exports = {
  name: 'yts',
  command: ['yts', 'ytsearch', 'youtubesearch'],
  category: 'downloader',
  emoji: '🔎',
  desc: 'YouTube par koi bhi video search karein',
  usage: '<search keyword>',
  run: async ({ sock, msg, from, text, prefix, react, reply }) => {
    const p = prefix || '.'
    const q = String(text || '').trim()
    if (!q) return reply(`🔎 Search keyword likhein.\nMisaal: *${p}yts pasoori song*`)

    react?.('⏳')
    let results
    try {
      results = await yt.search(q, 10)
    } catch (err) {
      react?.('❌')
      return reply(`❌ YouTube search fail: ${err.message}`)
    }

    const lines = [
      `╭───「 🔎 *YOUTUBE SEARCH* 」───╮`,
      `│ Query: *${yt.cut(q, 50)}*`,
      `│ Results: *${results.length} videos*`,
      `╰───────────────────────────────╯`,
      ''
    ]
    results.forEach((r, i) => {
      lines.push(`*${i + 1}. ${r.title}*`)
      lines.push(`   👤 ${r.channel || 'YouTube'} • ⏱️ ${r.duration || '-'} • 👀 ${r.views || '-'}`)
      lines.push(`   🔗 ${r.url}`)
      lines.push('')
    })
    lines.push(`💡 *Download ke liye:*`)
    lines.push(`• Audio: *${p}ytmp3 <link>* ya *${p}play <title>*`)
    lines.push(`• Video: *${p}ytmp4 <link>*`)

    const caption = lines.join('\n')
    try {
      if (results[0]?.thumb) {
        await sock.sendMessage(from, { image: { url: results[0].thumb }, caption }, { quoted: msg })
      } else {
        await reply(caption)
      }
    } catch {
      await reply(caption)
    }
    react?.('✅')
  }
}
