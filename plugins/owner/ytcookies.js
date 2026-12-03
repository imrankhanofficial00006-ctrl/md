// cr: Abdul MD
// .ytcookies / .setcookies — Manage YouTube/Instagram cookies (supports Railway YT_COOKIES_B64, Base64 text, & Netscape/JSON file upload)
'use strict'
const fs = require('fs')
const { getMedia } = require('../../lib/utils')
const ytdlp = require('../../lib/ytdlp')
const { paths } = ytdlp

module.exports = {
  name: 'ytcookies',
  command: ['ytcookies', 'setcookies'],
  category: 'owner',
  desc: 'YouTube/Instagram cookies manage karein (Railway YT_COOKIES_B64 ya cookies.txt upload)',
  usage: 'status | b64 <base64> | delete | (send cookies.txt file)',
  owner: true,
  run: async ({ sock, msg, args, text, prefix, reply }) => {
    const p = prefix || '.'
    const sub = (args[0] || '').toLowerCase()

    if (sub === 'hapus' || sub === 'delete' || sub === 'del' || sub === 'clear') {
      fs.rmSync(paths.COOKIES_FILE, { force: true })
      if (paths.LOCAL_COOKIES_FILE && paths.LOCAL_COOKIES_FILE !== paths.COOKIES_FILE) {
        fs.rmSync(paths.LOCAL_COOKIES_FILE, { force: true })
      }
      return reply('🗑️ Saved cookies file delete kar di gayi hai.\n⚠️ Agar Railway Variables mein *YT_COOKIES_B64* set hai to wahan se bhi hata dein warna restart par dobara load ho jayegi.')
    }

    if (sub === 'status') {
      const s = ytdlp.status()
      if (!s.cookies) {
        return reply(
          '❌ Abhi koi cookies active nahi hain.' +
          (s.cookieError ? `\n⚠️ *ENV Error:* ${s.cookieError}` : '') +
          `\n\nRailway Variables mein *YT_COOKIES_B64* add karein ya *${p}ytcookies* par cookies.txt bhejein.`
        )
      }
      const stat = fs.existsSync(paths.COOKIES_FILE) ? fs.statSync(paths.COOKIES_FILE) : null
      return reply([
        '✅ *COOKIES ACTIVE*',
        `▸ *Source:* ${s.cookieSource}`,
        `▸ *Entries:* ${s.cookieEntries} cookies`,
        ...(stat ? [`▸ *Size:* ${(stat.size / 1024).toFixed(1)} KB`] : [])
      ].join('\n'))
    }

    if (sub === 'b64' || sub === 'base64') {
      const b64Payload = String(text || '').replace(/^(?:b64|base64)\s+/i, '').trim()
      if (!b64Payload) return reply(`Base64 string likhein.\nMisaal: *${p}ytcookies b64 <base64_cookies>*`)
      const res = ytdlp.decodeCookiesPayload(b64Payload, true)
      if (!res.ok) return reply(`❌ Invalid Base64 cookies: ${res.error}`)
      ytdlp.writeCookiesFile(res.text)
      return reply(`✅ Base64 cookies install ho gayi hain (*${res.entries}* entries)!\n⚠️ Security ke liye ye message chat se delete kar dein.`)
    }

    const media = await getMedia(sock, msg, ['documentMessage']).catch(() => null)
    if (!media) {
      return reply([
        '🍪 *YOUTUBE / DOWNLOADER COOKIES SETUP*',
        '',
        '*Method 1 (Best — Railway Variable):*',
        '1. Browser se `cookies.txt` (Netscape ya JSON) export karein.',
        '2. Usay Base64 mein convert karein (`base64 -w 0 cookies.txt`).',
        '3. Railway → *Variables* mein add karein:',
        '   `YT_COOKIES_B64=<aapka_base64_text>`',
        '4. Bot restart hote hi cookies auto-load ho jayengi!',
        '',
        '*Method 2 (WhatsApp Chat):*',
        `• \`${p}ytcookies status\` — Active cookies check karein`,
        `• \`${p}ytcookies b64 <base64>\` — Base64 directly set karein`,
        `• \`${p}ytcookies delete\` — Saved cookies hatayein`,
        `• Ya \`cookies.txt\` document bhej kar caption mein \`${p}ytcookies\` likhein.`
      ].join('\n'))
    }

    const rawText = media.buffer.toString('utf8')
    const res = ytdlp.decodeCookiesPayload(rawText, false)
    if (!res.ok) return reply(`❌ Valid cookies file nahi hai: ${res.error}`)
    ytdlp.writeCookiesFile(res.text)
    return reply(`✅ Cookies install ho gayi hain (*${res.entries}* entries)! Ab .play / .ytmp3 / .ytmp4 try karein.\n⚠️ Security ke liye file wala message chat se delete kar dein.`)
  }
}
