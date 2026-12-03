// cr: Abdul MD
// Website Live Screenshot (.ssweb / .sshp / .sspc) — Free Keyless Multi-Fallback
'use strict'
const axios = require('axios')
let sharp = null
try { sharp = require('sharp') } catch {}

module.exports = {
  name: 'ssweb',
  command: ['ssweb', 'sshp', 'sspc'],
  category: 'premium', premium: true,
  emoji: '📸',
  plain: true,
  desc: 'Kisi bhi website ka live HD Screenshot Result karein (Desktop ya Mobile)',
  usage: '<url>',
  run: async ({ sock, from, msg, command, args, prefix, reply }) => {
    const p = prefix || '.'
    let url = (args[0] || '').trim()
    if (!url) return reply(`⚠️ Website link likhein.\n*Example:* \`${p}${command} google.com\``)
    if (!/^https?:\/\//i.test(url)) url = 'https://' + url

    const isMobile = command === 'sshp'
    const sources = [
      isMobile
        ? `https://image.thum.io/get/width/430/crop/900/noanimate/${url}`
        : `https://image.thum.io/get/width/1280/crop/800/noanimate/${url}`,
      `https://s0.wp.com/mshots/v1/${encodeURIComponent(url)}?w=${isMobile ? 450 : 1280}`
    ]

    let imgBuf = null
    for (const src of sources) {
      try {
        const r = await axios.get(src, { responseType: 'arraybuffer', headers: { 'User-Agent': 'Mozilla/5.0' }, timeout: 22000 })
        const b = Buffer.from(r.data)
        if (b.length > 4000 && ((b[0] === 0xff && b[1] === 0xd8) || (b[0] === 0x89 && b[1] === 0x50))) {
          imgBuf = sharp ? await sharp(b).jpeg({ quality: 88 }).toBuffer().catch(() => b) : b
          break
        }
      } catch {}
    }

    if (!imgBuf) return reply('❌ Screenshot capture nahi ho saka. Sahi website link check kar ke dobara try karein.')
    const rawSend = sock.__rawSend || sock.sendMessage.bind(sock)
    await rawSend(from, { image: imgBuf, mimetype: 'image/jpeg', caption: `📸 *Website Screenshot*\n🔗 ${url}` }, { quoted: msg })
  }
}
