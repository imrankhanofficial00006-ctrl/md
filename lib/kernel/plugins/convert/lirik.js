// cr: Abdul MD
import axios from 'axios'
import { wrapClassic, oneCommand } from '../../lib/engine/plugins.js'

const MAX_LYRICS = 3500 // taake load karein mein ek paigham (Telegram Max 4096)

async function lyrics(title) {
    if (!title) throw new Error('Unwan gana required!')
    const { data } = await axios.get(`https://lrclib.net/api/search?q=${encodeURIComponent(title)}`, {
        headers: {
            referer: `https://lrclib.net/search/${encodeURIComponent(title)}`,
            'user-agent': 'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/137.0.0.0 Mobile Safari/537.36'
        },
        timeout: 30000
    })
    return data
}

let handler = async (m, { text, usedPrefix }) => {
    const q = (text || '').trim()
    if (!q) return m.reply(`Daalein unwan gana!\n\nMisaal: ${usedPrefix || '.'}lyrics Flower Sorry`)

    try {
        const res = await lyrics(q)
        if (!Array.isArray(res) || !res.length) return m.reply('❌ Lyrics nahi mila!')

        // utamakan nateeja jo ke paas hai Lyrics
        const song = res.find(s => s.plainLyrics) || res[0]

        let lirik = song.plainLyrics || 'Maujood nahi hai Lyrics Available.'
        if (lirik.length > MAX_LYRICS) lirik = lirik.slice(0, MAX_LYRICS).trimEnd() + '\n\n...(Lyrics cut)'

        return m.reply(
            `🎵 *Lyrics Finder*\n\n` +
            `*Unwan:* ${song.trackName || '-'}\n` +
            `*Artis:* ${song.artistName || '-'}\n` +
            `*Album:* ${song.albumName || '-'}\n\n` +
            `📑 *Lyrics:*\n${lirik}`
        )
    } catch (e) {
        return m.reply(`❌ Error: ${e.message}`)
    }
}

handler.help = ['lyrics <judul>']
handler.tags = ['search']
handler.command = ['lyrics', 'lirik']
handler.limit = true

const __plugin = wrapClassic(handler)
__plugin.tags = ['search']

// ek command = naam file; `Lyrics` Fixed sakta hai istemal hota hai ke taur par alias
export default oneCommand(__plugin, 'lyrics', { subs: true })
