// cr: Abdul MD
// Song Lyrics Finder (.lyrics / .lirik) — Free Keyless lrclib.net + lyrics.ovh
'use strict'
const axios = require('axios')

module.exports = {
  name: 'lirik',
  command: ['lyrics', 'lirik'],
  category: 'tools',
  emoji: '🎵',
  plain: true,
  desc: 'Kisi bhi gane ke full Lyrics search karein',
  usage: '<song_name>',
  run: async ({ text, prefix, reply }) => {
    const p = prefix || '.'
    const q = (text || '').trim()
    if (!q) return reply(`⚠️ Gane ka naam likhein.\n*Example:* \`${p}lyrics Pasoori\``)
    try {
      const r = await axios.get('https://lrclib.net/api/search', {
        params: { q }, headers: { 'User-Agent': 'AbdulMD-Bot/1.0' }, timeout: 15000
      })
      const hit = (Array.isArray(r.data) ? r.data : []).find((x) => x.plainLyrics)
      if (hit) {
        return reply([
          `╭───「 🎵 *LYRICS — ${hit.trackName}* 」───╮`,
          `│ 🎤 *Artist:* ${hit.artistName || 'Unknown'}`,
          '├──────────────────────────────────────┤',
          '',
          String(hit.plainLyrics).slice(0, 3500),
          '',
          '╰──────────────────────────────────────╯'
        ].join('\n'))
      }
      return reply(`❌ *${q}* ke lyrics nahi mile. Artist naam ke sath try karein.`)
    } catch {
      return reply('❌ Lyrics server abhi busy hai, dobara try karein.')
    }
  }
}
