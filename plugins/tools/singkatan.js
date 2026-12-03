// cr: Abdul MD
// .singkatan — kepanjangan singkatan General Indonesia
const { SINGKATAN } = require('../../lib/data/singkatan')
const { find } = require('../../lib/lookup')
const { panel } = require('../../lib/uitext')

module.exports = {
  name: 'singkatan',
  command: ['singkatan', 'kepanjangan'],
  category: 'tools',
  emoji: '🔠',
  desc: 'Kepanjangan singkatan General (KTP, BPJS, UMKM, wagera.)',
  usage: '<singkatan>',
  run: async ({ args, prefix, reply }) => {
    const q = args.join(' ').trim()
    if (!q) return reply(panel('SINGKATAN', [{ head: '📖 *USE KARNE KA TAREEQA*', lines: [`${prefix}singkatan KTP`, `${prefix}singkatan bpjs`, `${prefix}singkatan pajak  (talash karein di kepanjangan)`] }], { tip: `💡 ${SINGKATAN.length} singkatan Available.` }))
    const r = find(SINGKATAN, q, (x) => [x.s])
    if (r.exact) return reply(panel('SINGKATAN', [{ head: `🔠 *${r.exact.s}*`, lines: [r.exact.k], plain: true }]))
    if (r.partial.length) return reply(panel('SINGKATAN', [{ head: `🔎 *"${q}"* • ${r.partial.length} cocok`, lines: r.partial.slice(0, 15).map((x) => `${x.s} = ${x.k}`) }]))
    // talash karein di kepanjangan
    const byText = SINGKATAN.filter((x) => x.k.toLowerCase().includes(q.toLowerCase()))
    if (byText.length) return reply(panel('SINGKATAN', [{ head: `🔎 *"${q}"* • ${byText.length} cocok`, lines: byText.slice(0, 15).map((x) => `${x.s} = ${x.k}`) }]))
    await reply(`"${q}" nahi maujood hai di data (${SINGKATAN.length} singkatan).`)
  }
}
