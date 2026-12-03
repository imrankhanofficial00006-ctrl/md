// cr: Abdul MD
// .rumus — Collection Formula Math, Physics, Chemistry
const { RUMUS } = require('../../lib/data/rumus')
const { find } = require('../../lib/lookup')
const { panel } = require('../../lib/uitext')

module.exports = {
  name: 'rumus',
  command: ['rumus', 'formula'],
  category: 'tools',
  emoji: '📐',
  desc: 'Collection Formula Math, Physics, aur Chemistry',
  usage: '[naam Formula | category]',
  run: async ({ args, prefix, reply }) => {
    const q = args.join(' ').trim()
    const cats = [...new Set(RUMUS.map((r) => r.kategori))]
    if (!q) {
      return reply(panel('COLLECTION FORMULA', cats.map((c) => ({ head: `📐 *${c.toUpperCase()}*`, lines: [RUMUS.filter((r) => r.kategori === c).map((r) => r.k).join(', ')], plain: true })), { tip: `💡 ${RUMUS.length} Formula. Misaal: ${prefix}Formula circle • ${prefix}Formula Physics` }))
    }
    const cat = cats.find((c) => c.toLowerCase().replace(/\s/g, '') === q.toLowerCase().replace(/\s/g, ''))
    if (cat) return reply(panel(cat.toUpperCase(), [{ head: `📐 *${RUMUS.filter((r) => r.kategori === cat).length} RUMUS*`, lines: RUMUS.filter((r) => r.kategori === cat).map((r) => `${r.k} — ${r.nama}`) }], { tip: `💡 Detail: ${prefix}Formula <naam>` }))
    const r = find(RUMUS, q, (x) => [x.k, x.nama])
    if (r.exact) {
      const x = r.exact
      return reply(panel('FORMULA', [{ head: `📐 *${x.nama.toUpperCase()}*`, lines: x.rumus, plain: true }, { head: '📝 *DETAILS*', lines: [x.ket, `Category : ${x.kategori}`], plain: true }]))
    }
    if (r.partial.length) return reply(`Meaning aap:\n${r.partial.slice(0, 8).map((x) => `• ${x.k} (${x.nama})`).join('\n')}`)
    await reply(`Formula "${q}" nahi mila. Type karein ${prefix}Formula ke liye list Complete.`)
  }
}
