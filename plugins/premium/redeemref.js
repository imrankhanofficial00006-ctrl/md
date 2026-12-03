// cr: Abdul MD
'use strict'
const referral = require('../../lib/referral.js')

module.exports = {
  name: 'redeemref',
  command: ['redeem', 'claimref'],
  category: 'premium',
  emoji: '🎟️',
  desc: 'Dost ka Referral Code lagayein',
  usage: '<CODE>',
  run: async ({ sock, sender, args, prefix, reply }) => {
    const p = prefix || '.'
    const code = (args[0] || '').trim()
    if (!code) return reply(`Referral code likhein.\nMisaal: *${p}redeem ABDUL-1A2B3C*`)
    const res = referral.redeem(sender, code)
    if (!res.ok) return reply('❌ ' + res.error)

    try {
      await sock.sendMessage(referral.toJid(res.referrerId), {
        text: `⏳ *Naya Pending Referral!*\nEk dost (+${res.newId.split('@')[0]}) ne aap ka code *${res.code}* lagaya hai.\nJab wo *${p}connectwa* se *${res.connectDays} din* nahi connected rahega to ye referral *VALID* ho jayega!`
      })
    } catch {}

    return reply([
      '╭───「 ✅ *CODE REGISTER HO GAYA!* 」───╮',
      `│ Ab apna WhatsApp *${p}connectwa 923xxxxxxxxx* se connect karein.`,
      `│ Jab aap *${res.connectDays} din* nahi connected rahein ge to aap ke dost ka referral *VALID* ho jayega!`,
      '╰───────────────────────────────────────╯'
    ].join('\n'))
  }
}
