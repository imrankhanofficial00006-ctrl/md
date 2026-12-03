// cr: Abdul MD
// .pindl / .pinterestdl — Anti-403 Pinterest Video/HD Image Downloader with Fallback
'use strict'
const S = require("../../lib/adapter/core.js")
const axios = require('axios')
const cheerio = require('cheerio')
const dl = require('../../lib/downloader')
const { fetchAndSend } = require('../../lib/mediadl')

async function pindl(url) {
  const a = await axios.get(url, {
    headers: {
      'User-Agent': dl.UA,
      'Accept-Language': 'en-US,en;q=0.9',
      Referer: 'https://www.pinterest.com/'
    },
    maxRedirects: 8,
    timeout: 18000
  })
  const $ = cheerio.load(a.data)
  const x = $('script[data-test-id="leaf-snippet"]').text()
  const y = $('script[data-test-id="video-snippet"]').text()
  const ogImg = $('meta[property="og:image"]').attr('content') || ''
  const ogVid = $('meta[property="og:video"]').attr('content') || $('meta[property="og:video:secure_url"]').attr('content') || ''

  const info = x ? (() => { try { return JSON.parse(x) } catch { return {} } })() : {}
  const videoInfo = y ? (() => { try { return JSON.parse(y) } catch { return null } })() : null
  const video = videoInfo?.contentUrl || ogVid || ''
  const image = info.image || ogImg || ''
  if (!video && !image) throw new Error('Data metadata Pinterest nahi mila.')
  return { isVideo: Boolean(video), video, image }
}

const handler = async (m, { sock, text, usedPrefix, command, reply }) => {
  const p = usedPrefix || '.'
  const raw = (text || (m.quoted ? (m.quoted.text || m.quoted.caption) : ''))?.trim()
  const query = raw?.match(/https?:\/\/(?:www\.)?(?:pinterest\.com|pin\.it)[^\s]*/i)?.[0]

  if (!query) {
    return reply(`*Format Ghalat!*\n\nKirimkan link Pinterest jo valid.\n*Misaal:* ${p + command} https://pin.it/xxxxxx`)
  }

  await sock.sendMessage(m.chat, { react: { text: '🕒', key: m.key } }).catch(() => null)

  try {
    const result = await pindl(query)
    if (result.isVideo && result.video) {
      const { buffer } = await dl.fetchBuffer(result.video, { Referer: 'https://www.pinterest.com/' })
      await dl.sendBuffer(sock, m.chat, m, buffer, 'video', { filename: 'pinterest.mp4', caption: '✅ *Pinterest Video Downloader*' })
    } else if (result.image) {
      const hdImage = result.image.replace(/\/(?:236x|474x|564x|736x)\//, '/originals/')
      let buf
      try {
        buf = (await dl.fetchBuffer(hdImage, { Referer: 'https://www.pinterest.com/' })).buffer
      } catch {
        buf = (await dl.fetchBuffer(result.image, { Referer: 'https://www.pinterest.com/' })).buffer
      }
      await dl.sendBuffer(sock, m.chat, m, buf, 'image', { caption: '✅ *Pinterest Image Downloader (HD)*' })
    } else {
      throw new Error('Media nahi mila.')
    }
    await sock.sendMessage(m.chat, { react: { text: '✅', key: m.key } }).catch(() => null)
  } catch (e) {
    try {
      await fetchAndSend(sock, m.chat, m, query, { audio: false, max: 3, caption: '✅ *Pinterest Downloader*' })
      await sock.sendMessage(m.chat, { react: { text: '✅', key: m.key } }).catch(() => null)
    } catch (e2) {
      await sock.sendMessage(m.chat, { react: { text: '❌', key: m.key } }).catch(() => null)
      reply(`❌ ${e2.message || e.message || 'Process karne mein error aa gaya link Pinterest.'}`)
    }
  }
}

handler.help = ['pindl <link>', 'pinterestdl <link>']
handler.tags = ['downloader']
handler.command = ['pindl', 'pinterestdl']
handler.limit = true

module.exports = S.wrap(handler, {"category": "downloader"})
