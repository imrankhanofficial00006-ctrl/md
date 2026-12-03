// cr: Abdul MD
'use strict'
const referral = require('../../lib/referral.js')

module.exports = {
  name: 'referral',
  command: ['ref', 'referral', 'myref'],
  category: 'premium',
  emoji: '🎁',
  desc: 'Apna Referral Code aur Valid/Pending Referrals ka status dekhein',
  usage: '',
  run: async ({ sender, prefix, reply }) => {
    const p = prefix || '.'
    const info = referral.getInfo(sender)
    const pendLines = info.pendingList.slice(0, 5).map((x) => {
      const num = x.id.split('@')[0]
      const st = x.status === 'connected' ? `🟢 Connected (${referral.fmtLeft(x.leftMs)} baqi)` : '🟡 Abhi WA connect nahi kiya'
      return `│ • +${num} — ${st}`
    })

    const txt = [
      '╭───「 🎁 *ABDUL MD — REFERRAL SYSTEM* 」───╮',
      `│ 🔑 *Aap Ka Code*     : \`${info.code}\``,
      `│ ✅ *Valid Referrals* : *${info.validCount} / ${info.minRefs}*`,
      `│ ⏳ *Pending Refs*    : ${info.pendingCount}`,
      `│ 💎 *Premium Status*  : ${info.isPremium ? `Active (${referral.fmtLeft(info.premLeft)})` : `${info.remainingForPrem} valid refs baqi`}`,
      ...(pendLines.length ? ['├──────────────────────────────────────────┤', '│ *PENDING REFERRALS:*', ...pendLines] : []),
      '├──────────────────────────────────────────┤',
      '│ *SHART (RULE):*',
      `│ 1️⃣ Dost ko apna code bhejein: *${p}redeem ${info.code}*`,
      `│ 2️⃣ Dost *${p}connectwa 923xxx* se WhatsApp connect kare`,
      `│ 3️⃣ Jab wo *${info.connectDays} din* nahi connected rahega tab referral *VALID* hoga`,
      `│ 4️⃣ *${info.minRefs} Valid Referrals* poore hone par *${info.premDays} Din Premium* unlock!`,
      '╰──────────────────────────────────────────╯'
    ].join('\n')
    return reply(txt)
  }
}
