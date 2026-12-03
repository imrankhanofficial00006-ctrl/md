// cr: Abdul MD
// .spotify / .spotifydl / .spotidl — Anti-403 Spotify Downloader (azbry + btch + Spotify oEmbed -> YouTube MP3 Fallback)
'use strict'
const S = require("../../lib/adapter/core.js")
const axios = require('axios')
const dl = require('../../lib/downloader')
const yt = require('../../lib/youtube')
const { fetchAndSend } = require('../../lib/mediadl')

async function getSpotifyMetaViaOembed(spotifyUrl) {
  const { data } = await axios.get(`https://open.spotify.com/oembed?url=${encodeURIComponent(spotifyUrl)}`, {
    headers: { 'User-Agent': dl.UA },
    timeout: 12000
  })
  return {
    title: data?.title || '',
    cover: data?.thumbnail_url || ''
  }
}

const handler = async (m, { sock, text, prefix, command, reply }) => {
  const pfx = prefix || '.'
  const botName = global.namaBot || global.botname || 'Abdul MD'
  const input = text || (m.quoted && (m.quoted.text || m.quoted.caption))

  if (!input) {
    return reply(
      '🎵 *SPOTIFY TRACK DOWNLOADER*\n\n' +
      'Download karein audio Music Official se Spotify format MP3.\n\n' +
      '*Format Usage:*\n' +
      `• \`${pfx + command} <URL Spotify Track>\`\n\n` +
      '*Misaal:*\n' +
      `• \`${pfx + command} https://open.spotify.com/track/6pkIfOjEd2euk5ZEA9WNwU\``
    )
  }

  const match = input.match(/https?:\/\/(?:open\.)?spotify\.com\/(?:intl-[a-z]+\/)?(?:track|episode)\/[a-zA-Z0-9]+/i)
  if (!match) return reply('❌ Link ghalat hai. Link daalein track Spotify jo sahi.')

  const spotifyUrl = match[0]
  await sock.sendMessage(m.chat, { react: { text: '⏳', key: m.key } }).catch(() => null)

  // 1) Try primary API (azbry) if available
  try {
    if (typeof global.fetchApi === 'function') {
      const json = await global.fetchApi('azbry', '/api/download/spotify', { url: spotifyUrl })
      const audioUrl = json?.downloadLink || json?.rawLink
      if (json?.status && audioUrl) {
        const title = json.title || 'Spotify Audio'
        const artist = json.author || 'Unknown Artist'
        const { buffer } = await dl.fetchBuffer(audioUrl, { Referer: 'https://musicfab.org/' })
        if (buffer.length > 10000) {
          await dl.sendBuffer(sock, m.chat, m, buffer, 'audio', { filename: `${title} - ${artist}.mp3`, mime: 'audio/mpeg' })
          await sock.sendMessage(m.chat, { react: { text: '✨', key: m.key } }).catch(() => null)
          return
        }
      }
    }
  } catch {}

  // 2) Try btch-downloader spotify
  try {
    const btch = require('btch-downloader')
    if (typeof btch.spotify === 'function') {
      const r = await btch.spotify(spotifyUrl)
      const audioUrl = r?.result?.link || r?.link || r?.url || r?.mp3
      if (audioUrl && /^https?:\/\//i.test(audioUrl)) {
        const { buffer } = await dl.fetchBuffer(audioUrl)
        if (buffer.length > 10000) {
          const title = r?.result?.title || r?.title || 'spotify_track'
          await dl.sendBuffer(sock, m.chat, m, buffer, 'audio', { filename: `${title}.mp3`, mime: 'audio/mpeg' })
          await sock.sendMessage(m.chat, { react: { text: '✨', key: m.key } }).catch(() => null)
          return
        }
      }
    }
  } catch {}

  // 3) Bulletproof fallback: Official Spotify oEmbed -> YouTube Search -> Multi-Engine MP3 Download
  try {
    const meta = await getSpotifyMetaViaOembed(spotifyUrl)
    if (!meta.title) throw new Error('Spotify track title nahi mila')
    const [vid] = await yt.search(`${meta.title} audio`, 1)
    if (!vid?.url) throw new Error('Matching audio nahi mila')

    const infoCaption = [
      '🎧 *SPOTIFY MUSIC DOWNLOADER*',
      '─────────────────────────',
      `• 🎵 *Title:* ${meta.title}`,
      `• ⏱️ *Duration:* ${vid.duration || '-'}`,
      '',
      `© ${botName}`
    ].join('\n')

    if (meta.cover) {
      try {
        const { buffer: imgBuf } = await dl.fetchBuffer(meta.cover)
        await dl.sendBuffer(sock, m.chat, m, imgBuf, 'image', { caption: infoCaption })
      } catch {
        await reply(infoCaption)
      }
    } else {
      await reply(infoCaption)
    }

    await fetchAndSend(sock, m.chat, m, vid.url, { audio: true, max: 1 })
    await sock.sendMessage(m.chat, { react: { text: '✨', key: m.key } }).catch(() => null)
  } catch (e) {
    await sock.sendMessage(m.chat, { react: { text: '❌', key: m.key } }).catch(() => null)
    return reply(`❌ Spotify download fail ho gaya: ${e.message || e}`)
  }
}

handler.help = ['spotify <url>', 'spotidl <url>']
handler.tags = ['downloader']
handler.command = ['spotifyd', 'spotifydl', 'spotidl']
handler.limit = true

module.exports = S.wrap(handler, {"category": "downloader", "extra": ["spotify"]})
