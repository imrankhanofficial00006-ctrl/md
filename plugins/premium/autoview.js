// cr: Abdul MD
'use strict'
const av = require('../../lib/autoview.js')

module.exports = {
  name: 'autoview',
  command: ['autoview', 'autovv', 'autoonce'],
  category: 'premium',
  emoji: '👁️',
  premium: true,
  plain: true,
  desc: 'Premium AutoView ON/OFF karein — har View-Once seedha aap ke (You) personal chat mein upload hoga',
  usage: '<on|off>',
  run: async ({ sock, sender, args, prefix, reply, isOwner, isPremium }) => {
    if (!isOwner && !isPremium) {
      return reply('💎 Ye command sirf *Abdul MD Premium* users ke liye hai! *.ref* se Free Premium unlock karein.')
    }
    const p = prefix || '.'
    const sub = (args[0] || '').toLowerCase()
    const selfId = sock?.user?.id || sender

    if (!sub) {
      return reply([
        '╭───「 👁️ *ABDUL MD — AUTOVIEW (PREMIUM)* 」───╮',
        `│ ▸ *Status:* ${av.isEnabled(selfId) ? '✅ ON' : '❌ OFF'}`,
        '│ ▸ *Access:* 💎 Premium & Owner',
        '│ ▸ *Destination:* 👤 (You) Personal Chat',
        '├──────────────────────────────────────────────┤',
        `│ • *${p}autoview on* — Har View-Once seedha (You) chat mein upload hoga`,
        `│ • *${p}autoview off* — AutoView band karein`,
        '╰──────────────────────────────────────────────╯'
      ].join('\n'))
    }
    if (sub === 'on' || sub === 'off') {
      const v = av.setEnabled(selfId, sub === 'on')
      return reply(`✅ *AutoView (Premium)* ab *${v ? 'ON 👁️' : 'OFF 🔒'}* kar diya gaya hai.\n${v ? '_Har aane wala View-Once seedha aap ke (You) personal chat mein upload hoga (open chat mein nahi)._' : ''}`)
    }
    return reply(`Sahi option likhein: *${p}autoview on* ya *${p}autoview off*`)
  }
}
