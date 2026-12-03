// cr: Abdul MD
'use strict'
const referral = require('../../lib/referral.js')
const premx = require('../../lib/premx.js')

module.exports = {
  name: 'premiuminfo',
  command: ['premium', 'myprem', 'buyprem', 'premstatus'],
  category: 'premium',
  emoji: '💎',
  desc: 'Premium Access status aur 5 Valid Referrals se Free Premium Result karne ka tareeqa',
  usage: '',
  run: async ({ sender, isOwner, prefix, reply }) => {
    const p = prefix || '.'
    const info = referral.getInfo(sender)
    const status = isOwner
      ? '👑 Owner (Unlimited)'
      : info.isPremium
        ? `💎 Active (${premx.fmt(info.premLeft)} baqi)`
        : `👤 Free (${info.validCount}/${info.minRefs} valid refs)`

    return reply([
      '╭───「 💎 *ABDUL MD — PREMIUM ACCESS* 」───╮',
      `│ ▸ *Status*          : ${status}`,
      `│ ▸ *Your Code*       : \`${info.code}\``,
      `│ ▸ *Valid Referrals* : *${info.validCount} / ${info.minRefs}*`,
      `│ ▸ *Pending Refs*    : ${info.pendingCount}`,
      '├─────────────────────────────────────────┤',
      '│ *🎁 PREMIUM KAISE UNLOCK HOGA:*',
      `│ • Kam az kam *${info.minRefs} doston* ko refer karein`,
      `│ • Har refer kiya hua user *${info.connectDays} din* nahi WhatsApp se connected rahega tab *VALID* hoga`,
      `│ • *${info.minRefs} Valid Referrals* poore hone par *${info.premDays} Din Premium* khud unlock ho jayega!`,
      '├─────────────────────────────────────────┤',
      `│ ▸ Apna code: *${p}ref*  |  HTML Card: *${p}premhtml*`,
      '╰─────────────────────────────────────────╯'
    ].join('\n'))
  }
}
