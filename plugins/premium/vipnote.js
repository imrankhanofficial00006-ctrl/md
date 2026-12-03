// cr: Abdul MD
'use strict'

module.exports = {
  name: 'vipnote',
  command: ['vipnote', 'vipcardtxt'],
  category: 'premium',
  emoji: '✨',
  desc: 'Apne paigham ko VIP styled broadcast card mein tabdeel karein',
  usage: '<text>',
  run: async ({ sender, isOwner, text, prefix, reply }) => {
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
    if (!t) return reply(`Paigham likhein.\nMisaal: *${prefix || '.'}vipnote Aaj raat 10 baje VIP giveaway hoga!*`)
    return reply([
      '╔══════════════════════════════╗',
      '║    ✦ *VIP ANNOUNCEMENT* ✦    ║',
      '╠══════════════════════════════╣',
      '',
      t,
      '',
      '╚══════「 *ABDUL MD VIP* 」══════╝'
    ].join('\n'))
  }
}
