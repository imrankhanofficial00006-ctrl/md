// cr: Abdul MD
// Tool data & text: aadad-o-shumar number, bandingkan text, urutkan/Random Row, delete karein duplikat Row, talash karein-badlein massal
const kit = require('../../lib/kit')
const { panel, num } = require('../../lib/uitext')
const { getQuotedText } = require('../../lib/utils')

const bad = (m) => Object.assign(new Error('arg'), { userMessage: m })
const body = (c) => kit.rest(c.body).trim() || getQuotedText(c.msg) || ''
const lines = (c) => {
  const t = (kit.rest(c.body) || '').replace(/^[ \t]+/, '') || getQuotedText(c.msg) || ''
  const l = t.split(/\r?\n/).map((s) => s.replace(/\s+$/, '')).filter((s) => s.trim())
  if (!l.length) throw bad(`Likhein kuch Row text (ek item per Row), ya reply karein paigham contains list.\nMisaal:\n${c.prefix}${c.command} apel\njeruk\nanggur`)
  return l
}
const nums = (t) => (t.match(/-?\d+(?:[.,]\d+)?/g) || []).map((x) => Number(x.replace(',', '.'))).filter(Number.isFinite)

const specs = {
  statangka: { desc: 'Aadad-o-shumar Complete se deretan number (average, median, modus, simpangan baku, kuartil)', usage: '<number dipisah spasi/koma/baris>', example: '80 75 90 60 85', args: true, run: async (c) => {
    const a = nums(body(c))
    if (a.length < 2) throw bad('Enter karein Min 2 Number.')
    const s = [...a].sort((x, y) => x - y)
    const n = s.length
    const sum = s.reduce((p, q) => p + q, 0)
    const mean = sum / n
    const q = (p) => { const i = (n - 1) * p; const lo = Math.floor(i); return s[lo] + (s[Math.ceil(i)] - s[lo]) * (i - lo) }
    const cnt = new Map(); s.forEach((v) => cnt.set(v, (cnt.get(v) || 0) + 1))
    const mx = Math.max(...cnt.values())
    const mode = mx > 1 ? [...cnt].filter(([, v]) => v === mx).map(([k]) => num(k, 2)).join(', ') : 'maujood nahi hai'
    const varp = s.reduce((p, v) => p + (v - mean) ** 2, 0)
    return panel('STATS NUMBER', [
      { head: '📊 *SUMMARY*', lines: [`Amount data : ${n}`, `Total : ${num(sum, 2)}`, `Average : *${num(mean, 2)}*`, `Median : *${num(q(0.5), 2)}*`, `Modus : ${mode}`] },
      { head: '📐 *SEBARAN*', lines: [`Min : ${num(s[0], 2)}`, `Q1 : ${num(q(0.25), 2)}`, `Q3 : ${num(q(0.75), 2)}`, `Max : ${num(s[n - 1], 2)}`, `Rentang : ${num(s[n - 1] - s[0], 2)}`, `Simpangan baku (populasi) : ${num(Math.sqrt(varp / n), 3)}`, `Simpangan baku (sampel) : ${num(Math.sqrt(varp / (n - 1)), 3)}`] }
    ], { tip: 'Use karein .grafik ke liye memvisualisasikan data.' })
  } },
  banding: { desc: 'Bandingkan dua text per Row (kahan jo added/delete kiya gaya). Pisahkan dua text ke sath Row contains ---', usage: '<teks lama>\\n---\\n<teks baru>', example: 'a\\nb\\n---\\na\\nc', args: true, run: async (c) => {
    const t = body(c)
    const [x, y] = t.split(/\r?\n\s*-{3,}\s*\r?\n/)
    if (y === undefined) throw bad('Pisahkan dua Text ke sath ek Row contains ---')
    const A = x.split(/\r?\n/); const B = y.split(/\r?\n/)
    const m = A.length; const n = B.length
    if (m * n > 4e6) throw bad('Text bohot lamba hai ke liye dibandingkan.')
    const L = Array.from({ length: m + 1 }, () => new Uint16Array(n + 1))
    for (let i = m - 1; i >= 0; i--) for (let j = n - 1; j >= 0; j--) L[i][j] = A[i] === B[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1])
    const out = []; let i = 0; let j = 0; let add = 0; let del = 0; let same = 0
    while (i < m && j < n) {
      if (A[i] === B[j]) { out.push(`   ${A[i]}`); same++; i++; j++ } else if (L[i + 1][j] >= L[i][j + 1]) { out.push(`➖ ${A[i]}`); del++; i++ } else { out.push(`➕ ${B[j]}`); add++; j++ }
    }
    while (i < m) { out.push(`➖ ${A[i++]}`); del++ }
    while (j < n) { out.push(`➕ ${B[j++]}`); add++ }
    if (!add && !del) return '✅ Doosra Text identik.'
    return panel('COMPARISON TEXT', [{ head: '📈 *SUMMARY*', lines: [`Added : ${add} Row`, `Delete kiya gaya : ${del} Row`, `Sama : ${same} Row`] }, { head: '📝 *CHANGE*', lines: out.slice(0, 80), plain: true }])
  } },
  sortir: { desc: 'Urutkan Row Text A-Z (add karein "desc" ke liye terbalik, "Number" ke liye urut numerik)', usage: '[desc] [Number]\\n<baris-baris>', example: 'angka\\n10\\n2\\n33', args: true, run: async (c) => {
    const first = (kit.rest(c.body).split(/\r?\n/)[0] || '').toLowerCase()
    const opt = first.split(/\s+/).filter((w) => ['desc', 'angka'].includes(w))
    const onlyOpt = first.trim() && first.split(/\s+/).every((w) => ['desc', 'angka'].includes(w))
    let l = onlyOpt ? kit.rest(c.body).split(/\r?\n/).slice(1).filter((s) => s.trim()) : null
    if (!l || !l.length) l = lines(c)
    const num1 = (s) => parseFloat((s.match(/-?\d+(?:[.,]\d+)?/) || ['0'])[0].replace(',', '.'))
    l.sort(opt.includes('angka') ? (a, b) => num1(a) - num1(b) : (a, b) => a.localeCompare(b, 'id', { sensitivity: 'base', numeric: true }))
    if (opt.includes('desc')) l.reverse()
    return `🔢 *${l.length} Row diurutkan*\n\n${l.join('\n')}`
  } },
  hapusdupe: { desc: 'Delete karein Row ganda se list (order asli dipertahankan)', usage: '<baris-baris>', example: 'a\\nb\\na', args: true, run: async (c) => {
    const l = lines(c); const seen = new Set(); const r = []
    for (const s of l) { const k = s.trim().toLowerCase(); if (!seen.has(k)) { seen.add(k); r.push(s) } }
    return `🧹 *${l.length - r.length} duplikat delete kiya gaya* (${l.length} → ${r.length})\n\n${r.join('\n')}`
  } },
  nomorbaris: { desc: 'Dein number par har Row', usage: '<baris-baris>', example: 'a\\nb', args: true, run: async (c) => lines(c).map((s, i) => `${i + 1}. ${s}`).join('\n') },
  gantiteks: { desc: 'Talash karein & badlein massal par text (nahi peka Letter bada/chota)', usage: '<cari> => <ganti>\\n<teks>', example: 'Cat => Dog\\nSaya pasand Cat', args: true, run: async (c) => {
    const t = kit.rest(c.body)
    const m = t.match(/^\s*(.+?)\s*=>\s*(.*)\r?\n([\s\S]+)$/)
    if (!m) throw bad('Format: <cari> => <ganti> phir Text mein Row agla / Next.')
    const esc = m[1].replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    let k = 0
    const out = m[3].replace(new RegExp(esc, 'gi'), () => { k++; return m[2] })
    return `🔁 *${k} penggantian*\n\n${out}`
  } }
}

module.exports = kit.multi({ name: 'datakit', category: 'tools', emoji: '🗂️', desc: 'Aadad-o-shumar number, bandingkan text, urut/Random/clean karein list, talash karein-badlein massal', specs })
