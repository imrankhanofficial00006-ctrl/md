// cr: Abdul MD
import { createRequire } from 'module'
import { dokumenMulti, kit, uitext, pdfdoc, numwords } from '../../lib/core/file.js'

const require = createRequire(import.meta.url)
// Creator Document PDF Ready istemal karein: kwitansi, invoice, Letter Permission, Letter lamaran, CV
const { create, Pen, hex } = pdfdoc
const { terbilang } = numwords
const { parseMoney, rp } = uitext

const bad = (m) => Object.assign(new Error('arg'), { userMessage: m })
const BLN = ['Januari', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'Desember']
const wib = () => new Date(Date.now() + 7 * 3600e3)
const tgl = (d = wib()) => `${d.getUTCDate()} ${BLN[d.getUTCMonth()]} ${d.getUTCFullYear()}`
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1)
const parts = (c, min, usage) => {
  const p = kit.rest(c.body).split('|').map((s) => s.trim())
  if (p.filter(Boolean).length < min) throw bad(`Format:\n${c.prefix}${c.command} ${usage}`)
  return p
}
const kv = (p, rows, w = 82) => {
  for (const [k, v] of rows) {
    const y = p.y
    p.text(`${k}`, { width: w, lh: 1.55 })
    const y2 = p.y
    p.y = y
    p.text(`: ${v}`, { x: p.left + w, width: p.width - w, font: 'b', lh: 1.55 })
    p.y = Math.min(p.y, y2)
  }
  p.gap(8)
}
const out = (buffer, name, caption) => ({ documents: [{ buffer, name: `${name}.pdf`, mime: 'application/pdf', caption }] })
const fileName = (s) => String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 24) || 'Document'
const nomor = (pre) => { const d = wib(); return `${pre}/${d.getUTCFullYear()}${String(d.getUTCMonth() + 1).padStart(2, '0')}${String(d.getUTCDate()).padStart(2, '0')}/${String(Math.floor(Math.random() * 900) + 100)}` }

// ---------------- KWITANSI ----------------
async function kwitansi({ dari, jumlah, untuk, penerima, kota }) {
  const ctx = await create()
  const p = new Pen(ctx, { top: 70, left: 50, right: 50 })
  const W = p.width
  p.rect(p.left - 14, p.y - 360, W + 28, 372, null, { border: '#1d2b55', bw: 2.5 })
  p.rect(p.left - 8, p.y - 354, W + 16, 360, null, { border: '#9aa7d1', bw: 0.8 })
  p.y -= 14
  p.text('KWITANSI', { size: 30, font: 'b', color: '#1d2b55', align: 'center', after: 2 })
  p.text(`No. ${nomor('KW')}`, { size: 10, color: '#666666', align: 'center', after: 12 })
  const field = (label, value, o = {}) => {
    p.text(label, { size: 9, color: '#777777', lh: 1.2 })
    p.text(value, { size: o.size || 12.5, font: o.font || 'b', color: '#111111', lh: 1.3, after: 7 })
  }
  field('Ho chuka accept se', dari)
  field('Money sejumlah', `${cap(terbilang(jumlah))} rupiah`, { font: 'bi' })
  field('Ke liye Payment', untuk, { font: 'r' })
  p.gap(6)
  const y0 = p.y
  p.rect(p.left, y0 - 44, 230, 44, '#eef2ff', { border: '#1d2b55', bw: 1 })
  p.page.drawText(rp(jumlah), { x: p.left + 14, y: y0 - 30, size: 19, font: ctx.F.b, color: hex(ctx.rgb, '#1d2b55') })
  p.page.drawText(`${kota ? `${kota}, ` : ''}${tgl()}`, { x: p.left + W - 190, y: y0 - 12, size: 11, font: ctx.F.r, color: hex(ctx.rgb, '#111111') })
  p.page.drawText('Penerima,', { x: p.left + W - 190, y: y0 - 28, size: 10, font: ctx.F.r, color: hex(ctx.rgb, '#555555') })
  if (jumlah > 5000000) p.page.drawText('[ Paste karein meterai Rp10.000 yahan ]', { x: p.left + W - 215, y: y0 - 78, size: 8.5, font: ctx.F.i, color: hex(ctx.rgb, '#999999') })
  p.page.drawLine({ start: { x: p.left + W - 190, y: y0 - 125 }, end: { x: p.left + W - 20, y: y0 - 125 }, thickness: 0.8, color: hex(ctx.rgb, '#333333') })
  p.page.drawText(penerima || '(Name Receiver)', { x: p.left + W - 190, y: y0 - 138, size: 11, font: ctx.F.b, color: hex(ctx.rgb, '#111111') })
  return p.save()
}

