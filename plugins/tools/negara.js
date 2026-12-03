// cr: Abdul MD
// .negara — info Country | .kodetelp — talash karein Country se code Phone
const { NEGARA } = require('../../lib/data/negara')
const { find } = require('../../lib/lookup')
const { panel } = require('../../lib/uitext')

const card = (n) =>
  panel('INFO COUNTRY', [{ head: `🌍 *${n.id.toUpperCase()}*`, lines: [`Naam English : ${n.en}`, `Ibukota : ${n.ibukota}`, `Eye paise : ${n.uang}`, `Code Phone : +${n.kode}`, `Benua : ${n.benua}`] }])

module.exports = {
  name: 'negara',
  command: ['negara', 'kodetelp'],
  category: 'tools',
  emoji: '🌍',
  desc: 'Info Country (ibukota, Eye paise, code Phone) & talash karein se code Phone',
  usage: '<naam negara> | kodetelp <kode>',
  run: async ({ command, args, prefix, reply }) => {
    const q = args.join(' ').trim()

    if (command === 'kodetelp') {
      const code = q.replace(/^\+/, '').replace(/\D/g, '')
      if (!code) return reply(`Misaal: ${prefix}kodetelp 62  ya  ${prefix}kodetelp +81`)
      const hit = NEGARA.filter((n) => n.kode === code)
      if (!hit.length) return reply(`Code +${code} nahi maujood hai di data. Misaal: ${prefix}kodetelp 62`)
      return reply(panel('CODE PHONE', [{ head: `📞 *+${code}*`, lines: hit.map((n) => `${n.id} (${n.ibukota})`) }]))
    }

    if (!q) {
      return reply(
        panel('INFO COUNTRY', [{ head: '📖 *USE KARNE KA TAREEQA*', lines: [`${prefix}Country Japan`, `${prefix}Country germany (naam English bhi sakta hai)`, `${prefix}Country asia (list Country per benua)`] }], { tip: `💡 ${NEGARA.length} Country Available. Talash karein se code: ${prefix}kodetelp 62` })
      )
    }
    // list per benua
    const bn = NEGARA.filter((n) => n.benua.toLowerCase().replace(/\s/g, '') === q.toLowerCase().replace(/\s/g, ''))
    if (bn.length) return reply(panel(`COUNTRY ${bn[0].benua.toUpperCase()}`, [{ head: `🌍 *${bn.length} NEGARA*`, lines: [bn.map((n) => n.id).join(', ')], plain: true }]))

    const r = find(NEGARA, q, (n) => [n.id, n.en])
    if (r.exact) return reply(card(r.exact))
    if (r.partial.length) return reply(`Meaning aap:\n${r.partial.slice(0, 8).map((n) => `• ${n.id}`).join('\n')}`)
    await reply(`Country "${q}" nahi maujood hai di data (${NEGARA.length} Country). Koshish karein naam doosra ya ${prefix}Country asia.`)
  }
}
