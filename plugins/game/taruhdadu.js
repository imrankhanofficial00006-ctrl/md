// cr: Abdul MD
const { getUser, save, rp, parseAmount, rand } = require('../../lib/game')
const FACE = ['', '⚀', '⚁', '⚂', '⚃', '⚄', '⚅']
module.exports = {
  name: 'taruhdadu', command: ['taruhdadu', 'dadubet', 'dicebet'], category: 'game', emoji: '🎲', desc: 'Guess karein Amount dua Dice: ooncha (8-12), neecha (2-6), ya 7 (x4)', usage: '<taruhan> <tinggi|rendah|7>',
  run: async ({ sender, args, prefix, reply }) => {
    const u = getUser(sender)
    const bet = parseAmount(args[0], u.money)
    const pick = (args[1] || '').toLowerCase()
    if (!bet || bet < 500 || !['tinggi', 'neecha', '7', 'tujuh'].includes(pick)) return reply(`Format: ${prefix}taruhdadu <taruhan> <tinggi|rendah|7>\nMisaal: ${prefix}taruhdadu 5000 ooncha`)
    if (bet > u.money) return reply(`Uangmu kam. Balance: ${rp(u.money)}`)
    const a = rand(1, 6), b = rand(1, 6), t = a + b
    const res = t === 7 ? '7' : t > 7 ? 'ooncha' : 'neecha'
    const mult = res === '7' ? 4 : 1
    const ok = res === (pick === 'tujuh' ? '7' : pick)
    const delta = ok ? bet * mult : -bet
    u.money += delta; u.exp += 100; save()
    await reply(`🎲 *TARUH DICE*\n\n${FACE[a]} ${FACE[b]}  →  *${t}* (${res.toUpperCase()})\n\n▬ *Pilihanmu:* ${pick}\n▬ *Nateeja:* ${ok ? `WIN +${rp(delta)}` : `LOSE -${rp(bet)}`}\n▬ *Balance:* ${rp(u.money)}`)
  }
}
