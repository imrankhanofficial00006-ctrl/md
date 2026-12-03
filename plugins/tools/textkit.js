// cr: Abdul MD
// Tool text: Letter bada/chota/unwan, snake/camel/kebab, calculate karein Word, palindrom, urutkan/unique/Random/nomori Row
const { getQuotedText } = require('../../lib/utils')
const { panel, num } = require('../../lib/uitext')

const words = (s) => s.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').split(/[^A-Za-z0-9]+/).filter(Boolean).map((w) => w.toLowerCase())
const title = (s) => s.toLowerCase().replace(/(^|[\s\-_(])(\p{L})/gu, (m, a, b) => a + b.toUpperCase())

const CMDS = {
  kapital: ['Huruf BESAR', (s) => s.toUpperCase()],
  kecil: ['huruf kecil', (s) => s.toLowerCase()],
  judul: ['Huruf Judul', title],
  snakecase: ['snake_case', (s) => words(s).join('_')],
  camelcase: ['camelCase', (s) => words(s).map((w, i) => (i ? w[0].toUpperCase() + w.slice(1) : w)).join('')],
  kebabcase: ['kebab-case', (s) => words(s).join('-')]
}
const LISTCMD = ['urutkan', 'unique', 'acakbaris', 'nomori']
const ALL = [...Object.keys(CMDS), 'hitungkata', 'wordcount', 'palindrom', ...LISTCMD]

module.exports = {
  name: 'textkit',
  command: ALL,
  category: 'tools',
  emoji: '🔤',
  desc: 'Tool text: tabdeel karein Letter, calculate karein Word, palindrom, urutkan/unique/random/nomori Row',
  usage: '<text> (ya reply paigham)',
  run: async ({ msg, command, body, prefix, reply }) => {
    let text = String(body || '').replace(/^\S+[ \t]*/, '')
    const flagDesc = command === 'urutkan' && /^-z(\s|$)/.test(text)
    if (flagDesc) text = text.replace(/^-z[ \t]*/, '')
    if (!text.trim()) text = getQuotedText(msg) || ''
    if (!text.trim()) return reply(`Likhein teksnya ya reply paigham.\nMisaal: ${prefix}${command} Salam World${command === 'urutkan' ? `\n(urut terbalik: ${prefix}urutkan -z ...)` : ''}`)
    if (text.length > 5000) return reply('Text bohot lamba hai (Max 5000 Character).')

    if (CMDS[command]) return reply(`*${CMDS[command][0]}*\n${CMDS[command][1](text)}`)

    if (command === 'hitungkata' || command === 'wordcount') {
      const w = text.trim().split(/\s+/).filter(Boolean)
      const longest = w.reduce((a, b) => (b.replace(/[^\p{L}\p{N}]/gu, '').length > a.replace(/[^\p{L}\p{N}]/gu, '').length ? b : a), '')
      return reply(
        panel('CALCULATE KAREIN WORD', [
          {
            head: '📊 *STATS*',
            lines: [
              `Word : ${num(w.length, 0)}`,
              `Character : ${num(text.length, 0)}`,
              `Character baghair spasi : ${num(text.replace(/\s/g, '').length, 0)}`,
              `Sentence : ${num((text.match(/[^.!?\n]+[.!?]+|[^.!?\n]+$/g) || []).filter((x) => x.trim()).length, 0)}`,
              `Row : ${num(text.split(/\n/).length, 0)}`,
              `Paragraph : ${num(text.split(/\n\s*\n/).filter((x) => x.trim()).length, 0)}`,
              `Word Longest : ${longest.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, '')}`,
              `Waqt read karein : ±${Math.max(1, Math.round(w.length / 200 * 60))} second`
            ]
          }
        ])
      )
    }

    if (command === 'palindrom') {
      const clean = text.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '')
      if (!clean) return reply('Nahi maujood hai Letter/number ke liye checked.')
      const rev = [...clean].reverse().join('')
      return reply(`${clean === rev ? '✅ *Palindrom!*' : '❌ *Nahi palindrom*'}\nText saaf : ${clean}\nDibalik : ${rev}`)
    }

    // ---- command berbasis Row (ya dipisah koma agar sirf ek Row)
    const hasNL = /\n/.test(text)
    const sep = hasNL ? '\n' : ','
    const items = text.split(sep).map((x) => x.trim()).filter(Boolean)
    const join = (arr) => arr.join(hasNL ? '\n' : ', ')
    if (command === 'urutkan') {
      const sorted = [...items].sort((a, b) => a.localeCompare(b, 'id', { numeric: true, sensitivity: 'base' }))
      return reply(`*Urut ${flagDesc ? 'Z-A' : 'A-Z'}* (${items.length} item)\n${join(flagDesc ? sorted.reverse() : sorted)}`)
    }
    if (command === 'unik') {
      const seen = new Set()
      const out = items.filter((x) => !seen.has(x.toLowerCase()) && seen.add(x.toLowerCase()))
      return reply(`*Baghair duplikat* (${items.length} → ${out.length} item)\n${join(out)}`)
    }
    if (command === 'acakbaris') {
      const a = [...items]
      for (let i = a.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1))
        ;[a[i], a[j]] = [a[j], a[i]]
      }
      return reply(`*Diacak* (${a.length} item)\n${join(a)}`)
    }
    // nomori
    return reply(items.map((x, i) => `${i + 1}. ${x}`).join('\n'))
  }
}
module.exports.words = words
module.exports.title = title
