// cr: Abdul MD
const { getUser, save, rp, rand, cooldown, duration } = require('../../lib/game')
module.exports = {
  name: 'hourly', command: ['hourly', 'perjam', 'jam2'], category: 'game', emoji: '⏰', desc: 'Klaim bonus chota har ghanta', usage: '',
  run: async ({ sender, reply }) => {
    const u = getUser(sender)
    const left = cooldown(u, 'lastHourly', 3600e3)
    if (left) return reply(`⏰ Bonus ghanta ye ho chuka taken. Dobara mein *${duration(left)}*.`)
    const m = rand(3000, 9000); u.money += m; u.exp += 300; u.lastHourly = Date.now(); save()
    await reply(`⏰ *BONUS PER Ghanta*\n\n▬ *Paise:* +${rp(m)}\n▬ *EXP:* +300\n▬ *Balance:* ${rp(u.money)}`)
  }
}
