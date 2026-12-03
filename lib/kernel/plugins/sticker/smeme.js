// cr: Abdul MD
import axios from 'axios'
import FormData from 'form-data'
import { config, uploadToCatboxFile, sendImageAsSticker } from '../../lib/engine/plugins.js'
import { pickImage, uploadFile, reactTo } from '../../lib/core/file.js'

// upload karein ke kuch hosting bergantian, phir make sure karein URL- sahi-sahi returning tasveer
// (memegen.link reply kar raha hai 415 agar background nahi hai file tasveer seedha)
async function uploadUguu(buffer, ext) {
  const form = new FormData()
  form.append('files[]', buffer, { filename: `meme.${ext}` })
  const res = await axios.post('https://uguu.se/upload.php', form, { headers: form.getHeaders(), timeout: 30000 })
  return res.data?.files?.[0]?.url
}

async function isDirectImage(url) {
  try {
    const r = await axios.get(url, { responseType: 'stream', timeout: 15000, validateStatus: () => true })
    r.data.destroy()
    return r.status === 200 && /^image\//i.test(String(r.headers['content-type'] || ''))
  } catch {
    return false
  }
}

async function uploadForMeme(buffer, mime) {
  const ext = /png/.test(mime) ? 'png' : 'jpg'
  const hosts = [
    () => uploadToCatboxFile(buffer, `meme.${ext}`),
    () => uploadUguu(buffer, ext),
    () => uploadFile(buffer)
  ]
  for (const up of hosts) {
    try {
      const url = await up()
      if (url && await isDirectImage(url)) return url
    } catch {}
  }
  return null
}

// .smeme text upar|text neeche (bhejein / reply Photo)
// check karein register & limit ho chuka ditangani handler (handler.limit = true)

// format text ke mutabiq qawaneen memegen.link
const formatMemegenText = (str) => {
  if (!str || !str.trim()) return '_'
  return str.trim()
    .replace(/_/g, '__')
    .replace(/-/g, '--')
    .replace(/ /g, '_')
    .replace(/\?/g, '~q')
    .replace(/%/g, '~p')
    .replace(/#/g, '~h')
    .replace(/\//g, '~s')
    .replace(/\\/g, '~b')
    .replace(/"/g, "''")
    .replace(/&/g, '~a')
}

let handler = async (m, { sock, text, reply, prefix, usedPrefix, command }) => {
  const p = usedPrefix ?? prefix ?? '.'
  const image = pickImage(m)

  if (!image) {
    return reply(`Bhejein/Tasveer ko reply karein ke sath text:\n${p}${command || 'smeme'} text upar|text neeche\n\n❌ Sirf sakta hai istemal hota hai ke liye Tasveer (Nahi hai Sticker)!`)
  }

  const [atas, bawah] = text ? String(text).split('|') : ['', '']

  await reactTo(sock, m, '⏳')
  await reply(global.mess?.wait || 'Thora intezar karein ya...')

  try {
    const mediaBuffer = await image.download()
    if (!mediaBuffer?.length) throw new Error('Download karne mein nakami hui tasveer, koshish karein bhejein repeat.')

    const imageUrl = await uploadForMeme(mediaBuffer, image.mime || '')
    if (!imageUrl) throw new Error('Nakaam uploading tasveer ke hosting (sab server nakaam), koshish karein dobara baad mein.')

    const encodedAtas = encodeURIComponent(formatMemegenText(atas))
    const encodedBawah = encodeURIComponent(formatMemegenText(bawah))
    const apiUrl = `https://api.memegen.link/images/custom/${encodedAtas}/${encodedBawah}.png?background=${encodeURIComponent(imageUrl)}`

    const response = await axios.get(apiUrl, {
      responseType: 'arraybuffer',
      timeout: 60000,
      headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36' }
    })

    const resultBuffer = Buffer.from(response.data)

    await sendImageAsSticker(sock, m.chat, resultBuffer, m, {
      packname: config.sticker.packname,
      author: config.sticker.author
    })

    await reactTo(sock, m, '✅')
  } catch (error) {
    console.error('[SMEME ERROR]', error?.message || error)
    await reactTo(sock, m, '❌')
    return reply(`❌ ${error?.message || global.mess?.error || 'Error aa gaya hai.'}`)
  }
}

handler.command = ['smeme', 'stikermeme']
handler.help = ['smeme atas|bawah']
handler.tags = ['sticker']
handler.limit = true

export default handler
