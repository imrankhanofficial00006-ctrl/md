// cr: Abdul MD
import { createRequire } from 'module'
import { dokumenMulti, kit, du, uitext } from '../../lib/core/file.js'

const require = createRequire(import.meta.url)
// Tool PDF: PDF↔tasveer, cut/delete karein/play karein Page, text, watermark, number Page, info, kompres, OCR, Convert Document Office
const fs = require('fs')
const path = require('path')
const { panel } = uitext

const fail = (msg) => Object.assign(new Error(msg), { userMessage: msg })
const PDFLIB = () => require('pdf-lib')
const load = (buf) => PDFLIB().PDFDocument.load(buf, { ignoreEncryption: true, updateMetadata: false })
const baseName = (n) => du.safeName(String(n).replace(/\.[^.]+$/, ''), 'Document')
const pdfOut = (buffer, name) => ({ documents: [{ buffer: Buffer.from(buffer), name: `${name}.pdf`, mime: 'application/pdf', caption: '✅ Khatam' }] })

// ---------- PDF -> tasveer ----------
async function renderPages(buf, pages, dpi) {
  if (du.which('pdftoppm')) {
    return du.withTmp(async (dir) => {
      const inp = path.join(dir, 'in.pdf')
      fs.writeFileSync(inp, buf)
      const out = []
      for (const pg of pages) {
        const r = await du.exec('pdftoppm', ['-r', String(dpi), '-f', String(pg), '-l', String(pg), '-jpeg', '-jpegopt', 'quality=90', '-singlefile', inp, path.join(dir, `p${pg}`)], { timeout: 90000 })
        const f = path.join(dir, `p${pg}.jpg`)
        if (r.code !== 0 || !fs.existsSync(f)) throw fail('Failed merender Page PDF (file shayad damaged ya Locked).')
        out.push({ page: pg, buffer: fs.readFileSync(f) })
      }
      return out
    })
  }
  // Reserve: pdfjs-dist + @napi-rs/canvas
  const pdfjs = await import('pdfjs-dist/legacy/build/pdf.mjs')
  const doc = await pdfjs.getDocument({ data: new Uint8Array(buf), useSystemFonts: true, verbosity: 0 }).promise
  const out = []
  for (const pg of pages) {
    const page = await doc.getPage(pg)
    const vp = page.getViewport({ scale: dpi / 72 })
    const { createCanvas } = require('@napi-rs/canvas')
    const cv = createCanvas(Math.ceil(vp.width), Math.ceil(vp.height))
    const ctx = cv.getContext('2d')
    ctx.fillStyle = '#fff'
    ctx.fillRect(0, 0, cv.width, cv.height)
    await page.render({ canvasContext: ctx, viewport: vp, canvas: cv }).promise
    out.push({ page: pg, buffer: await cv.encode('jpeg', 90) })
  }
  return out
}

// ---------- text PDF ----------
async function pdfText(buf, range) {
  if (du.which('pdftotext')) {
    return du.withTmp(async (dir) => {
      const inp = path.join(dir, 'in.pdf')
      fs.writeFileSync(inp, buf)
      const args = ['-layout', '-enc', 'UTF-8']
      if (range) args.push('-f', String(range[0]), '-l', String(range[range.length - 1]))
      const r = await du.exec('pdftotext', [...args, inp, '-'], { timeout: 60000 })
      return r.out.toString('utf8')
    })
  }
  const pdfjs = await import('pdfjs-dist/legacy/build/pdf.mjs')
  const doc = await pdfjs.getDocument({ data: new Uint8Array(buf), verbosity: 0 }).promise
  let text = ''
  for (const pg of range || Array.from({ length: doc.numPages }, (_, i) => i + 1)) {
    const c = await (await doc.getPage(pg)).getTextContent()
    text += `${c.items.map((i) => i.str + (i.hasEOL ? '\n' : '')).join(' ')}\n\f`
  }
  return text
}

