// cr: Abdul MD
'use strict'
const axios = require('axios')

module.exports = {
  name: 'qrpro',
  command: ['qrpro', 'makeqr'],
  category: 'premium',
  emoji: '📲',
  desc: 'Premium HD QR Code Generator — kisi bhi link ya text ka QR image banayein',
  usage: '<text_ya_link>',
  run: async ({ sock, from, msg, sender, isOwner, text, prefix, reply }) => {
    const ref = require('../../lib/referral.js')
    const isPrem = isOwner || ref.getInfo(sender).isPremium
    if (!isPrem) {
      const info = ref.getInfo(sender)
      return reply([
        '╭───「 💎 *SIRF PREMIUM USERS KE LIYE* 」───╮',
        '│ Ye khas feature sirf *Abdul MD Premium* users ke liye hai!',
        `│ 📊 Aap ke Valid Referrals: *${info.validCount} / ${info.minRefs}*`,
        `│ 🎁 *${info.minRefs} doston* ko refer karein (2 din connected) aur Free Premium unlock karein!`,
        `│ ▸ Apna code: *${prefix || '.'}ref*`,
        '╰──────────────────────────────────────────╯'
      ].join('\n'))
    }
    const t = (text || '').trim()
    if (!t) return reply(`Text ya link likhein.\nMisaal: *${prefix || '.'}qrpro https://wa.me/${require('../../config.js').OWNER_NUMBER}*`)
    try {
      const url = `https://api.qrserver.com/v1/create-qr-code/?size=512x512&margin=12&data=${encodeURIComponent(t)}`
      const r = await axios.get(url, { responseType: 'arraybuffer', timeout: 15000 })
      await sock.sendMessage(from, {
        image: Buffer.from(r.data),
        caption: `📲 *Abdul MD Pro QR Code*\n▸ Data: ${t.slice(0, 120)}`
      }, { quoted: msg })
    } catch (e) {
      return reply('❌ QR Code banane mein masla aa gaya: ' + e.message)
    }
  }
}
