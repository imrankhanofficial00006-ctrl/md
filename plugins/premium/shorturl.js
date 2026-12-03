// cr: Abdul MD
'use strict'
const axios = require('axios')

module.exports = {
  name: 'shorturl',
  command: ['shorturl', 'tiny'],
  category: 'premium',
  emoji: '🔗',
  desc: 'Premium URL Shortener — lambe link ko foran chhota banayein',
  usage: '<https://...>',
  run: async ({ sender, isOwner, args, prefix, reply }) => {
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
    const u = (args[0] || '').trim()
    if (!/^https?:\/\//i.test(u)) return reply(`Sahi URL likhein.\nMisaal: *${prefix || '.'}shorturl https://google.com*`)
    try {
      const r = await axios.get(`https://tinyurl.com/api-create.php?url=${encodeURIComponent(u)}`, { timeout: 10000 })
      return reply([
        '╭───「 🔗 *ABDUL MD SHORT LINK* 」───╮',
        `│ ▸ *Short URL:* ${String(r.data).trim()}`,
        `│ ▸ *Original :* ${u.slice(0, 60)}`,
        '╰───────────────────────────────────╯'
      ].join('\n'))
    } catch (e) {
      return reply('❌ Link short karne mein masla aa gaya.')
    }
  }
}
