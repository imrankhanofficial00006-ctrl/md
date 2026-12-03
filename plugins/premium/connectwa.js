// cr: Abdul MD
'use strict'
const subbot = require('../../lib/subbot.js')

module.exports = {
  name: 'connectwa',
  command: ['connectwa', 'pairwa', 'botconnect'],
  category: 'premium',
  emoji: '🔗',
  desc: 'Apna WhatsApp Abdul MD se connect karein (verification code seedha WhatsApp notification par bheja jata hai)',
  usage: '<number_with_country_code>',
  run: async ({ sock, sender, args, prefix, reply }) => {
    const p = prefix || '.'
    const num = (args[0] || '').trim()
    if (!num) {
      return reply(`Apna WhatsApp number country code ke sath likhein (baghair +).\nMisaal: *${p}connectwa 923XXXXXXXXX*`)
    }
    await reply('⏳ *Verification / Pairing code tayar ho raha hai...* Thora intezar karein.')
    const res = await subbot.startConnect(sender, num, sock)
    if (!res.ok) return reply('❌ ' + res.error)

    const codeFmt = res.pairingCode
      ? String(res.pairingCode).replace(/(.{4})(.{4})/, '$1-$2')
      : 'Pehle se Linked hai ✅'

    return reply([
      '╭───「 🔐 *VERIFICATION / PAIRING CODE* 」───╮',
      `│ 📱 *Number* : +${res.phone}`,
      `│ 🔑 *Code*   : *${codeFmt}*`,
      '│ 📩 *Notice* : Verification code aap ke WhatsApp par bhej diya gaya hai!',
      `│ ⏱️ *Rule*   : *${res.connectDays} din* connected rahein`,
      '├────────────────────────────────────────────┤',
      '│ 1. Apne mobile ka *WhatsApp Notification* check karein',
      '│ 2. WhatsApp → *Linked Devices* → *Link with phone number*',
      `│ 3. Ye code daalein: *${codeFmt}*`,
      '╰────────────────────────────────────────────╯'
    ].join('\n'))
  }
}
