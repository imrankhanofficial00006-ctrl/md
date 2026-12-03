// cr: Abdul MD
// Official Movie HD Trailer Downloader (.trailer / .movietrailer)
'use strict'
const axios = require('axios')

module.exports = {
  name: 'trailer',
  command: ['trailer', 'movietrailer'],
  category: 'movies',
  emoji: '🎥',
  plain: true,
  desc: 'Kisi bhi Movie ka Official HD Trailer seedha WhatsApp video mein download karein',
  usage: '<movie_name>',
  run: async ({ sock, from, msg, text, prefix, reply }) => {
    const p = prefix || '.'
    const q = (text || '').trim()
    if (!q) return reply(`⚠️ Movie ka naam likhein.\n*Example:* \`${p}trailer Avatar\``)

    try {
      const r = await axios.get('https://itunes.apple.com/search', {
        params: { term: q, media: 'movie', limit: 3 },
        timeout: 12000
      })
      const m = (r.data?.results || []).find((x) => x.previewUrl)
      if (!m) {
        return reply(`❌ *${q}* ka direct trailer MP4 nahi mila.\n▶️ *YouTube Search:* https://www.youtube.com/results?search_query=${encodeURIComponent(q + ' official trailer')}`)
      }
      const vid = await axios.get(m.previewUrl, { responseType: 'arraybuffer', timeout: 35000 })
      const rawSend = sock.__rawSend || sock.sendMessage.bind(sock)
      const year = m.releaseDate ? String(m.releaseDate).slice(0, 4) : ''
      await rawSend(from, {
        video: Buffer.from(vid.data),
        caption: `🎥 *Official Trailer:* ${m.trackName} ${year ? `(${year})` : ''}\n🎭 *Genre:* ${m.primaryGenreName || 'Movie'}\n🎬 *Director:* ${m.artistName || 'N/A'}`
      }, { quoted: msg })
    } catch (e) {
      return reply('❌ Trailer download karne mein Error aa gaya: ' + (e.message || 'Dobara try karein.'))
    }
  }
}
