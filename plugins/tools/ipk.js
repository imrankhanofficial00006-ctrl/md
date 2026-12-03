// cr: Abdul MD
// .ipk — calculate karein IP semester & IPK kumulatif
const { panel, num, parseNum } = require('../../lib/uitext')

// Scale 4.0 jo General istemal hota hai Campus Indonesia mein
const POINT = { A: 4, 'A-': 3.7, 'B+': 3.3, B: 3, 'B-': 2.7, 'C+': 2.3, C: 2, 'C-': 1.7, D: 1, E: 0 }

function parse(args) {
  const items = []
  let prev = null
  for (let i = 0; i < args.length; i++) {
    const t = String(args[i])
    let m = t.match(/^(?:lama|ipk)[=:]([\d.,]+)[/:](\d+(?:[.,]\d+)?)$/i)
    if (m) {
      prev = { ipk: parseNum(m[1]), sks: parseNum(m[2]) }
      continue
    }
    // "A3", "B+:4", "A-x3"
    m = t.match(/^([a-e])([+-])?[:=*x/]?(\d+(?:[.,]\d+)?)$/i)
    if (m) {
      const g = (m[1] + (m[2] || '')).toUpperCase()
      if (!(g in POINT)) return { error: `Score "${g}" nahi known` }
      items.push({ g, sks: parseNum(m[3]) })
      continue
    }
    // "A" phir "3" ke taur par dua argumen Separate
    m = t.match(/^([a-e])([+-])?$/i)
    if (m && args[i + 1] && /^\d+([.,]\d+)?$/.test(args[i + 1])) {
      const g = (m[1] + (m[2] || '')).toUpperCase()
      if (!(g in POINT)) return { error: `Score "${g}" nahi known` }
      items.push({ g, sks: parseNum(args[++i]) })
      continue
    }
    return { error: `Nahi samajh gaya "${t}"` }
  }
  return { items, prev }
}

module.exports = {
  name: 'ipk',
  command: ['ipk', 'hitungipk', 'ipsemester'],
  category: 'tools',
  emoji: '🎓',
  desc: 'Calculate karein IP semester & IPK se score Letter aur SKS',
  usage: '<nilai><sks> ... [purana=<ipk>/<sks>]',
  run: async ({ args, prefix, reply }) => {
    const help = () =>
      reply(
        panel(
          'CALCULATE KAREIN IPK',
          [
            { head: '📖 *USE KARNE KA TAREEQA*', lines: [`${prefix}ipk A3 B+3 A-2 C4`, `${prefix}ipk A 3 B 3 C 2 (ijazat dipisah spasi)`, `${prefix}ipk A3 B3 purana=3.5/40  (IPK kumulatif)`], },
            { head: '📊 *SCALE SCORE*', lines: ['A=4 • A-=3,7 • B+=3,3 • B=3 • B-=2,7', 'C+=2,3 • C=2 • C-=1,7 • D=1 • E=0'] }
          ],
          { tip: '💡 Scale har Campus sakta different. Ye scale 4.0 jo sab se General.' }
        )
      )
    if (!args.length) return help()
    const { items, prev, error } = parse(args)
    if (error) return reply(`${error}.\nMisaal: ${prefix}ipk A3 B+3 C2`)
    if (!items.length || items.length > 30) return help()
    if (items.some((x) => !(x.sks > 0 && x.sks <= 24))) return reply('SKS har Eye kuliah zaroori hai darmiyan 1 pahunch gaya 24.')
    if (prev && !(prev.ipk >= 0 && prev.ipk <= 4 && prev.sks > 0)) return reply('Format IPK purana ghalat. Misaal: purana=3.5/40 (IPK 3,5 se 40 SKS).')

    const sks = items.reduce((a, x) => a + x.sks, 0)
    const mutu = items.reduce((a, x) => a + POINT[x.g] * x.sks, 0)
    const ip = mutu / sks
    const sections = [
      { head: '📚 *EYE KULIAH*', lines: items.map((x, i) => `${i + 1}. Score ${x.g} (${num(POINT[x.g], 1)}) × ${num(x.sks, 1)} SKS = ${num(POINT[x.g] * x.sks, 1)}`) },
      { head: '🎯 *RESULT SEMESTER*', lines: [`Total SKS : ${num(sks, 1)}`, `Total mutu : ${num(mutu, 2)}`, `*IP Semester : ${num(ip, 2)}*`] }
    ]
    if (prev) {
      const tot = prev.sks + sks
      const cum = (prev.ipk * prev.sks + mutu) / tot
      sections.push({ head: '🏆 *IPK KUMULATIF*', lines: [`IPK purana : ${num(prev.ipk, 2)} (${num(prev.sks, 1)} SKS)`, `Total SKS : ${num(tot, 1)}`, `*IPK abhi : ${num(cum, 2)}*`] })
    }
    await reply(panel('RESULT IPK', sections, { tip: '💡 Result dibulatkan 2 Decimal. Check karein kebijakan pembulatan kampusmu.' }))
  }
}
