// cr: Abdul MD
'use strict'
const axios = require('axios')

module.exports = {
  name: 'ttspro',
  command: ['ttspro', 'voicepro'],
  category: 'premium',
  emoji: '🎙️',
  desc: 'Premium Text-to-Speech — kisi bhi text ko Voice Note mein badlein',
  usage: '<text>',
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
    const t = (text || '').trim().slice(0, 200)
    if (!t) return reply(`Text likhein.\nMisaal: *${prefix || '.'}ttspro Assalam o Alaikum Abdul MD*`)
    try {
      const url = `https://translate.google.com/translate_tts?ie=UTF-8&q=${encodeURIComponent(t)}&tl=ur&client=tw-ob`
      const r = await axios.get(url, { responseType: 'arraybuffer', headers: { 'User-Agent': 'Mozilla/5.0' }, timeout: 15000 })
      await sock.sendMessage(from, {
        audio: Buffer.from(r.data),
        mimetype: 'audio/mpeg',
        ptt: true
      }, { quoted: msg })
    } catch (e) {
      return reply('❌ Voice note banane mein masla aa gaya.')
    }
  }
}
