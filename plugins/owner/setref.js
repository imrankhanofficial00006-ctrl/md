// cr: Abdul MD
// Admin/Owner Command: .setref — Configure Referral System Live
'use strict'
const referral = require('../../lib/referral.js')

module.exports = {
  name: 'setref',
  command: ['setref', 'refconfig'],
  category: 'owner',
  owner: true,
  emoji: '⚙️',
  desc: 'Admin/Owner ke liye Referral System ki settings set karein (min referrals, connected days, premium days)',
  usage: '<min|days|premdays|on|off|approve|reset> [value]',
  run: async ({ sock, args, prefix, reply, isOwner, isAdmin }) => {
    if (!isOwner) {
      return reply('❌ Ye command sirf *Owner* istemal kar sakte hain.')
    }
    const p = prefix || '.'
    const sub = (args[0] || '').toLowerCase()
    const val = args[1]
    const c = referral.cfg()

    if (!sub) {
      return reply([
        '╭───「 ⚙️ *ABDUL MD — REFERRAL SETTINGS* 」───╮',
        `│ ▸ *Status*         : ${c.enabled ? '✅ ON' : '❌ OFF'}`,
        `│ ▸ *Min Referrals*  : *${c.minRefs}* valid referrals (Premium ke liye)`,
        `│ ▸ *Connect Days*   : *${c.connectDays} din* (Valid hone ke liye)`,
        `│ ▸ *Premium Reward* : *${c.premDays} din*`,
        '├────────────────────────────────────────────┤',
        '│ *ISTEMAL KARNE KA TAREEQA:*',
        `│ • *${p}setref min 5* — Min referrals set karein`,
        `│ • *${p}setref days 2* — Valid hone ke din set karein`,
        `│ • *${p}setref premdays 30* — Premium din set karein`,
        `│ • *${p}setref on* / *${p}setref off* — System ON/OFF karein`,
        `│ • *${p}setref approve 923xxx* — Pending ref manually valid karein`,
        `│ • *${p}setref reset 923xxx* — User ka ref data reset karein`,
        '╰────────────────────────────────────────────╯'
      ].join('\n'))
    }

    if (sub === 'on' || sub === 'off') {
      const nc = referral.setCfg({ enabled: sub === 'on' })
      return reply(`✅ Referral System ab *${nc.enabled ? 'ON' : 'OFF'}* kar diya gaya hai.`)
    }

    if (sub === 'min') {
      const n = parseInt(val, 10)
      if (!n || n < 1) return reply(`Sahi number likhein. Misaal: *${p}setref min 5*`)
      const nc = referral.setCfg({ minRefs: n })
      return reply(`✅ Premium ke liye Min Valid Referrals ab *${nc.minRefs}* set kar diye gaye hain!`)
    }

    if (sub === 'days') {
      const d = parseFloat(val)
      if (!d || d <= 0) return reply(`Sahi din likhein. Misaal: *${p}setref days 2*`)
      const nc = referral.setCfg({ connectDays: d })
      return reply(`✅ Referral valid hone ke liye Connected Muddat ab *${nc.connectDays} din* set kar di gayi hai!`)
    }

    if (sub === 'premdays') {
      const d = parseInt(val, 10)
      if (!d || d < 1) return reply(`Sahi din likhein. Misaal: *${p}setref premdays 30*`)
      const nc = referral.setCfg({ premDays: d })
      return reply(`✅ Premium Reward Muddat ab *${nc.premDays} din* set kar di gayi hai!`)
    }

    if (sub === 'approve') {
      if (!val) return reply(`User ka number likhein. Misaal: *${p}setref approve 923XXXXXXXXX*`)
      const res = referral.manualApprove(val, sock)
      if (!res.ok) return reply('❌ ' + res.error)
      return reply(`✅ User *+${res.childId.split('@')[0]}* ka referral manually *VALID* kar diya gaya hai!`)
    }

    if (sub === 'reset') {
      if (!val) return reply(`User ka number likhein. Misaal: *${p}setref reset 923XXXXXXXXX*`)
      const ok = referral.resetUser(val)
      return reply(ok ? `✅ User *${val}* ka referral data reset kar diya gaya hai.` : '❌ User nahi mila.')
    }

    return reply(`Ghalat option. Sahi options dekhne ke liye sirf *${p}setref* bhejein.`)
  }
}
