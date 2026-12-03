// cr: Abdul MD
'use strict'
const referral = require('../../lib/referral.js')

module.exports = {
  name: 'reftop',
  command: ['reftop', 'topref'],
  category: 'premium',
  emoji: '🏆',
  desc: 'Sab se zyada valid referrals karne wale Top 10 users dekhein',
  usage: '',
  run: async ({ reply }) => {
    const top = referral.leaderboard(10)
    if (!top.length) return reply('🏆 Abhi nahi kisi ka valid referral nahi hua. *.ref* se shuru karein!')
    const rows = top.map((u, i) => {
      const m = i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : `${i + 1}.`
      return `│ ${m} +${u.id.split('@')[0]} — *${u.valid} valid* (${u.pending} pending)`
    })
    return reply(['╭───「 🏆 *TOP VALID REFERRALS* 」───╮', ...rows, '╰────────────────────────────────────╯'].join('\n'))
  }
}