// ---------- text -> PDF ----------
async function textToPdf(text) {
  const { PDFDocument, StandardFonts, rgb } = PDFLIB()
  const pdf = await PDFDocument.create()
  const font = await pdf.embedFont(StandardFonts.Helvetica)
  const bold = await pdf.embedFont(StandardFonts.HelveticaBold)
  void bold
  const W = 595.28
  const H = 841.89
  const M = 56
  const size = 11
  const lead = 16
  const clean = (s) => [...s].map((ch) => { try { font.encodeText(ch); return ch } catch { return ch === '\t' ? '    ' : '?' } }).join('')
  const lines = []
  for (const raw of text.replace(/\r/g, '').split('\n')) {
    const para = clean(raw.replace(/\t/g, '    '))
    if (!para.trim()) { lines.push(''); continue }
    let cur = ''
    for (const w of para.split(/(\s+)/)) {
      if (font.widthOfTextAtSize(cur + w, size) > W - M * 2 && cur.trim()) { lines.push(cur.trimEnd()); cur = w.trimStart() } else cur += w
    }
    lines.push(cur.trimEnd())
  }
  const perPage = Math.floor((H - M * 2) / lead)
  for (let i = 0; i < Math.max(1, lines.length); i += perPage) {
    const page = pdf.addPage([W, H])
    lines.slice(i, i + perPage).forEach((l, k) => l && page.drawText(l, { x: M, y: H - M - k * lead, size, font, color: rgb(0.1, 0.1, 0.1) }))
  }
  return pdf.save()
}

// ---------- tasveer -> PDF (ek Page, Size following tasveer) ----------
async function imageToPdf(buf) {
  const sharp = require('sharp')
  const { PDFDocument } = PDFLIB()
  const jpg = await sharp(buf, { failOn: 'none' }).rotate().flatten({ background: '#ffffff' }).jpeg({ quality: 92 }).toBuffer()
  const meta = await sharp(jpg).metadata()
  const pdf = await PDFDocument.create()
  const img = await pdf.embedJpg(jpg)
  // scale ke chauda A4 (595pt) agar Size Page wajar
  const scale = 595.28 / meta.width
  const page = pdf.addPage([meta.width * scale, meta.height * scale])
  page.drawImage(img, { x: 0, y: 0, width: meta.width * scale, height: meta.height * scale })
  return pdf.save()
}

// ---------- Document Office -> PDF (zaroorat hai LibreOffice) ----------
async function officeToPdf(buf, ext) {
  const bin = ['soffice', 'libreoffice'].find((b) => du.which(b))
  if (!bin) throw fail('Convert Document Office zaroorat hai LibreOffice server par (sudo apt install libreoffice-writer). Ke liye Text normal use karein .teks2pdf, ke liye Image use karein .topdf.')
  return du.withTmp(async (dir) => {
    const inp = path.join(dir, `dokumen.${ext}`)
    fs.writeFileSync(inp, buf)
    const r = await du.exec(bin, [`-env:UserInstallation=file://${dir}/profile`, '--headless', '--convert-to', 'pdf', '--outdir', dir, inp], { timeout: 180000, env: { HOME: dir } })
    const out = path.join(dir, 'dokumen.pdf')
    if (!fs.existsSync(out)) throw fail(`Convert nakaam${r.err ? `: ${r.err.split('\n')[0].slice(0, 80)}` : ''}.`)
    return fs.readFileSync(out)
  })
}

// ---------- OCR ----------
async function ocr(buf, lang) {
  if (!du.which('tesseract')) throw fail('OCR zaroorat hai Tesseract server par.\nDebian/Ubuntu: sudo apt install tesseract-ocr tesseract-ocr-ind\nTermux: pkg install tesseract')
  const sharp = require('sharp')
  const meta = await sharp(buf, { failOn: 'none' }).metadata()
  let s = sharp(buf, { failOn: 'none' }).rotate().flatten({ background: '#ffffff' }).grayscale().normalise()
  if (Math.max(meta.width, meta.height) < 1600) s = s.resize({ width: Math.round(Math.min(2400, meta.width * 2)), kernel: 'lanczos3' })
  const png = await s.sharpen().png().toBuffer()
  return du.withTmp(async (dir) => {
    const inp = path.join(dir, 'in.png')
    fs.writeFileSync(inp, png)
    const have = (await du.exec('tesseract', ['--list-langs'])).out.toString().split(/\s+/)
    const want = (lang || 'ind+eng').split('+').filter((l) => have.includes(l))
    const use = want.length ? want.join('+') : 'eng'
    const r = await du.exec('tesseract', [inp, 'stdout', '-l', use, '--psm', '3'], { timeout: 120000 })
    return { text: r.out.toString('utf8').replace(/\f/g, '').replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim(), lang: use, missing: (lang || 'ind+eng').split('+').filter((l) => !have.includes(l)) }
  })
}

const pdfPages = async (f) => (await load(f.buffer)).getPageCount()

