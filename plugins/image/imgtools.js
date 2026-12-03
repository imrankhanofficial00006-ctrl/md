// cr: Abdul MD
// Tool tasveer: upscale, cut ratio, fit story, grid, palet Color, ASCII, info, gradien, Convert format
const kit = require('../../lib/kit')
const io = require('../../lib/imgops')
const { panel, num } = require('../../lib/uitext')

const nums = (args) => args.map((a) => Number(String(a).replace(',', '.'))).filter((n) => Number.isFinite(n))
const gcd = (a, b) => (b ? gcd(b, a % b) : a)

const specs = {
  ratio: { desc: 'Cut tasveer ke ratio khaas (1:1, 4:5, 16:9, 9:16, wagera)', usage: '<rasio>', example: '16:9', needs: 'image', heavy: true, run: async (c, m) => {
    const r = (c.args[0] || '').replace('x', ':')
    if (!io.RATIOS[r]) throw Object.assign(new Error('ratio'), { userMessage: `Ratio Available: ${Object.keys(io.RATIOS).join(', ')}` })
    return { image: await io.cropRatio(m.buffer, r), caption: `✅ Cut ${r}` }
  } },
  storyfit: { desc: 'Load karein tasveer ke Size Story/Status 9:16 ke sath latar blur', needs: 'image', heavy: true, run: async (c, m) => ({ image: await io.blurFit(m.buffer, 1080, 1920), caption: '✅ Ready ke liye Story/Status (1080×1920)' }) },
  postfit: { desc: 'Load karein tasveer ke Size post 4:5 ke sath latar blur', needs: 'image', heavy: true, run: async (c, m) => ({ image: await io.blurFit(m.buffer, 1080, 1350), caption: '✅ Ready ke liye post 4:5 (1080×1350)' }) },
  splitgrid: { desc: 'Cut tasveer toh grid (mis. 3x3) ke liye feed puzzle', usage: '[kolom]x[baris]', example: '3x3', needs: 'image', heavy: true, run: async (c, m) => {
    const mt = (c.args[0] || '3x3').toLowerCase().match(/^(\d)[x×*](\d)$/)
    const cols = mt ? +mt[1] : 3
    const rows = mt ? +mt[2] : 3
    if (cols < 1 || rows < 1 || cols * rows < 2 || cols * rows > 12) throw Object.assign(new Error('grid'), { userMessage: 'Grid zaroori hai 2-12 piece, example 3x3 ya 2x2.' })
    const tiles = await io.splitGrid(m.buffer, cols, rows)
    // order posting Instagram: se right-neeche left-upar
    const order = tiles.map((t, i) => ({ t, i })).reverse()
    return { images: order.map((o) => o.t), captions: order.map((o, k) => `Piece ${o.i + 1}/${tiles.length} • posting order ke-${k + 1}`) }
  } },
  palette: { desc: 'Lein palet Color dominan se tasveer', usage: '[2-10]', needs: 'image', heavy: true, run: async (c, m) => {
    const n = Math.round(kit.numArg(c.args[0], 5, 2, 10))
    const pal = await io.palette(m.buffer, n)
    return { image: await io.swatch(pal), caption: `🎨 *PALET COLOR*\n\n${pal.map((p, i) => `${i + 1}. ${p.hex.toUpperCase()}  rgb(${p.rgb.join(', ')})  ${Math.round(p.share * 100)}%`).join('\n')}` }
  } },
  ascii: { desc: 'Tabdeel karein tasveer toh Art ASCII (text)', usage: '[chauda 20-80]', needs: 'image', heavy: true, run: async (c, m) => {
    const art = await io.ascii(m.buffer, Math.round(kit.numArg(c.args[0], 48, 20, 80)))
    return `\`\`\`\n${art}\n\`\`\``
  } },
  imginfo: { desc: 'Info tasveer: Size, format, ratio, Color dominan', needs: 'image', run: async (c, m) => {
    const i = await io.info(m.buffer)
    const g = gcd(i.width, i.height)
    return panel('INFO IMAGE', [
      { head: '📐 *SIZE*', lines: [`Resolusi : ${i.width} × ${i.height} px`, `Megapiksel : ${num((i.width * i.height) / 1e6, 2)} MP`, `Ratio : ${i.width / g}:${i.height / g}`, `File : ${kit.fmtSize(i.size)}`] },
      { head: '🧬 *DETAIL*', lines: [`Format : ${String(i.format).toUpperCase()}`, `Space Color : ${i.space}`, `Kanal : ${i.channels}${i.hasAlpha ? ' (maujood hai transparansi)' : ''}`, `Kedalaman : ${i.depth}`, i.density ? `Densitas : ${i.density} dpi` : '', i.isProgressive ? 'Progresif : ya' : ''].filter(Boolean) },
      { head: '🎨 *COLOR DOMINAN*', lines: [i.dominant.toUpperCase()] }
    ])
  } },
  gradient: { desc: 'Banayein tasveer gradien dua Color', usage: '<warna1> <warna2> [Angle] [PxL]', example: 'pink Purple 135 1080x1920', args: true, heavy: true, run: async (c) => {
    const a = io.parseColor(c.args[0])
    const b = io.parseColor(c.args[1])
    if (!a || !b) throw Object.assign(new Error('Color'), { userMessage: 'Color nahi recognized. Istemal karein naam (Red, Blue, Purple…) ya hex jaise #ff0080.' })
    const dim = (c.args.find((x) => /^\d{2,4}x\d{2,4}$/i.test(x)) || '1080x1080').toLowerCase().split('x').map(Number)
    const ang = nums(c.args.slice(2).filter((x) => !/x/i.test(x)))[0] ?? 135
    const w = kit.clamp(dim[0], 64, 3000)
    const h = kit.clamp(dim[1], 64, 3000)
    return { image: await io.gradient(a, b, w, h, ang), caption: `🌈 ${a} → ${b} • ${w}×${h} • ${ang}°` }
  } },
  topng: { desc: 'Convert tasveer/Sticker ke PNG (bheja gaya ke taur par file)', needs: 'image', run: async (c, m) => ({ document: await require('sharp')(m.buffer, { failOn: 'none' }).png().toBuffer(), mimetype: 'image/png', fileName: `haimiya-${Date.now()}.png`, caption: '✅ PNG' }) },
  tojpg: { desc: 'Convert tasveer ke JPG (bheja gaya ke taur par file)', usage: '[quality 40-100]', needs: 'image', run: async (c, m) => ({ document: await require('sharp')(m.buffer, { failOn: 'none' }).flatten({ background: '#ffffff' }).jpeg({ quality: Math.round(kit.numArg(c.args[0], 90, 40, 100)), mozjpeg: true }).toBuffer(), mimetype: 'image/jpeg', fileName: `haimiya-${Date.now()}.jpg`, caption: '✅ JPG' }) },
  towebp: { desc: 'Convert tasveer ke WebP (bheja gaya ke taur par file)', usage: '[quality 40-100]', needs: 'image', run: async (c, m) => ({ document: await require('sharp')(m.buffer, { failOn: 'none' }).webp({ quality: Math.round(kit.numArg(c.args[0], 85, 40, 100)) }).toBuffer(), mimetype: 'image/webp', fileName: `haimiya-${Date.now()}.webp`, caption: '✅ WebP' }) }
}

module.exports = kit.multi({ name: 'imgtools', category: 'image', emoji: '🧰', desc: 'Tool tasveer: upscale, ratio, grid, palet, ASCII, info', specs })