// ---------------- INVOICE ----------------
function parseItems(str) {
  const items = []
  for (const raw of str.split(/\s*;\s*|\n|,\s+/).map((s) => s.trim()).filter(Boolean)) {
    const m = raw.match(/^(.+?)\s*(?:x\s*(\d+(?:[.,]\d+)?))?\s*@\s*([\d.,]+\s*[a-zA-Z]*)$/i)
    if (!m) throw bad(`Item "${raw}" nahi recognized.\nLikhein: naam x Amount @qeemat, misaal: Desain logo x1 @500rb`)
    const price = parseMoney(m[3])
    if (price == null) throw bad(`Qeemat "${m[3]}" ghalat hai.`)
    items.push({ name: m[1].trim(), qty: m[2] ? Number(m[2].replace(',', '.')) : 1, price })
  }
  if (!items.length) throw bad('Likhein Min 1 item.')
  if (items.length > 25) throw bad('Max 25 item.')
  return items
}
async function invoice({ klien, items, diskon, pajak, dari }) {
  const ctx = await create()
  const p = new Pen(ctx, { top: 60, left: 50, right: 50 })
  const W = p.width
  p.rect(0, p.H - 120, p.W, 120, '#1d2b55')
  p.page.drawText('INVOICE', { x: 50, y: p.H - 75, size: 34, font: ctx.F.b, color: hex(ctx.rgb, '#ffffff') })
  const due = new Date(wib().getTime() + 14 * 864e5)
  const no = nomor('INV')
  p.page.drawText(no, { x: p.W - 50 - ctx.F.r.widthOfTextAtSize(no, 11), y: p.H - 62, size: 11, font: ctx.F.r, color: hex(ctx.rgb, '#cfd8ff') })
  p.y = p.H - 150
  const half = W / 2
  const y0 = p.y
  p.text('DITAGIHKAN KO', { size: 8.5, color: '#888888', width: half, lh: 1.2 })
  p.text(klien, { size: 14, font: 'b', width: half, after: 4 })
  const y1 = p.y
  p.y = y0
  p.text('SE', { size: 8.5, color: '#888888', x: p.left + half, width: half, lh: 1.2 })
  p.text(dari || '(Name effort Aap)', { size: 14, font: 'b', x: p.left + half, width: half, after: 4 })
  p.y = Math.min(y1, p.y)
  p.text(`Tareekh : ${tgl()}`, { size: 10, color: '#444444', lh: 1.35 })
  p.text(`Fall tempo : ${tgl(due)}`, { size: 10, color: '#444444', lh: 1.35, after: 14 })
  const cw = [W * 0.46, W * 0.1, W * 0.2, W * 0.24]
  p.row([{ w: cw[0], text: 'DESCRIPTION', font: 'b', color: '#ffffff' }, { w: cw[1], text: 'QTY', font: 'b', color: '#ffffff', align: 'center' }, { w: cw[2], text: 'PRICE', font: 'b', color: '#ffffff', align: 'right' }, { w: cw[3], text: 'AMOUNT', font: 'b', color: '#ffffff', align: 'right' }], { bg: '#1d2b55', size: 9.5 })
  let sub = 0
  items.forEach((it, i) => {
    const line = it.qty * it.price
    sub += line
    p.row([{ w: cw[0], text: it.name }, { w: cw[1], text: String(it.qty).replace('.', ','), align: 'center' }, { w: cw[2], text: rp(it.price), align: 'right' }, { w: cw[3], text: rp(line), align: 'right', font: 'b' }], { bg: i % 2 ? '#f4f6fc' : null, size: 10 })
  })
  p.line('#1d2b55', 1.2, 10)
  const disc = sub * (diskon / 100)
  const after = sub - disc
  const tax = after * (pajak / 100)
  const total = after + tax
  const sum = (label, val, bold) => p.row([{ w: cw[0] + cw[1], text: '' }, { w: cw[2], text: label, align: 'right', font: bold ? 'b' : 'r' }, { w: cw[3], text: val, align: 'right', font: 'b', color: bold ? '#1d2b55' : '#111111' }], { size: bold ? 12 : 10, pad: 4 })
  sum('Subtotal', rp(sub))
  if (diskon) sum(`Discount ${diskon}%`, `- ${rp(disc)}`)
  if (pajak) sum(`PPN ${pajak}%`, rp(tax))
  sum('TOTAL', rp(total), true)
  p.gap(10)
  p.text(`Terbilang: ${cap(terbilang(total))} rupiah`, { size: 10, font: 'i', color: '#444444', after: 14 })
  p.text('Note Payment', { size: 9, font: 'b', color: '#888888', lh: 1.2 })
  p.text('Please karein Payment pehle Date fall tempo. Cantumkan Number invoice par News transfer.', { size: 10, color: '#444444' })
  return { buffer: await p.save(), total }
}