const specs = {
  pdftoimg: { desc: 'Tabdeel karein Page PDF toh tasveer (Max 10 Page per command)', usage: '[Page|1-3|sab] [hd]', example: '1-3', needs: 'pdf', heavy: true, run: async (c, f) => {
    const total = await pdfPages(f)
    const hd = c.args.some((a) => /^hd$/i.test(a))
    const spec = c.args.find((a) => !/^hd$/i.test(a))
    let pages = du.parseRange(spec || (total > 10 ? '1-10' : 'tamam'), total)
    let note = ''
    if (pages.length > 10) { pages = pages.slice(0, 10); note = ' (dibatasi 10 Page, use karein rentang ke liye sisanya)' }
    const out = await renderPages(f.buffer, pages, hd ? 220 : 150)
    return { images: out.map((o) => o.buffer), captions: out.map((o) => `📄 Page ${o.page}/${total}${note && o === out[0] ? note : ''}`) }
  } },
  pdfsplit: { desc: 'Lein Page khaas se PDF toh PDF naya (order ke mutabiq jo aap likhein)', usage: '<halaman, mis. 1-3,5>', example: '2-4', needs: 'pdf', heavy: true, run: async (c, f) => {
    if (!c.args[0]) throw fail('Likhein Page jo taken. Example: .pdfsplit 1-3,5')
    const src = await load(f.buffer)
    const pages = du.parseRange(c.args[0], src.getPageCount())
    const out = await PDFLIB().PDFDocument.create()
    for (const p of await out.copyPages(src, pages.map((x) => x - 1))) out.addPage(p)
    return pdfOut(await out.save(), `${baseName(f.name)}-hal-${c.args[0].replace(/[^\d,-]/g, '')}`)
  } },
  pdfhapus: { desc: 'Delete karein Page khaas se PDF', usage: '<halaman, mis. 2,5-6>', example: '2', needs: 'pdf', heavy: true, run: async (c, f) => {
    if (!c.args[0]) throw fail('Likhein Page jo deleted. Example: .pdfhapus 2,5-6')
    const src = await load(f.buffer)
    const del = new Set(du.parseRange(c.args[0], src.getPageCount()))
    if (del.size >= src.getPageCount()) throw fail('Ijazat nahi hai delete kar raha hai tamam Page.')
    ;[...del].sort((a, b) => b - a).forEach((p) => src.removePage(p - 1))
    return pdfOut(await src.save(), `${baseName(f.name)}-edit`)
  } },
  pdfrotate: { desc: 'Play karein Page PDF (90, 180, 270)', usage: '[Degree] [Page]', example: '90 1-2', needs: 'pdf', heavy: true, run: async (c, f) => {
    const { degrees } = PDFLIB()
    const deg = [90, 180, 270].includes(Number(c.args[0])) ? Number(c.args[0]) : 90
    const src = await load(f.buffer)
    const pages = du.parseRange(c.args[1], src.getPageCount())
    for (const p of pages) { const pg = src.getPage(p - 1); pg.setRotation(degrees((pg.getRotation().angle + deg) % 360)) }
    return pdfOut(await src.save(), `${baseName(f.name)}-putar`)
  } },
  pdfinfo: { desc: 'Info PDF: Amount Page, Size Paper, unwan, Creator', needs: 'pdf', run: async (c, f) => {
    const d = await load(f.buffer)
    const pg = d.getPage(0)
    const { width, height } = pg.getSize()
    const mm = (v) => Math.round((v / 72) * 25.4)
    const paper = [['A4', 210, 297], ['A3', 297, 420], ['A5', 148, 210], ['Letter', 216, 279], ['Legal', 216, 356]].find(([, w, h]) => (Math.abs(mm(width) - w) < 4 && Math.abs(mm(height) - h) < 4) || (Math.abs(mm(width) - h) < 4 && Math.abs(mm(height) - w) < 4))
    const dt = (x) => (x ? x.toLocaleString('id-ID', { timeZone: 'Asia/Jakarta' }) : '-')
    return panel('INFO PDF', [
      { head: '📄 *DOCUMENT*', lines: [`Naam : ${f.name}`, `Page : ${d.getPageCount()}`, `Size file : ${kit.fmtSize(f.buffer.length)}`, `Paper : ${paper ? paper[0] : 'Sirf'} (${mm(width)}×${mm(height)} mm)`] },
      { head: '🧬 *METADATA*', lines: [`Unwan : ${d.getTitle() || '-'}`, `Writer : ${d.getAuthor() || '-'}`, `Creator : ${d.getCreator() || '-'}`, `Produser : ${d.getProducer() || '-'}`, `Banaya gaya : ${dt(d.getCreationDate())}`, `Tabdeel kiya gaya : ${dt(d.getModificationDate())}`, `Terenkripsi : ${d.isEncrypted ? 'ya' : 'nahi'}`] }
    ])
  } },
  pdftext: { desc: 'Lein text se PDF (Page khaas ya sab)', usage: '[halaman]', example: '1-2', needs: 'pdf', heavy: true, run: async (c, f) => {
    const total = await pdfPages(f)
    const pages = c.args[0] ? du.parseRange(c.args[0], total) : null
    let text = (await pdfText(f.buffer, pages)).replace(/\f/g, '\n\n').replace(/\n{3,}/g, '\n\n').trim()
    if (!text) throw fail('Maujood nahi hai Text jo sakta taken. PDF ye shayad Result scan; try karein .pdftoimg phir .ocr par gambarnya.')
    if (text.length <= 3500) return `📄 *Text PDF*\n\n${text}`
    return { documents: [{ buffer: Buffer.from(text, 'utf8'), name: `${baseName(f.name)}.txt`, mime: 'text/plain', caption: `📄 Text PDF (${text.length.toLocaleString('id-ID')} karakter)` }] }
  } },
  pdfwm: { desc: 'Add karein watermark text tilted mein sab Page PDF', usage: '<teks>', example: 'SECRET', needs: 'pdf', heavy: true, run: async (c, f) => {
    const t = kit.rest(c.body).trim()
    if (!t || t.length > 40) throw fail('Likhein Text watermark (Max 40 Character). Example: .pdfwm SECRET')
    const { StandardFonts, rgb, degrees } = PDFLIB()
    const d = await load(f.buffer)
    const font = await d.embedFont(StandardFonts.HelveticaBold)
    const text = [...t].map((ch) => { try { font.encodeText(ch); return ch } catch { return '?' } }).join('')
    for (const pg of d.getPages()) {
      const { width, height } = pg.getSize()
      const a = (45 * Math.PI) / 180
      const diag = Math.hypot(width, height)
      let size = Math.min(110, (diag * 0.62) / Math.max(1, font.widthOfTextAtSize(text, 1)))
      const w = font.widthOfTextAtSize(text, size)
      const hgt = font.heightAtSize(size, { descender: false })
      pg.drawText(text, { x: width / 2 - (w / 2) * Math.cos(a) + (hgt / 2) * Math.sin(a), y: height / 2 - (w / 2) * Math.sin(a) - (hgt / 2) * Math.cos(a), size, font, color: rgb(0.55, 0.55, 0.55), opacity: 0.28, rotate: degrees(45) })
    }
    return pdfOut(await d.save(), `${baseName(f.name)}-wm`)
  } },
  pdfnomor: { desc: 'Add karein number Page neeche har Page PDF', usage: '[kiri|tengah|kanan]', example: 'middle', needs: 'pdf', heavy: true, run: async (c, f) => {
    const { StandardFonts, rgb } = PDFLIB()
    const d = await load(f.buffer)
    const font = await d.embedFont(StandardFonts.Helvetica)
    const pos = (c.args[0] || 'middle').toLowerCase()
    const n = d.getPageCount()
    d.getPages().forEach((pg, i) => {
      const { width } = pg.getSize()
      const t = `${i + 1} / ${n}`
      const w = font.widthOfTextAtSize(t, 10)
      pg.drawText(t, { x: pos === 'kiri' ? 36 : pos === 'kanan' ? width - 36 - w : (width - w) / 2, y: 22, size: 10, font, color: rgb(0.3, 0.3, 0.3) })
    })
    return pdfOut(await d.save(), `${baseName(f.name)}-nomor`)
  } },
  pdfcompress: { desc: 'Perkecil Size PDF (nateeja Best agar Ghostscript/qpdf Installed)', needs: 'pdf', heavy: true, run: async (c, f) => {
    let out = null
    if (du.which('gs')) {
      out = await du.withTmp(async (dir) => {
        fs.writeFileSync(path.join(dir, 'in.pdf'), f.buffer)
        await du.exec('gs', ['-sDEVICE=pdfwrite', '-dCompatibilityLevel=1.4', '-dPDFSETTINGS=/ebook', '-dNOPAUSE', '-dQUIET', '-dBATCH', `-sOutputFile=${path.join(dir, 'out.pdf')}`, path.join(dir, 'in.pdf')], { timeout: 180000 })
        return fs.existsSync(path.join(dir, 'out.pdf')) ? fs.readFileSync(path.join(dir, 'out.pdf')) : null
      })
    } else if (du.which('qpdf')) {
      out = await du.withTmp(async (dir) => {
        fs.writeFileSync(path.join(dir, 'in.pdf'), f.buffer)
        await du.exec('qpdf', ['--object-streams=generate', '--compress-streams=y', '--recompress-flate', '--compression-level=9', path.join(dir, 'in.pdf'), path.join(dir, 'out.pdf')], { timeout: 120000 })
        return fs.existsSync(path.join(dir, 'out.pdf')) ? fs.readFileSync(path.join(dir, 'out.pdf')) : null
      })
    }
    if (!out) out = Buffer.from(await (await load(f.buffer)).save({ useObjectStreams: true }))
    if (out.length >= f.buffer.length) return `ℹ️ PDF ye ho chuka efisien (${kit.fmtSize(f.buffer.length)}), nahi sakta hai diperkecil dobara.${du.which('gs') ? '' : '\nKe liye PDF contains bohot Photo, install karein Ghostscript agar sakta dikompres zyada strong.'}`
    return { documents: [{ buffer: out, name: `${baseName(f.name)}-kecil.pdf`, mime: 'application/pdf', caption: `✅ ${kit.fmtSize(f.buffer.length)} → ${kit.fmtSize(out.length)} (hemat ${Math.round((1 - out.length / f.buffer.length) * 100)}%)` }] }
  } },
  teks2pdf: { desc: 'Tabdeel karein text (ya reply paigham/file .txt) toh PDF', usage: '<teks>', example: 'Salam World', run: async (c) => {
    let t = kit.rest(c.body).trim()
    if (!t) {
      const q = (c.msg.quoted?.text || c.msg.quoted?.msg?.text || '')
      t = q || ''
    }
    if (!t) {
      const f = await du.getFile(c.sock, c.msg).catch(() => null)
      if (f && f.sniff.kind === 'text') t = f.buffer.toString('utf8')
    }
    if (!t) throw fail('Likhein teksnya, reply Message Text, ya reply file .txt.\nExample: .teks2pdf Salam World')
    if (t.length > 60000) throw fail('Text bohot lamba hai (Max 60.000 Character).')
    return pdfOut(await textToPdf(t), `teks-${Date.now()}`)
  } },
  topdf: { desc: 'Tabdeel karein tasveer, text, ya Document Word/Excel/PowerPoint toh PDF', needs: 'file', heavy: true, run: async (c, f) => {
    const k = f.sniff.kind
    if (k === 'image') return pdfOut(await imageToPdf(f.buffer), baseName(f.name))
    if (k === 'text') return pdfOut(await textToPdf(f.buffer.toString('utf8')), baseName(f.name))
    if (k === 'office' || /\.(docx?|xlsx?|pptx?|odt|ods|odp|rtf)$/i.test(f.name)) return pdfOut(await officeToPdf(f.buffer, k === 'office' ? f.sniff.ext : (f.name.match(/\.(\w+)$/) || [])[1] || 'docx'), baseName(f.name))
    if (k === 'pdf') throw fail('File wo ho chuka PDF.')
    throw fail(`Type file "${f.sniff.label}" abhi nahi sakta hai banaya gaya PDF. Supported: tasveer, text, Word, Excel, PowerPoint.`)
  } },
  ocr: { desc: 'Read karein text se Photo/tasveer (OCR, Indonesia + English)', usage: '[Language, mis. eng]', needs: 'image', heavy: true, run: async (c, m) => {
    const r = await ocr(m.buffer, c.args[0])
    if (!r.text) return '🔍 Maujood nahi hai Text jo terbaca. Try karein Photo jo zyada clear, straight, aur roshan.'
    const note = r.missing.length ? `\n\n_Paket Language ${r.missing.join(', ')} abhi nahi Installed, use karta hai ${r.lang}. Debian/Ubuntu: sudo apt install tesseract-ocr-${r.missing[0]}_` : ''
    return `📝 *Nateeja OCR* (${r.lang})\n\n${r.text.slice(0, 3800)}${note}`
  } }
}

delete specs.topdf // .topdf abhi se plugins/tools/img2pdf.js (plugin naya)
delete specs.ocr // .ocr abhi se plugins/tools/ocr.js (plugin naya)
export default dokumenMulti({ name: 'pdftools', specs })
