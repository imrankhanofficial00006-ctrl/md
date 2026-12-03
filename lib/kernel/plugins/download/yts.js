// cr: Abdul MD
// ───────── yts ─────────
// Dipecah se plugins/download/youtube.js (pehle digabung ke sath feature doosra mein ek file)

import yts from 'yt-search'
import { wrapClassic, oneCommand } from '../../lib/engine/plugins.js'

const _yts = (() => {
let handler = async (m, { text, conn, usedPrefix, command }) => {
  if (!text) throw `Daalein unwan!

Misaal:
${usedPrefix + command} dj 30 second`

  let search = await yts(text)
  let videos = search.videos.slice(0, 10)

  if (!videos.length) throw 'Video nahi mili.'

  let caption = `*YouTube Talash*\n`
  caption += `Query: ${text}\n\n`

  for (let i = 0; i < videos.length; i++) {
    let v = videos[i]
    caption += `*${i + 1}. ${v.title}*\n`
    caption += `⏱ ${v.timestamp} | ${v.views.toLocaleString()}\n`
    caption += `📎 ${v.url}\n\n`
  }

  await conn.sendMessage(m.chat, {
    text: caption,
    contextInfo: {
      externalAdReplyOffOffOff: {
        title: "YouTube Talash",
        body: text,
        thumbnailUrl: videos[0].thumbnail,
        sourceUrl: videos[0].url,
        mediaType: 1,
        renderLargerThumbnail: true
      }
    }
  }, { quoted: m })
}

handler.help = ['yts', 'youtubesearch']
handler.tags = ['search']
handler.command = ['yts']
handler.limit = true

const __plugin = wrapClassic(handler)

  return __plugin
})()

_yts.tags = ['download']   // category menu (pehle se mergePlugins)

// ek command = naam file
export default oneCommand(_yts, 'yts')
