// cr: Abdul MD
// Editor tasveer: Effect & penyesuaian (reply/bhejein tasveer ya Sticker). Use karta hai sharp.
const kit = require('../../lib/kit')
const io = require('../../lib/imgops')

const nums = (args) => args.map((a) => Number(String(a).replace(',', '.'))).filter((n) => Number.isFinite(n))
const done = (image, caption) => ({ image, caption: `✅ ${caption}` })

const specs = {
  blur: { desc: 'Buramkan tasveer (Power 1-80)', usage: '[1-80]', needs: 'image', heavy: true, run: async (c, m) => done(await io.ops.blur(m.buffer, nums(c.args)), `Blur ${nums(c.args)[0] ?? 10}`) },
  pixelate: { desc: 'Effect pixel / mosaik', usage: '[Size blok]', needs: 'image', heavy: true, run: async (c, m) => done(await io.pixelate(m.buffer, nums(c.args)[0]), 'Pixelate') },
  gray: { desc: 'Black White', needs: 'image', heavy: true, run: async (c, m) => done(await io.ops.gray(m.buffer), 'Black White') },
  sepia: { desc: 'Effect sepia klasik', needs: 'image', heavy: true, run: async (c, m) => done(await io.ops.sepia(m.buffer), 'Sepia') },
  negate: { desc: 'Back Color (negatif)', needs: 'image', heavy: true, run: async (c, m) => done(await io.ops.negate(m.buffer), 'Negatif') },
  sharpen: { desc: 'Pertajam tasveer', usage: '[1-8]', needs: 'image', heavy: true, run: async (c, m) => done(await io.ops.sharpen(m.buffer, nums(c.args)), 'Dipertajam') },
  denoise: { desc: 'Kam karein bintik / noise', usage: '[3-9]', needs: 'image', heavy: true, run: async (c, m) => done(await io.ops.denoise(m.buffer, nums(c.args)), 'Noise kam kiya gaya') },
  enhance: { desc: 'Fix karein automatic: kontras, Color, ketajaman', needs: 'image', heavy: true, run: async (c, m) => done(await io.ops.enhance(m.buffer), 'Enhance automatic') },
  fliph: { desc: 'Back tasveer left-right', needs: 'image', run: async (c, m) => done(await io.ops.fliph(m.buffer), 'Dibalik horizontal') },
  flipv: { desc: 'Back tasveer upar-neeche', needs: 'image', run: async (c, m) => done(await io.ops.flipv(m.buffer), 'Dibalik vertikal') },
  rotate: { desc: 'Play karein tasveer (Degree, default 90)', usage: '[derajat]', needs: 'image', run: async (c, m) => done(await io.ops.rotate(m.buffer, nums(c.args)), `Played ${nums(c.args)[0] ?? 90}°`) },
  brightness: { desc: 'Set karein kecerahan (-90 s/d 200, default 30)', usage: '[persen]', needs: 'image', run: async (c, m) => done(await io.ops.brightness(m.buffer, nums(c.args)), 'Kecerahan changed') },
  contrast: { desc: 'Set karein kontras (-80 s/d 200, default 30)', usage: '[persen]', needs: 'image', run: async (c, m) => done(await io.ops.contrast(m.buffer, nums(c.args)), 'Kontras changed') },
  saturate: { desc: 'Set karein kepekatan Color (-100 s/d 300)', usage: '[persen]', needs: 'image', run: async (c, m) => done(await io.ops.saturate(m.buffer, nums(c.args)), 'Saturasi changed') },
  tint: { desc: 'Dein sentuhan Color par tasveer', usage: '<warna>', example: 'Blue', needs: 'image', heavy: true, run: async (c, m) => {
    const col = io.parseColor(c.args[0]) || '#ff9800'
    return done(await io.ops.tint(m.buffer, [col]), `Tint ${col}`)
  } },
  duotone: { desc: 'Gaya dua Color (andhera → roshan)', usage: '<warna1> <warna2>', example: 'navy gold', needs: 'image', heavy: true, run: async (c, m) => {
    const a = io.parseColor(c.args[0]) || '#1a1a40'
    const b = io.parseColor(c.args[1]) || '#ffb703'
    return done(await io.duotone(m.buffer, a, b), `Duotone ${a} → ${b}`)
  } },
  emboss: { desc: 'Effect relief / timbul', needs: 'image', heavy: true, run: async (c, m) => done(await io.ops.emboss(m.buffer), 'Emboss') },
  edge: { desc: 'Deteksi tepi (gaya sketsa)', needs: 'image', heavy: true, run: async (c, m) => done(await io.ops.edge(m.buffer), 'Sketsa tepi') },
  posterize: { desc: 'Kam karein Amount Color (poster)', usage: '[2-32]', needs: 'image', heavy: true, run: async (c, m) => done(await io.ops.posterize(m.buffer, nums(c.args)), 'Posterize') },
  glitch: { desc: 'Effect glitch RGB ala video damaged', usage: '[1-40]', needs: 'image', heavy: true, run: async (c, m) => done(await io.glitch(m.buffer, nums(c.args)[0] ?? 12), 'Glitch') },
  grain: { desc: 'Butiran film analog', usage: '[10-90]', needs: 'image', heavy: true, run: async (c, m) => done(await io.grain(m.buffer, nums(c.args)[0] ?? 40), 'Film grain') },
  vignette: { desc: 'Gelapkan tepi tasveer (vignette)', usage: '[10-95]', needs: 'image', heavy: true, run: async (c, m) => done(await io.vignette(m.buffer, nums(c.args)[0] ?? 60), 'Vignette') },
  mirror: { desc: 'Cerminkan Side left right (simetris)', needs: 'image', heavy: true, run: async (c, m) => done(await io.mirror(m.buffer), 'Mirror simetris') },
  roundimg: { desc: 'Angle tasveer banaya gaya membulat', usage: '[0-50 percent]', needs: 'image', heavy: true, run: async (c, m) => done(await io.roundImage(m.buffer, nums(c.args)[0] ?? 12), 'Angle membulat (PNG transparan)') },
  border: { desc: 'Add karein bingkai Color', usage: '[Color] [mota px]', example: 'Red 20', needs: 'image', heavy: true, run: async (c, m) => {
    const col = io.parseColor(c.args[0]) || '#ffffff'
    return done(await io.border(m.buffer, col, nums(c.args.slice(1))[0]), `Bingkai ${col}`)
  } },
  polaroid: { desc: 'Bingkai Photo polaroid tilted ke sath Shadow', needs: 'image', heavy: true, run: async (c, m) => done(await io.polaroid(m.buffer), 'Polaroid') }
}

module.exports = kit.multi({ name: 'imgfx', category: 'image', emoji: '🖼️', desc: 'Editor tasveer: Effect & penyesuaian', specs })
