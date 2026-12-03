// cr: Abdul MD
const { rp, num } = require('../../lib/fx')
const { parseMoney } = require('../../lib/uitext')
module.exports = {
  name: 'bep', command: ['bep', 'titikimpas', 'breakeven'], category: 'tools', emoji: '⚖️', desc: 'Dot impas effort: Fee Fixed, bechne ki qeemat/unit, Fee variable/unit', usage: '<biaya tetap> <bechne ki qeemat> <biaya variabel>',
  run: async ({ args, prefix, reply }) => {
    const [f, p, v] = args.map(parseMoney)
    if (![f, p, v].every((x) => x !== null) || p <= v) return reply(`Misaal: ${prefix}bep 5jt 25rb 15rb\n(Bechne ki qeemat zaroori hai zyada bada se Fee variable)`)
    const q = Math.ceil(f / (p - v))
    await reply(`⚖️ *BREAK EVEN POINT*\n\n▬ *Fee Fixed:* ${rp(f)}\n▬ *Bechne ki qeemat / unit:* ${rp(p)}\n▬ *Fee variable / unit:* ${rp(v)}\n▬ *Margin / unit:* ${rp(p - v)} (${num(((p - v) / p) * 100, 1)}%)\n\n🎯 *BEP:* ${num(q, 0)} unit\n💰 *BEP (rupiah):* ${rp(q * p)}`)
  }
}