// ---------------- LETTER ----------------
async function suratIzin({ nama, kelas, alasan, tanggal, tujuan, kota }) {
  const ctx = await create()
  const p = new Pen(ctx, { top: 70, left: 72, right: 72 })
  p.text(`${kota || '...........'}, ${tgl()}`, { align: 'right', after: 18 })
  p.text('Perihal : Permohonan Permission', { font: 'b', after: 14 })
  p.text(`Ko Yth.\n${tujuan}\nmein jagah`, { after: 18 })
  p.text('Ke sath hormat,', { after: 8 })
  p.text('Main jo bertanda Hand neeche diye gaye:', { after: 6 })
  kv(p, [['Nama', nama], ['Kelas / Jabatan', kelas]], 100)
  p.text(`Ke sath Letter ye main memohon Permission ke liye nahi sakta hai hadir par ${tanggal} dikarenakan ${alasan}.`, { lh: 1.6, after: 10 })
  p.text('Is tarah Letter permohonan Permission ye main deliver karein. Upar Attention aur pengertian Father/Mother, main ucapkan Shukriya.', { lh: 1.6, after: 30 })
  p.text('Hormat saya,', { x: p.left + p.width - 160, width: 160, after: 52 })
  p.text(nama, { font: 'b', x: p.left + p.width - 160, width: 160 })
  return p.save()
}
async function suratLamaran({ nama, posisi, perusahaan, pendidikan, skill, kota }) {
  const ctx = await create()
  const p = new Pen(ctx, { top: 64, left: 72, right: 72 })
  p.text(`${kota || '...........'}, ${tgl()}`, { align: 'right', after: 14 })
  p.text('Perihal : Lamaran Job', { font: 'b', after: 14 })
  p.text(`Ko Yth.\nHRD ${perusahaan}\nmein jagah`, { after: 14 })
  p.text('Ke sath hormat,', { after: 8 })
  p.text(`Ki bunyad par maloomat lowongan jo main ketahui, main bermaksud mengajukan diri ke liye filling Position ${posisi} di ${perusahaan}. Adapun data diri main:`, { lh: 1.55, after: 8 })
  kv(p, [['Nama', nama], ['Pendidikan', pendidikan], ['Keahlian', skill]], 90)
  p.text(`Main rakhta hai ketertarikan jo bada Towards Plane ye aur Skill working taur par mandiri ya mein tim. Main berkomitmen ke liye working ke sath disiplin, honest, aur bertanggung jawab, aur bersedia study aur growing saath ${perusahaan}.`, { lh: 1.55, after: 10 })
  p.text('Ke taur par Material pertimbangan, saath Letter ye main lampirkan:', { after: 4 })
  p.text('1. Curriculum Vitae (CV)\n2. Fotokopi diploma aur transkrip score aakhri\n3. Fotokopi KTP\n4. Pas Photo Latest\n5. Certificate pendukung (agar maujood hai)', { lh: 1.5, after: 10 })
  p.text('Bada Hope main ke liye sakta diya gaya chance wawancara agar sakta explaining mazeed ke bare mein Skill main. Upar Attention Father/Mother, main ucapkan Shukriya.', { lh: 1.55, after: 22 })
  p.text('Hormat saya,', { x: p.left + p.width - 160, width: 160, after: 46 })
  p.text(nama, { font: 'b', x: p.left + p.width - 160, width: 160 })
  return p.save()
}

