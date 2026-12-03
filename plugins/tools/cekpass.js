// cr: Abdul MD
module.exports = {
  name: 'cekpass', command: ['cekpass', 'passstrength', 'kekuatansandi'], category: 'tools', emoji: '🛡️', desc: 'Score Power Password (processed local, nahi save hota hai)', usage: '<sandi>',
  run: async ({ sock, msg, from, text, prefix, reply }) => {
    if (!text) return reply(`Misaal: ${prefix}cekpass Kuc1ng!Oren_88\n_Sebaiknya mat typing kar rahe hain Password asli jo abhi bhi istemal hota hai._`)
    const p = text; let pool = 0
    if (/[a-z]/.test(p)) pool += 26; if (/[A-Z]/.test(p)) pool += 26; if (/\d/.test(p)) pool += 10; if (/[^\w\s]/.test(p)) pool += 32; if (/\s/.test(p)) pool += 1
    const bits = Math.round(p.length * Math.log2(Math.max(pool, 2)))
    const common = /^(password|123456|qwerty|admin|iloveyou|12345678|abc123|111111|sandi|rahasia)/i.test(p)
    const score = common ? 5 : Math.min(100, Math.round((bits / 80) * 100))
    const lvl = score < 30 ? '🔴 Weak' : score < 55 ? '🟠 Ho raha' : score < 80 ? '🟡 Strong' : '🟢 Bohot strong'
    const tips = []
    if (p.length < 12) tips.push('Use karein Min 12 Character'); if (!/[A-Z]/.test(p) || !/[a-z]/.test(p)) tips.push('Campur Letter bada & chota'); if (!/\d/.test(p)) tips.push('Add karein Number'); if (!/[^\w\s]/.test(p)) tips.push('Add karein simbol'); if (common) tips.push('Bohot zyada General / asaan guessed')
    await reply(`🛡️ *POWER PASSWORD*\n\n▬ *Lamba:* ${p.length} Character\n▬ *Entropi:* ±${bits} bit\n▬ *Evaluation:* ${lvl}\n${'▰'.repeat(Math.round(score / 8.33))}${'▱'.repeat(12 - Math.round(score / 8.33))} ${score}%\n${tips.length ? `\n💡 Suggestion:\n${tips.map((t) => `➥ ${t}`).join('\n')}` : '\n✅ Accha!'}`)
  }
}
