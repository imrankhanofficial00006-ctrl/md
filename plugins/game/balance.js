// cr: Abdul MD
const { getUser, rp } = require('../../lib/game')

module.exports = {
  name: 'balance',
  command: ['balance', 'bal', 'saldo', 'dompet'],
  category: 'game',
  desc: 'Check karein paise & balance bank',
  run: async ({ sender, reply }) => {
    const u = getUser(sender)
    await reply(`*WALLET*\n\n▬ *Paise:* ${rp(u.money)}\n▬ *Bank:* ${rp(u.bank)}\n▬ *Total:* ${rp(u.money + u.bank)}`)
  }
}