// ---------------- CV ----------------
async function cv({ nama, jabatan, kontak, ringkasan, skill, kerja, sekolah }) {
  const ctx = await create()
  const side = 190
  const p = new Pen(ctx, { top: 50, left: side + 28, right: 36, bottom: 50 })
  const pageStyle = (page) => page.drawRectangle({ x: 0, y: 0, width: side, height: p.H, color: hex(ctx.rgb, '#1d2b55') })
  pageStyle(p.page)
  const sp = { page: p.page }
  let sy = p.H - 60
  const sTxt = (t, size, font, color, gap = 3) => {
    const lines = pdfdoc.wrap(ctx.F[font], size, side - 44, t)
    for (const ln of lines) { sp.page.drawText(ln, { x: 22, y: sy - size, size, font: ctx.F[font], color: hex(ctx.rgb, color) }); sy -= size * 1.4 }
    sy -= gap
  }
  sTxt(nama, 20, 'b', '#ffffff', 2)
  sTxt(jabatan, 11, 'r', '#9fb0d8', 18)
  if (kontak.length) { sTxt('CONTACT', 10, 'b', '#f6d365', 4); kontak.forEach((k) => sTxt(k, 9.5, 'r', '#ffffff', 2)); sy -= 14 }
  if (skill.length) { sTxt('SKILL', 10, 'b', '#f6d365', 4); skill.forEach((k) => sTxt(`- ${k}`, 9.5, 'r', '#ffffff', 2)) }
  p.y = p.H - 56
  const head = (t) => { p.gap(6); p.text(t, { size: 12.5, font: 'b', color: '#1d2b55', lh: 1.2, after: 2 }); p.line('#1d2b55', 1.2, 8) }
  if (ringkasan) { head('PROFILE'); p.text(ringkasan, { size: 10, lh: 1.5, after: 8 }) }
  if (kerja.length) {
    head('EXP')
    for (const k of kerja) {
      p.text(k.title, { size: 11, font: 'b', lh: 1.3 })
      if (k.meta) p.text(k.meta, { size: 9, color: '#666666', font: 'i', lh: 1.3 })
      if (k.desc) p.text(k.desc, { size: 9.5, lh: 1.45 })
      p.gap(8)
    }
  }
  if (sekolah.length) {
    head('EDUCATION')
    for (const k of sekolah) {
      p.text(k.title, { size: 11, font: 'b', lh: 1.3 })
      if (k.meta) p.text(k.meta, { size: 9, color: '#666666', font: 'i', lh: 1.3 })
      if (k.desc) p.text(k.desc, { size: 9.5, lh: 1.45 })
      p.gap(8)
    }
  }
  return p.save()
}
// "2022-2024 Desainer @ PT Maju: bana raha materi; ..." -> {title, meta, desc}
function parseEntries(str) {
  return str.split(/\s*;\s*|\n/).map((s) => s.trim()).filter(Boolean).slice(0, 8).map((s) => {
    const [head, ...d] = s.split(':')
    const [role, org] = head.split('@').map((x) => x.trim())
    const m = role.match(/^(\d{4}(?:\s*[-–]\s*(?:\d{4}|sekarang|now))?)\s+(.*)$/i)
    return { title: (m ? m[2] : role).slice(0, 80), meta: [org, m ? m[1] : ''].filter(Boolean).join('  |  '), desc: d.join(':').trim() }
  })
}
const list = (s) => (s || '').split(/[,;]\s*/).map((x) => x.trim()).filter(Boolean).slice(0, 14)

