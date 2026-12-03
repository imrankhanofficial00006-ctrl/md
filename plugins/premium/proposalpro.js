// cr: Abdul MD
'use strict'

module.exports = {
  name: 'proposalpro',
  command: ['proposalpro', 'bizpitch'],
  category: 'premium',
  emoji: '🤝',
  desc: 'Premium Freelance Client Proposal / Pitch Generator',
  usage: '<Client_Naam> | <Project_Naam> | <Delivery_Din>',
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
    const parts = (text || '').split('|').map(s => s.trim())
    if (parts.length < 2) {
      return reply(`Format ghalat hai.\nMisaal: *${prefix || '.'}proposalpro Ahmed | WhatsApp Bot & Web App | 5 Din*`)
    }
    const [client, project, days = '3-5 Din'] = parts
    return reply([
      '╭───「 🤝 *CLIENT PROPOSAL* 」───╮',
      '',
      `Assalam-o-Alaikum *${client}*,`,
      '',
      `Main ne aap ki *${project}* ki requirement ghaur se dekhi hai. Main isay clean UI, fast performance aur 100% working architecture ke sath tayar kar ke de sakta hun.`,
      '',
      `• *Project:* ${project}`,
      `• *Delivery Time:* ${days}`,
      `• *Support:* Full deployment & testing included`,
      '',
      'Agar aap shuru kyunki chahein to abhi reply karein — main foran kaam start kar dunga!',
      '',
      '╰───「 *Abdul MD Business Pro* 」───╯'
    ].join('\n'))
  }
}
