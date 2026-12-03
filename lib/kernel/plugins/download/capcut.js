// cr: Abdul MD
import { wrapClassic, oneCommand } from '../../lib/engine/plugins.js'
import { capcut } from 'btch-downloader'
import fetch from 'node-fetch'

const _capcut = (() => {

async function getCapcutVideo(url) {
  const res = await fetch(
    "https://capdownloader.com/wp-json/aio-dl/video-data/",
    {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "origin": "https://capdownloader.com",
        "referer": "https://capdownloader.com/",
        "user-agent": "Mozilla/5.0"
      },
      body: JSON.stringify({ url })
    }
  )

  if (!res.ok) throw "Server nahi merespon"

  const data = await res.json().catch(() => ({}))
  const video = data?.medias?.[0]?.url

  if (!video) throw "Media available nahi hai"

  return video
}

let handler = async (m, { text, conn }) => {
  if (!text) throw "Meherbani kar ke Link dein CapCut"
  if (!/capcut\.com/.test(text)) throw "Link valid nahi hai"

  await m.react("✨")

  try {
    const videoUrl = await getCapcutVideo(text)

    await conn.sendMessage(
      m.chat,
      { video: { url: videoUrl } },
      { quoted: m }
    )

    await m.react("✅")
  } catch (e) {
    console.log(e)
    await m.react("❌")
    m.reply("Nakaam fetch kar raha hai video")
  }
}

handler.help = ["capcut <link>"]
handler.tags = ['download']
handler.command = ['capcut']
handler.limit = true
handler.register = true

const __plugin = wrapClassic(handler)

  return __plugin
})()

_capcut.tags = ['download']   // category menu (pehle se mergePlugins)

// ek command = naam file
export default oneCommand(_capcut, 'capcut')
