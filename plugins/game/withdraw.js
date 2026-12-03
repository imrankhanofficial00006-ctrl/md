// cr: Abdul MD
const { getUser, save, rp, parseAmount } = require('../../lib/game')

module.exports = {
  name: 'withdraw',
  command: ['withdraw', 'wd', 'tarik'],
  category: 'game',
  desc: 'Withdraw karein paise se bank',
  usage: '<jumlah|all>',
  run: async ({ sender, args, prefix, reply }) => {
    const u = getUser(sender)
    const amount = parseAmount(args[0], u.bank)
    if (!amount) return reply(`Daalein Amount.\nMisaal: ${prefix}withdraw 10000 ya ${prefix}withdraw all`)
    if (amount > u.bank) return reply(`Balance bank nahi sirf. Bank: ${rp(u.bank)}`)

    u.bank -= amount
    u.money += amount
    save()
    await reply(`Kamyab interesting ${rp(amount)} se bank.\n▬ Paise: ${rp(u.money)}\n▬ Bank: ${rp(u.bank)}`)
  }
}