const specs = {
  kwitansi: { desc: 'Banayein kwitansi PDF Complete ke sath terbilang automatic', usage: '<se siapa> | <jumlah> | <ke liye pembayaran> | [naam Receiver] | [City]', example: 'Budi Santoso | 2,5jt | Payment jasa desain logo | Andi | Bandung', args: true, heavy: true, run: async (c) => {
    const [dari, jml, untuk, penerima, kota] = parts(c, 3, '<dari siapa> | <jumlah> | <untuk pembayaran> | [Receiver] | [City]')
    const jumlah = parseMoney(jml)
    if (!jumlah || jumlah <= 0 || jumlah >= 1e12) throw bad('Amount valid nahi hai. Example: 2,5jt, 750rb, 1.500.000')
    return out(await kwitansi({ dari: dari.slice(0, 80), jumlah, untuk: untuk.slice(0, 220), penerima: (penerima || '').slice(0, 40), kota: (kota || '').slice(0, 30) }), `kwitansi-${fileName(dari)}`, `🧾 Kwitansi ${rp(jumlah)}\n_${cap(terbilang(jumlah))} rupiah_`)
  } },
  invoice: { desc: 'Banayein invoice/Bill PDF ke sath Table item, Discount, PPN, aur terbilang', usage: '<klien> | <item x jml @qeemat; item2 @qeemat> | [Discount%] | [PPN%] | [naam usahamu]', example: 'Budi | Desain logo x1 @500rb; Revisi x2 @100rb | 0 | 11 | Studio Kreatif', args: true, heavy: true, run: async (c) => {
    const [klien, its, dsk, ppn, dari] = parts(c, 2, '<klien> | <item x jml @harga; …> | [Discount%] | [PPN%] | [usahamu]')
    const diskon = Math.min(100, Math.max(0, Number(String(dsk || 0).replace(',', '.')) || 0))
    const pajak = Math.min(100, Math.max(0, Number(String(ppn || 0).replace(',', '.')) || 0))
    const r = await invoice({ klien: klien.slice(0, 60), items: parseItems(its), diskon, pajak, dari: (dari || '').slice(0, 60) })
    return out(r.buffer, `invoice-${fileName(klien)}`, `🧾 Invoice ke liye ${klien}\nTotal: *${rp(r.total)}*`)
  } },
  suratizin: { desc: 'Letter Permission nahi dakhil hon (School/Work) Ready cetak', usage: '<naam> | <kelas/jabatan> | <alasan> | <tareekh izin> | [ditujukan ke] | [City]', example: 'Rina Princess | Class XI IPA 2 | sick demam | Monday, 12 October 2026 | Wali Class | Bandung', args: true, heavy: true, run: async (c) => {
    const [nama, kelas, alasan, tanggal, tujuan, kota] = parts(c, 4, '<nama> | <kelas/jabatan> | <alasan> | <tanggal> | [Destination] | [City]')
    return out(await suratIzin({ nama: nama.slice(0, 50), kelas: kelas.slice(0, 40), alasan: alasan.slice(0, 160), tanggal: tanggal.slice(0, 60), tujuan: tujuan || 'Father/Mother Teacher', kota: (kota || '').slice(0, 30) }), `surat-izin-${fileName(nama)}`, '✉️ Letter Permission Ready dicetak & ditandatangani.')
  } },
  suratlamaran: { desc: 'Letter lamaran Work formal Ready cetak (Complete list lampiran)', usage: '<naam> | <posisi> | <perusahaan> | <pendidikan> | <keahlian> | [City]', example: 'Rina Princess | Staf Administrasi | PT Maju Jaya | S1 Manajemen | Microsoft Office, komunikasi | Jakarta', args: true, heavy: true, run: async (c) => {
    const [nama, posisi, perusahaan, pendidikan, skill, kota] = parts(c, 5, '<nama> | <posisi> | <perusahaan> | <pendidikan> | <keahlian> | [City]')
    return out(await suratLamaran({ nama: nama.slice(0, 50), posisi: posisi.slice(0, 60), perusahaan: perusahaan.slice(0, 60), pendidikan: pendidikan.slice(0, 80), skill: skill.slice(0, 120), kota: (kota || '').slice(0, 30) }), `surat-lamaran-${fileName(nama)}`, '📄 Letter lamaran Ready dicetak. Sesuaikan fill karein agar zaroorat (ye template General).')
  } },
  cv: { desc: 'Banayein CV 1-2 Page neat (sidebar Contact & Skill). Pisahkan entri ke sath dot koma', usage: '<naam> | <jabatan> | <telp, email, kota> | <ringkasan> | <skill1, skill2> | <2022-2024 Posisi @ Perusahaan: tugas; …> | <2018-2022 S1 Jurusan @ Kampus>', example: 'Rina Princess | Desainer Grafis | 0812-1111-2222, rina@mail.com, Bandung | Desainer 3 Year EXP branding | Photoshop, Illustrator, Figma | 2023-abhi Desainer @ Studio Maju: create kar raha hai Identity visual klien; 2021-2023 Junior Desainer @ Agensi Kreasi: desain Content sosial media | 2017-2021 S1 DKV @ University Pasundan', args: true, heavy: true, run: async (c) => {
    const [nama, jabatan, kontak, ringkasan, skill, kerja, sekolah] = parts(c, 2, '<nama> | <jabatan> | <kontak> | <ringkasan> | <skill> | <pengalaman> | <pendidikan>')
    return out(await cv({ nama: nama.slice(0, 40), jabatan: jabatan.slice(0, 50), kontak: list(kontak), ringkasan: (ringkasan || '').slice(0, 500), skill: list(skill), kerja: parseEntries(kerja || ''), sekolah: parseEntries(sekolah || '') }), `cv-${fileName(nama)}`, '📇 CV Ready. Tips: fill karein har part zyada Complete ke zariye Command wohi, pisahkan kuch EXP ke sath dot koma (;).')
  } }
}

export default dokumenMulti({ name: 'docgen', specs })
