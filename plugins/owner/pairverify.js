// cr: Abdul MD
// plugins/owner/pairverify.js — Owner controls for Pre-Use Pair Number Verification
'use strict'

const pairverify = require('../../lib/pairverify.js')
const config = require('../../config.js')

module.exports = {
  name: 'pairverify',
  command: ['verifylist', 'verifyuser', 'unverifyuser', 'verifytoggle'],
  category: 'owner',
  owner: true,
  emoji: '🔐',
  desc: 'Paired users ke number verification system ko manage karein (Owner Only)',
  usage: '<number | on/off>',
  run: async ({ command, text, reply, prefix }) => {
    const p = prefix || config.prefix || '.'
    const cmd = String(command || '').toLowerCase()
    const arg = String(text || '').trim()

    if (cmd === 'verifytoggle') {
      if (/^(on|enable|1|true)$/i.test(arg)) {
        pairverify.setEnabled(true)
        return reply('✅ *Pair Number Verification* ab *ON* hai. Har naye paired user ko bot use karne se pehle number verify karna hoga.')
      }
      if (/^(off|disable|0|false)$/i.test(arg)) {
        pairverify.setEnabled(false)
        return reply('⚠️ *Pair Number Verification* ab *OFF* hai. Paired users baghair verification ke bot use kar sakte hain.')
      }
      return reply(`🔐 Pair Verification status: *${pairverify.isEnabled() ? 'ON' : 'OFF'}*\nUsage: *${p}verifytoggle on* | *${p}verifytoggle off*`)
    }

    if (cmd === 'verifyuser') {
      const digits = config.toDigits(arg)
      if (!digits || digits.length < 10 || digits.length > 15) {
        return reply(`Number likhein.\nMisaal: *${p}verifyuser 923XXXXXXXXX*`)
      }
      pairverify.markVerified(digits, { by: 'owner_manual' })
      return reply(`✅ *+${digits}* ko manually verify kar diya gaya hai. Ab ye user bot use kar sakta hai.`)
    }

    if (cmd === 'unverifyuser') {
      const digits = config.toDigits(arg)
      if (!digits || digits.length < 10 || digits.length > 15) {
        return reply(`Number likhein.\nMisaal: *${p}unverifyuser 923XXXXXXXXX*`)
      }
      const removed = pairverify.unverify(digits)
      return reply(removed
        ? `🔒 *+${digits}* ki verification hata di gayi hai. Ab dobara verify karna hoga.`
        : `ℹ️ *+${digits}* verified list mein nahi tha.`)
    }

    // verifylist
    const st = pairverify.listStats()
    const verLines = st.verified.slice(0, 20).map((u, i) => `│ ${i + 1}. +${u.phone} (${u.by})`)
    const penLines = st.pending.slice(0, 15).map((u, i) => `│ ${i + 1}. +${u.phone} (Server ${u.serverId})`)
    return reply([
      '╭───「 🔐 *PAIR VERIFICATION STATUS* 」───╮',
      `│ ▸ *System*   : ${st.enabled ? '🟢 ON' : '🔴 OFF'}`,
      `│ ▸ *Owner*    : +${st.ownerNumber}`,
      `│ ▸ *Link*     : ${st.verifyLink}`,
      `│ ▸ *Verified* : ${st.verifiedCount}`,
      `│ ▸ *Pending*  : ${st.pendingCount}`,
      '├───────────────────────────────────────┤',
      '│ ✅ *Verified Users:*',
      ...(verLines.length ? verLines : ['│ _Koi verified user nahi_']),
      '├───────────────────────────────────────┤',
      '│ ⏳ *Pending Verification:*',
      ...(penLines.length ? penLines : ['│ _Koi pending user nahi_']),
      '├───────────────────────────────────────┤',
      `│ • *${p}verifyuser 923XXXXXXXXX*`,
      `│ • *${p}unverifyuser 923XXXXXXXXX*`,
      `│ • *${p}verifytoggle on/off*`,
      '╰───────────────────────────────────────╯'
    ].join('\n'))
  }
}
