// cr: Abdul MD
// internet/internet-komiku — ek file: metadata + code feature (gabungan se engine2/plugins/internet/internet-komiku.js)
const __hm = require("../../lib/adapter/e2.js")
const __meta = {
  "command": [
    "komiku"
  ],
  "category": "search",
  "owner": false,
  "group": false,
  "admin": false,
  "botAdmin": false,
  "desc": "Feature komiku (Abdul MD Pack)"
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/internet").split('\\').join('/')
module.exports = __hm.plugin("internet/internet-komiku", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/internet-komiku.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  /**
   * Komiku
   * -----------------------------
   * Type   : Plugins ESM
   * creator : Abdul MD
   * API : https://api.nexray.web.id
 * Note : Install pehle npm install pdfkit
 */
   
  const axios = __hmDef(require("axios"));
  const PDFDocument = __hmDef(require("pdfkit"));
  const sharp = __hmDef(require("sharp"));
  
  const API = 'https://api.nexray.eu.cc/anime/komiku'
  
  async function downloadImage(url) {
    const { data } = await axios.get(url, {
      responseType: 'arraybuffer',
      timeout: 30000,
      headers: { 'Referer': 'https://komiku.org/' }
    })
    return Buffer.from(data)
  }
  
  async function imagesToPDF(imageUrls) {
    return new Promise(async (resolve, reject) => {
      try {
        const doc = new PDFDocument({ autoFirstPage: false })
        const chunks = []
  
        doc.on('data', chunk => chunks.push(chunk))
        doc.on('end', () => resolve(Buffer.concat(chunks)))
        doc.on('error', reject)
  
        for (const url of imageUrls) {
          try {
            let buffer = await downloadImage(url)
            buffer = await sharp(buffer).jpeg({ quality: 85 }).toBuffer()
  
            const meta = await sharp(buffer).metadata()
            const { width, height } = meta
  
            doc.addPage({ size: [width, height] })
            doc.image(buffer, 0, 0, { width, height })
          } catch (e) {
            console.log('Nakaam Process tasveer:', url, e.message)
          }
        }
  
        doc.end()
      } catch (e) {
        reject(e)
      }
    })
  }
  
  let handler = async (m, { conn, text, usedPrefix, command }) => {
    if (!text) throw `Misaal:\n${usedPrefix + command} solo leveling`
  
    if (text.includes('|')) {
      const [, chapterUrl] = text.split('|')
  
      await m.reply(' Ho raha fetch kar raha hai tasveer & bana raha PDF, meherbani kar ke intezar karein...')
  
      const { data } = await axios.get(`${API}/chapter`, {
        params: { url: chapterUrl.trim() },
        timeout: 30000
      })
  
      if (!data?.status || !data?.result?.images?.length) throw 'Failed! Fetch nahi ho saka Image chapter'
  
      const images = data.result.images.map(v => v.url)
      const title = data.result.title || 'Comic'
  
      const pdfBuffer = await imagesToPDF(images)
  
      const fileName = title.replace(/[^a-zA-Z0-9]/g, '_').slice(0, 60) + '.pdf'
  
      return await conn.sendMessage(m.chat, {
        document: pdfBuffer,
        mimetype: 'application/pdf',
        fileName,
        caption: `📄 ${title}\nTotal Page: ${images.length}`
      }, { quoted: m })
    }
  
    if (/^https:\/\/komiku\.org\/manga\//i.test(text)) {
      const { data } = await axios.get(`${API}/detail`, {
        params: { url: text.trim() },
        timeout: 30000
      })
  
      if (!data?.status || !data?.result?.chapters?.length) throw 'Chapter nahi mila'
  
      const detail = data.result
  
      const rows = detail.chapters.slice(0, 30).map(c => ({
        title: c.title,
        description: c.date ? `❀ ${c.date}` : 'Tap ke liye download PDF',
        id: `${usedPrefix + command} chapter|${c.link}`
      }))
  
      return await conn.sendMessage(m.chat, {
        image: { url: detail.thumbnail },
        caption: `❀ ${detail.title}\n` +
          `Status: ${detail.info?.['status:'] || '-'}\n` +
          `Genre: ${(detail.genres || []).join(', ')}\n` +
          `Total Chapter: ${detail.chapters.length}`,
        footer: 'Komiku',
        nativeFlow: [{
          text: '❀ Chunein Chapter',
          sections: [{
            title: 'List Chapter',
            rows
          }]
        }]
      }, { quoted: m })
    }
  
    const { data } = await axios.get(`${API}/search`, {
      params: { q: text },
      timeout: 30000
    })
  
    if (!data?.status || !data?.result?.length) throw 'Comic nahi mila'
  
    const hasil = data.result
  
    const rows = hasil.slice(0, 20).map(v => ({
      title: v.title,
      description: `${v.type || '-'} | ${v.description || ''}`,
      id: `${usedPrefix + command} ${v.link}`
    }))
  
    return await conn.sendMessage(m.chat, {
      image: { url: hasil[0].thumbnail },
      caption: `❀ Nateeja talash: ${text}\nTotal: ${hasil.length} Comic`,
      footer: 'Komiku',
      nativeFlow: [{
        text: '❀ Chunein Comic',
        sections: [{
          title: 'List Comic',
          rows
        }]
      }]
    }, { quoted: m })
  }
  
  handler.help = ['komiku']
  handler.tags = ['internet']
  handler.command = /^komiku$/i
  handler.limit = true
  handler.register = true
  
  const __hmDefault = handler
  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  return __hmExports
})
