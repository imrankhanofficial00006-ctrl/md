// cr: Abdul MD
const { getUser, save, rp, cooldown, duration } = require('../../lib/game')
module.exports = {
  name: 'bunga', command: ['bunga', 'interest', 'bungabank'], category: 'game', emoji: '🏦', desc: 'Klaim Flower bank Daily 1% (Max Rp100.000)', usage: '',
  run: async ({ sender, reply }) => {
    const u = getUser(sender)
    if (u.bank < 10000) return reply('Balance bankmu Min Rp10.000 ke liye mila Flower. Deposit karein pehle ke sath .deposit')
    const left = cooldown(u, 'lastBunga', 24 * 3600e3)
    if (left) return reply(`🏦 Flower ho chuka diklaim. Dobara mein *${duration(left)}*.`)
    const b = Math.min(100000, Math.floor(u.bank * 0.01)); u.bank += b; u.lastBunga = Date.now(); save()
    await reply(`🏦 *FLOWER BANK*\n\n▬ *Flower 1%:* +${rp(b)}\n▬ *Balance bank:* ${rp(u.bank)}`)
  }
}
