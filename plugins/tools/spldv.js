// cr: Abdul MD
const { num } = require('../../lib/fx')
module.exports = {
  name: 'spldv', command: ['spldv', 'persamaanlinear', 'sistempersamaan'], category: 'tools', emoji: '🧮', desc: 'Complete karein System 2 Equation 2 variable: a1 b1 c1 a2 b2 c2', usage: '<a1> <b1> <c1> <a2> <b2> <c2>',
  run: async ({ args, prefix, reply }) => {
    const v = args.map((x) => Number(String(x).replace(',', '.')))
    if (v.length !== 6 || v.some((x) => !Number.isFinite(x))) return reply(`Shape: a1·x + b1·y = c1 aur a2·x + b2·y = c2\nMisaal: ${prefix}spldv 2 1 7 1 -1 2  (2x+y=7, x-y=2)`)
    const [a1, b1, c1, a2, b2, c2] = v
    const D = a1 * b2 - a2 * b1
    if (Math.abs(D) < 1e-12) return reply('⚠️ System nahi ke paas hai solution tunggal (sejajar ya berimpit).')
    const x = (c1 * b2 - c2 * b1) / D, y = (a1 * c2 - a2 * c1) / D
    await reply(`🧮 *SPLDV*\n\n▬ *Equation 1:* ${a1}x + ${b1}y = ${c1}\n▬ *Equation 2:* ${a2}x + ${b2}y = ${c2}\n▬ *Determinan:* ${num(D, 4)}\n\n🎯 *x =* ${num(x, 4)}\n🎯 *y =* ${num(y, 4)}`)
  }
}
