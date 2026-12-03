// cr: Abdul MD
// plugins/info/waotp.js — Request & Verify WhatsApp OTP Verification Code
'use strict'

const waotp = require('../../lib/waotp.js')
const core = require('../../lib/adapter/core.js')

module.exports = {
  name: 'waotp',
  command: ['getotp', 'reqotp', 'sendotp', 'otpcode', 'verifyotp', 'enterotp', 'confirmotp'],
  category: 'info',
  emoji: '🔐',
  desc: 'WhatsApp notification par 6-digit verification code (OTP) mangwayein aur verify karein',
  usage: '.getotp [number] / .verifyotp <code>',
  run: async ({ sock, msg, sender, command, args, prefix, reply }) => {
    const p = prefix || '.'
    const cmd = String(command || '').toLowerCase()

    if (['verifyotp', 'enterotp', 'confirmotp'].includes(cmd)) {
      const code = (args[0] || '').trim()
      if (!code) {
        return reply(`Apna WhatsApp se receive kiya hua verification code daalein.\nMisaal: *${p}verifyotp 123456*`)
      }
      const res = waotp.verifyCode(sender, code)
      if (!res.ok) return reply(res.error)

      try { core.register(sender) } catch {}

      return reply([
        '╭───「 ✅ *VERIFICATION KAMYAB!* 」───╮',
        `│ 📱 *Account*: ${res.phone}`,
        '│ 🛡️ *Status* : Verified & Registered',
        '╰────────────────────────────────────╯',
        '_Aap ka account kamyabi se verify ho gaya hai!_'
      ].join('\n'))
    }

    const targetNum = (args[0] || '').trim()
    const res = await waotp.sendVerificationCode(sock, sender, targetNum, msg)
    if (!res.ok) return reply('❌ ' + res.error)

    return reply([
      '╭───「 📲 *VERIFICATION CODE BHEJ DIYA GAYA!* 」───╮',
      `│ ✅ Aap ka *6-digit verification code* aap ke WhatsApp (*${res.phone}*) par bhej diya gaya hai.`,
      '│ 🔔 Apne mobile phone ka *WhatsApp Notification / Inbox* check karein.',
      `│ ⏱️ Code *${res.expiresInMin} minute* tak valid hai.`,
      '├──────────────────────────────────────────────────┤',
      '│ Code receive karne ke baad bot mein enter karein:',
      `│ ▸ *${p}verifyotp <CODE>*`,
      '╰──────────────────────────────────────────────────╯'
    ].join('\n'))
  }
}
