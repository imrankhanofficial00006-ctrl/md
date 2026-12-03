// cr: Abdul MD
// Package tasveer lanjutan: HD, scan Document, pas Photo, delete karein Color latar, sketsa, Cartoon, watermark, Card ucapan
const kit = require('../../lib/kit')
const io = require('../../lib/imgops')

const stamp = () => Date.now().toString(36)
const bad = (m) => Object.assign(new Error('arg'), { userMessage: m })

const specs = {
  hd: { desc: 'Jernihkan & perbesar Photo buram (peningkatan local, bheja gaya ke taur par file quality bhara hua)', needs: 'image', heavy: true, run: async (c, m) => {
    const r = await io.hd(m.buffer)
    return { document: r.buffer, mimetype: 'image/jpeg', fileName: `hd-${stamp()}.jpg`, caption: `✅ Photo dipertajam${r.scale > 1 ? ` & diperbesar ${r.scale.toFixed(1)}x` : ''} → ${r.w}×${r.h}px\n\n_Catatan: ye peningkatan local (ketajaman, kontras, detail), nahi hai rekonstruksi AI. Photo jo bohat buram nahi sakta hai dipulihkan bhara hua._` }
  } },
  scan: { desc: 'Tabdeel karein Photo Document/Paper toh nateeja scan saaf (Shadow missing, text clear)', needs: 'image', heavy: true, run: async (c, m) => ({ document: await io.scan(m.buffer, false), mimetype: 'image/jpeg', fileName: `scan-${stamp()}.jpg`, caption: '📄 Nateeja scan. Chahte hain Black-White tegas? Istemal karein .scanbw' }) },
  scanbw: { desc: 'Scan Document mode Black-White tegas (hemat Ink, cocok ke liye text)', needs: 'image', heavy: true, run: async (c, m) => ({ document: await io.scan(m.buffer, true), mimetype: 'image/jpeg', fileName: `scanbw-${stamp()}.jpg`, caption: '📄 Nateeja scan Black-White' }) },
  hapuswarna: { desc: 'Delete karein latar/Color toh transparan (automatic se tepi, ya Color khaas)', usage: '[Color|auto] [toleransi 5-60]', example: 'White 20', needs: 'image', heavy: true, run: async (c, m) => {
    const w = (c.args[0] || 'auto').toLowerCase()
    let hex = null
    if (w !== 'auto') {
      hex = io.parseColor(w)
      if (!hex) throw bad('Color nahi recognized. Use karein Name (White, Green, Blue…), hex jaise #00ff00, ya "auto".')
    }
    const tol = kit.numArg(c.args[1], 22, 5, 60)
    return { document: await io.removeColor(m.buffer, hex, tol), mimetype: 'image/png', fileName: `transparan-${stamp()}.png`, caption: `✅ Latar ${hex ? hex : 'automatic'} delete kiya gaya (toleransi ${tol}%).\nAbhi nahi saaf? Raise karein toleransi, misaal: .hapuswarna ${hex || 'auto'} 35` }
  } },
  pasfoto: { desc: 'Banayein pas Photo 2x3 / 3x4 / 4x6 + lembar cetak 10x15 cm (300 dpi), latar sakta hai change kiya ja sakta hai', usage: '[2x3|3x4|4x6] [Color latar]', example: '3x4 Red', needs: 'image', heavy: true, run: async (c, m) => {
    const size = (c.args[0] || '3x4').toLowerCase().replace(/[*×]/g, 'x')
    if (!io.PAS[size]) throw bad('Size Available: 2x3, 3x4, 4x6')
    const bg = c.args[1] ? io.parseColor(c.args[1]) : null
    if (c.args[1] && !bg) throw bad('Color latar nahi recognized. Example: Red, Blue, White, #cc0000')
    const r = await io.pasfoto(m.buffer, size, bg)
    return { documents: [
      { buffer: r.sheet, mime: 'image/jpeg', name: `pasfoto-${size}-lembar.jpg`, caption: `🪪 Pas Photo ${size} cm • ${r.copies} lembar mein Paper 10x15 cm (300 dpi, Ready cetak)${bg ? `\nLatar: ${bg}` : ''}\n_Pastikan Face menghadap samne & latar polos agar nateeja neat._` },
      { buffer: r.single, mime: 'image/jpeg', name: `pasfoto-${size}.jpg`, caption: `Satuan ${r.px[0]}×${r.px[1]}px` }
    ] }
  } },
  sketsa: { desc: 'Tabdeel karein Photo toh sketsa Pencil', needs: 'image', heavy: true, run: async (c, m) => ({ image: await io.sketch(m.buffer), caption: '✏️ Sketsa Pencil' }) },
  kartun: { desc: 'Tabdeel karein Photo toh gaya Cartoon/ilustrasi', needs: 'image', heavy: true, run: async (c, m) => ({ image: await io.cartoon(m.buffer), caption: '🎨 Gaya Cartoon' }) },
  watermark: { desc: 'Add karein watermark text (corner/middle) par tasveer', usage: '<text> [| Position]', example: 'Shop Main | left-upar', needs: 'image', args: true, heavy: true, run: async (c, m) => {
    const raw = kit.rest(c.body).trim()
    if (!raw) throw bad('Likhein Text watermark.')
    const [t, pos] = raw.split('|').map((s) => s.trim())
    return { document: await io.watermark(m.buffer, t.slice(0, 80), pos || 'kanan-bawah'), mimetype: 'image/png', fileName: `watermark-${stamp()}.png`, caption: '✅ Watermark added\nPosition: left-upar, right-upar, left-neeche, right-neeche, middle, middle-middle' }
  } },
  wmtile: { desc: 'Watermark text repeating diagonal (anti-steal, ke liye Document/Photo Product)', usage: '<teks>', example: 'EXAMPLE ONLY', needs: 'image', args: true, heavy: true, run: async (c, m) => ({ document: await io.watermarkTile(m.buffer, kit.rest(c.body).trim().slice(0, 40)), mimetype: 'image/png', fileName: `wmtile-${stamp()}.png`, caption: '✅ Watermark diagonal shamil kiya gaya' }) },
  caption: { desc: 'Add karein text caption upar tasveer (gaya meme/quote modern)', usage: '<teks>', example: 'Monday dobara…', needs: 'image', args: true, heavy: true, run: async (c, m) => ({ image: await io.captionBar(m.buffer, kit.rest(c.body).trim().slice(0, 200)), caption: '' }) },
  textcard: { desc: 'Banayein Card quote/text bergradien (Ready toh status)', usage: '<text> | [warna1] [warna2]', example: 'Fixed himmmat! | pink Purple', args: true, heavy: true, run: async (c) => {
    const [t, cols] = kit.rest(c.body).split('|').map((s) => s.trim())
    if (!t) throw bad('Likhein teksnya.')
    const [a, b] = (cols || '').split(/\s+/).filter(Boolean)
    const c1 = a ? io.parseColor(a) : '#7f00ff'
    const c2 = b ? io.parseColor(b) : '#e100ff'
    if (!c1 || !c2) throw bad('Color nahi recognized. Example: pink Purple / #ff0080 #7928ca')
    return { image: await io.textCard(t.slice(0, 300), c1, c2), caption: '' }
  } },
  ucapan: { desc: 'Card ucapan Ready bhejein (ultah, lebaran, natal, tahunbaru, Marriage, wisuda, terimakasih, gws, kamyab)', usage: '<jenis> [naam] [| paigham khud]', example: 'ultah Budi', args: true, heavy: true, run: async (c) => {
    const kind = (c.args[0] || '').toLowerCase()
    if (!io.THEMES[kind]) throw bad(`Type Available:\n${Object.keys(io.THEMES).join(', ')}\n\nMisaal: ${c.prefix}ucapan ultah Budi | Umeed hai makin kamyab!`)
    const tail = kit.rest(c.body).replace(/^\S+\s*/, '')
    const [name, custom] = tail.split('|').map((s) => s.trim())
    return { image: await io.greetingCard(kind, (name || '').slice(0, 40), (custom || '').slice(0, 160)), caption: '' }
  } }
}

delete specs.hd // .hd / .hdr abhi se plugins/tools/hd.js (plugin naya)
module.exports = kit.multi({ name: 'imgplus', category: 'image', emoji: '🖼️', desc: 'HD Photo, scan Document, pas Photo, delete karein latar, watermark, Card ucapan', specs })
