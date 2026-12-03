// cr: Abdul MD
import { wrapClassic, mergePlugins } from '../../lib/engine/plugins.js'
import fetch from 'node-fetch'
import { oneCommand } from '../../lib/engine/plugins.js'

// ── soundcloud ──
const _soundcloud = (() => {

let handler = async (m, { conn, text }) => {
  if (!text) throw 'Meherbani kar ke Title likhein Song ya link SoundCloud!'

  await m.react('🕒')

  try {
    let res = await fetch(
      'https://kaizenapi.my.id/api/downloader/soundcloud?limit=1&query=' +
        encodeURIComponent(text)
    )

    let json = await res.json()

    if (!json.status || json.result.length === 0)
      throw 'Song nahi mila.'

    let data = json.result[0]

    let caption = `SOUNDCLOUD DOWNLOADER

Unwan: ${data.title}
Artis: ${data.artist}
Plays: ${data.plays}
Durasi: ${data.duration_seconds}s
URL: ${data.url}`

    await conn.sendMessage(
      m.chat,
      {
        image: { url: data.artwork },
        caption
      },
      { quoted: m }
    )

    await conn.sendMessage(
      m.chat,
      {
        audio: { url: data.stream_url },
        mimetype: 'audio/mpeg',
        fileName: `${data.title}.mp3`
      },
      { quoted: m }
    )
  } catch (e) {
    throw 'Yahh error.'
  }
}

handler.help = ['soundcloudplay']
handler.tags = ['download']
handler.command = ['soundcloud']
handler.limit = true

const __plugin = wrapClassic(handler)

  return __plugin
})()

const __plugin = mergePlugins(
    'download',
    _soundcloud
)

// ek command = naam file; command purana toh sub-command
export default oneCommand(__plugin, 'music')
