// cr: Abdul MD
const { num } = require('../../lib/fx')
module.exports = {
  name: 'pythagoras', command: ['pythagoras', 'phytagoras', 'sisimiring'], category: 'tools', emoji: '📏', desc: 'Teorema Pythagoras: fill karein 2 Side, empty karein jo searched ke sath ?', usage: '<a> <b> <c> (ek filled ?)',
  run: async ({ args, prefix, reply }) => {
    if (args.length !== 3 || args.filter((x) => x === '?').length !== 1) return reply(`Misaal: ${prefix}pythagoras 3 4 ? (talash karein Side tilted c)\nMisaal: ${prefix}pythagoras 3 ? 5 (talash karein Side b)`)
    const v = args.map((x) => (x === '?' ? null : Number(x.replace(',', '.'))))
    if (v.some((x) => x !== null && !(x > 0))) return reply('Side zaroori hai number positif.')
    const [a, b, c] = v
    let res, w
    if (c === null) { res = Math.hypot(a, b); w = 'c (Side tilted)' } else { const o = a === null ? b : a; if (c <= o) return reply('Side tilted zaroori hai zyada lamba se Side doosra.'); res = Math.sqrt(c * c - o * o); w = a === null ? 'a' : 'b' }
    await reply(`📏 *PYTHAGORAS*\n\n▬ *Formula:* a² + b² = c²\n▬ *Searched:* ${w}\n▬ *Nateeja:* ${num(res, 4)}`)
  }
}
