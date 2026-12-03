// cr: Abdul MD
// Pinterest HD Image Search (.pinterest / .pin) — Free Keyless Direct Scraper
'use strict'
const axios = require('axios')
let sharp = null
try { sharp = require('sharp') } catch {}

const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/128.0.0.0 Safari/537.36'

async function searchPinImages(query) {
  // Method 1: Pinterest resource search JSON
  try {
    const data = JSON.stringify({ options: { query, scope: 'pins', page_size: 12 }, context: {} })
    const r = await axios.get('https://www.pinterest.com/resource/BaseSearchResource/get/', {
      params: { source_url: `/search/pins/?q=${encodeURIComponent(query)}`, data },
      headers: { 'User-Agent': UA, 'X-Requested-With': 'XMLHttpRequest', Accept: 'application/json' },
      timeout: 15000
    })
    const results = r.data?.resource_response?.data?.results || []
    const urls = results.map((x) => x.images?.orig?.url || x.images?.['736x']?.url).filter(Boolean)
    if (urls.length) return urls
  } catch {}

  // Method 2: Wikimedia Commons / DuckDuckGo image fallback
  try {
    const r = await axios.get('https://commons.wikimedia.org/w/api.php', {
      params: { action: 'query', generator: 'search', gsrsearch: `${query} filetype:bitmap`, gsrnamespace: 6, gsrlimit: 8, prop: 'imageinfo', iiprop: 'url', iiurlwidth: 1080, format: 'json' },
      headers: { 'User-Agent': UA }, timeout: 12000
    })
    const pages = Object.values(r.data?.query?.pages || {})
    const urls = pages.map((p) => p.imageinfo?.[0]?.thumburl || p.imageinfo?.[0]?.url).filter((u) => u && /\.(jpg|jpeg|png)/i.test(u))
    if (urls.length) return urls
  } catch {}
  return []
}

module.exports = {
  name: 'pinterest',
  command: ['pinterest', 'pin'],
  category: 'search',
  emoji: '📌',
  plain: true,
  desc: 'Pinterest se HD images search aur download karein',
  usage: '<keyword>',
  run: async ({ sock, from, msg, text, prefix, reply }) => {
    const p = prefix || '.'
    const q = (text || '').trim()
    if (!q) return reply(`⚠️ Koi keyword likhein.\n*Example:* \`${p}pinterest BMW M4\``)
    const urls = await searchPinImages(q)
    if (!urls.length) return reply(`❌ *${q}* ke liye koi HD image nahi mili.`)

    const rawSend = sock.__rawSend || sock.sendMessage.bind(sock)
    for (const u of urls.sort(() => Math.random() - 0.5).slice(0, 5)) {
      try {
        const r = await axios.get(u, { responseType: 'arraybuffer', headers: { 'User-Agent': UA }, timeout: 15000 })
        const b = Buffer.from(r.data)
        if (b.length < 2000) continue
        const jpg = sharp ? await sharp(b).jpeg({ quality: 88 }).toBuffer().catch(() => b) : b
        await rawSend(from, { image: jpg, mimetype: 'image/jpeg', caption: `📌 *Pinterest:* ${q}` }, { quoted: msg })
        return
      } catch {}
    }
    return reply('❌ Image download karne mein Error aa gaya, dobara try karein.')
  }
}
