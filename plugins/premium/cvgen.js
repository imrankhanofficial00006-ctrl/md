// cr: Abdul MD
'use strict'

module.exports = {
  name: 'cvgen',
  command: ['cvgen', 'resumepro'],
  category: 'premium',
  emoji: '📄',
  desc: 'Premium Professional CV / Resume Formatter',
  usage: '<Naam> | <Role> | <Skills> | <Experience>',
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
    if (parts.length < 3) {
      return reply(`Format ghalat hai.\nMisaal: *${prefix || '.'}cvgen Ali Khan | Web Developer | Node.js, React, Firebase | 2 Saal*`)
    }
    const [naam, role, skills, exp = 'Fresh / Freelance'] = parts
    return reply([
      '╭══════「 📄 *PROFESSIONAL CV* 」══════╮',
      `┃ 👤 *NAAM:* ${naam.toUpperCase()}`,
      `┃ 💼 *ROLE:* ${role}`,
      '┣═════════════════════════════════════┫',
      '┃ 🛠️ *SKILLS:*',
      `┃ ${skills}`,
      '┃',
      '┃ 📈 *EXPERIENCE:*',
      `┃ ${exp}`,
      '┃',
      '┃ ✅ *SUMMARY:*',
      `┃ Dedicated ${role} with strong hands-on expertise in ${skills}. Committed to clean delivery and client satisfaction.`,
      '╰══════「 *Abdul MD Pro CV* 」══════╯'
    ].join('\n'))
  }
}
