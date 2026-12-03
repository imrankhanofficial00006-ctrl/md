// cr: Abdul MD
// Offline Password Strength & Base64 Tool
'use strict'

module.exports = {
  name: 'passcheck',
  command: ['passcheck', 'base64pro'],
  category: 'tools',
  emoji: '🔐',
  plain: true,
  desc: 'Password ki mazbooti check karein (.passcheck) ya Base64 Encode/Decode karein (.base64pro)',
  usage: '<text>',
  run: async ({ command, args, text, prefix, reply }) => {
    const p = prefix || '.'
    if (command === 'base64pro') {
      const mode = (args[0] || '').toLowerCase()
      const payload = args.slice(1).join(' ').trim()
      if (!['enc', 'dec'].includes(mode) || !payload) {
        return reply(`⚠️ Format:\n• Encode: \`${p}base64pro enc Hello Abdul\`\n• Decode: \`${p}base64pro dec SGVsbG8=\``)
      }
      const out = mode === 'enc'
        ? Buffer.from(payload, 'utf8').toString('base64')
        : Buffer.from(payload, 'base64').toString('utf8')
      return reply(`🔐 *Base64 ${mode === 'enc' ? 'Encoded' : 'Decoded'}:*\n\`${out}\``)
    }

    const pw = (text || '').trim()
    if (!pw) return reply(`⚠️ Password likhein.\n*Example:* \`${p}passcheck MyP@ss2026!\``)
    let score = 0
    if (pw.length >= 8) score += 20
    if (pw.length >= 12) score += 20
    if (/[A-Z]/.test(pw)) score += 15
    if (/[a-z]/.test(pw)) score += 15
    if (/[0-9]/.test(pw)) score += 15
    if (/[^A-Za-z0-9]/.test(pw)) score += 15
    const label = score >= 85 ? '🛡️ Very Strong' : score >= 60 ? '✅ Good' : score >= 40 ? '⚠️ Medium' : '🔴 Weak'
    return reply([
      '╭───「 🔐 *PASSWORD STRENGTH* 」───╮',
      `│ 📏 *Length :* ${pw.length} chars`,
      `│ 📊 *Score  :* ${score} / 100`,
      `│ 🏆 *Rating :* *${label}*`,
      '╰─────────────────────────────────╯'
    ].join('\n'))
  }
}
