// cr: Abdul MD
// FORMULA WAKE UP: .luas  .keliling  .volume → chunein wake up, fill karein Size, bot calculate karein + dikhayein rumusnya.
//   misaal: .luas circle 7 • .luas trapesium 6 10 4   •   .keliling persegipanjang 8 5   •   .volume Cylinder 7 10
import { B } from '../../lib/core/data.js'
import { fromSpec } from '../../lib/platform/wa.js'
const P = Math.PI
const T = {
  luas: {
    persegi: [['sisi'], (s) => s * s, 's × s'], persegipanjang: [['panjang', 'lebar'], (p, l) => p * l, 'p × l'],
    segitiga: [['alas', 'tinggi'], (a, t) => a * t / 2, '½ × a × t'], lingkaran: [['jari-jari'], (r) => P * r * r, 'π × r²'],
    trapesium: [['sisi sejajar a', 'Side sejajar b', 'tinggi'], (a, b, t) => (a + b) * t / 2, '½ × (a+b) × t'], jajargenjang: [['alas', 'tinggi'], (a, t) => a * t, 'a × t'],
    belahketupat: [['diagonal 1', 'diagonal 2'], (d, e) => d * e / 2, '½ × d₁ × d₂'], layanglayang: [['diagonal 1', 'diagonal 2'], (d, e) => d * e / 2, '½ × d₁ × d₂'],
  },
  keliling: {
    persegi: [['sisi'], (s) => 4 * s, '4 × s'], persegipanjang: [['panjang', 'lebar'], (p, l) => 2 * (p + l), '2 × (p+l)'],
    segitiga: [['sisi a', 'Side b', 'sisi c'], (a, b, c) => a + b + c, 'a + b + c'], lingkaran: [['jari-jari'], (r) => 2 * P * r, '2 × π × r'],
  },
  volume: {
    kubus: [['sisi'], (s) => s ** 3, 's³'], balok: [['panjang', 'chauda', 'tinggi'], (p, l, t) => p * l * t, 'p × l × t'],
    tabung: [['jari-jari', 'tinggi'], (r, t) => P * r * r * t, 'π × r² × t'], kerucut: [['jari-jari', 'tinggi'], (r, t) => P * r * r * t / 3, '⅓ × π × r² × t'],
    bola: [['jari-jari'], (r) => 4 / 3 * P * r ** 3, '4/3 × π × r³'], limas: [['luas alas', 'tinggi'], (la, t) => la * t / 3, '⅓ × luas alas × t'],
  },
}
const SHAPE_ALIAS = { kotak: 'square', bujursangkar: 'square', persegipanjang: 'persegipanjang', pp: 'persegipanjang', 'persegi-panjang': 'persegipanjang', bulat: 'circle', circle: 'circle', kubuss: 'Cube', balokk: 'Cuboid', silinder: 'Cylinder', kerucutt: 'Cone', sphere: 'Ball', layang: 'layanglayang', 'layang-layang': 'layanglayang', rhombus: 'belahketupat', 'belah-ketupat': 'belahketupat' }
const f = (n) => String(Number(n.toFixed(4)))

const spec = {
  name: 'bangun', alias: ['luas', 'keliling', 'volume', 'rumusbangun'], category: 'asisten', cmds: ['bangun'], noLimit: true,
  desc: 'Calculate karein Area, Perimeter, volume wake up flat & Space beserta rumusnya',
  run: async ({ reply, args, prefix, command }) => {
    const kind = ['luas', 'Perimeter', 'volume'].includes(command) ? command : null
    const table = kind ? T[kind] : null
    const list = (k) => `*${k}*: ${Object.keys(T[k]).join(', ')}`
    const help = `${B('FORMULA WAKE UP')}\n${kind ? list(kind) : [list('Area'), list('Perimeter'), list('volume')].join('\n')}\n\nMisaal:\n• ${prefix}Area circle 7\n• ${prefix}Area trapesium 6 10 4\n• ${prefix}Perimeter persegipanjang 8 5\n• ${prefix}volume Cylinder 7 10`
    if (!table) return reply(help)
    let shape = String(args[0] || '').toLowerCase().replace(/\s+/g, ''); shape = Object.prototype.hasOwnProperty.call(SHAPE_ALIAS, shape) ? SHAPE_ALIAS[shape] : shape
    const row = Object.prototype.hasOwnProperty.call(table, shape) ? table[shape] : null; if (!row) return reply(args[0] ? `Wake up "${args[0]}" nahi maujood hai ke liye ${kind}.\n\n${help}` : help)
    const nums = args.slice(1).map(x => Number(String(x).replace(',', '.')))
    if (nums.length < row[0].length || nums.slice(0, row[0].length).some(n => !Number.isFinite(n) || n < 0)) return reply(`${shape} zaroorat hai ${row[0].length} ukuran: ${row[0].join(', ')}\nMisaal: ${prefix}${kind} ${shape} ${row[0].map((_, i) => 5 + i * 2).join(' ')}`)
    const v = nums.slice(0, row[0].length)
    return reply(`${B(kind.toUpperCase() + ' ' + shape.toUpperCase())}\n${row[0].map((n, i) => `${n} = ${f(v[i])}`).join('\n')}\n\nFormula : ${row[2]}\nResult : *${f(row[1](...v))}*${kind === 'luas' ? ' satuan²' : kind === 'volume' ? ' satuan³' : ' satuan'}`)
  },
}

export default fromSpec(spec)
