// cr: Abdul MD
// info/landsat — ek file: metadata + code feature (gabungan se engine7/plugins/info/landsat.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "nasaname",
  "command": [
    "nasaname",
    "bumiku",
    "namasatelit"
  ],
  "category": "info",
  "desc": "banayein banner Name ke sath gaya NASA Landsat",
  "usage": ".landsat <nama>",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "cooldown": 10,
  "energi": 2,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/info").split('\\').join('/')
module.exports = __hm.plugin("info/landsat", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/landsat.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const fs = __hmDef(require("fs"));
  const path = __hmDef(require("path"));
  const sharp = __hmDef(require("sharp"));
  const axios = __hmDef(require("axios"));
  const config = __hmDef(require("../../lib/ext/config.e7.js"));
  const pluginConfig = {
      name: ['landsat', 'nasabanner', 'namabumi', 'satelit'],
      alias: ['nasaname', 'bumiku', 'namasatelit'],
      category: 'info',
      description: 'Banayein banner naam ke sath gaya NASA Landsat',
      usage: '.landsat <naam>',
      example: '.landsat Ditzzx',
      isOwner: false,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 10,
      energi: 2,
      isEnabled: true
  }
  
  // Config
  const BASE = "https://science.nasa.gov"
  const REFERER = "https://science.nasa.gov/specials/your-name-in-landsat/"
  const UA = "Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (CHIMERA) Chrome/147.0.0.0 Mobile Safari/537.36"
  
  const LETTER_WIDTH = 250
  const LETTER_HEIGHT = 600
  const GAP = 10
  const BG = { r: 0, g: 0, b: 0, alpha: 1 }
  
  // Banayein folder output
  const OUTPUT_DIR = path.join(process.cwd(), "temp", "landsat")
  if (!fs.existsSync(OUTPUT_DIR)) {
      fs.mkdirSync(OUTPUT_DIR, { recursive: true })
  }
  
  function cleanName(text) {
      return String(text).toLowerCase().replace(/[^a-z]/g, "")
  }
  
  function imageUrl(letter, index = 0) {
      return `${BASE}/specials/your-name-in-landsat/images/${letter}_${index}.jpg`
  }
  
  function headers() {
      return {
          "user-agent": UA,
          "sec-ch-ua-platform": "\"Android\"",
          "sec-ch-ua": "\"Google Chrome\";v=\"147\", \"Not.A/Brand\";v=\"8\", \"Chromium\";v=\"147\"",
          "sec-ch-ua-mobile": "?1",
          "accept": "image/avif,image/webp,image/apng,image/svg+xml,image/*,*/*;q=0.8",
          "sec-fetch-site": "same-origin",
          "sec-fetch-mode": "no-cors",
          "sec-fetch-dest": "image",
          "referer": REFERER,
          "accept-language": "id-ID,id;q=0.9,en-US;q=0.8,en;q=0.7"
      }
  }
  
  async function downloadBuffer(url) {
      const response = await axios.get(url, {
          responseType: "arraybuffer",
          headers: headers()
      })
      
      return {
          code: response.status,
          contentType: response.headers["content-type"],
          size: response.data.length,
          buffer: Buffer.from(response.data)
      }
  }
  
  async function resizeLetter(buffer) {
      return sharp(buffer)
          .resize(LETTER_WIDTH, LETTER_HEIGHT, {
              fit: "cover",
              position: "center"
          })
          .jpeg({ quality: 95 })
          .toBuffer()
  }
  
  async function mergeImages(items, outputPath) {
      const width = items.length * LETTER_WIDTH + Math.max(0, items.length - 1) * GAP
      const height = LETTER_HEIGHT
  
      const composite = items.map((item, i) => ({
          input: item.buffer,
          left: i * (LETTER_WIDTH + GAP),
          top: 0
      }))
  
      await sharp({
          create: {
              width,
              height,
              channels: 4,
              background: BG
          }
      })
          .composite(composite)
          .jpeg({ quality: 95 })
          .toFile(outputPath)
  
      return {
          path: outputPath,
          width,
          height
      }
  }
  
  async function generateLandsat(name) {
      const clean = cleanName(name)
      
      if (!clean) {
          throw new Error("Naam zaroori hai contains Letter A-Z")
      }
      
      const letters = []
      
      for (let i = 0; i < clean.length; i++) {
          const letter = clean[i]
          const url = imageUrl(letter, 0)
          const data = await downloadBuffer(url)
          const resized = await resizeLetter(data.buffer)
          
          letters.push({
              letter,
              url,
              code: data.code,
              contentType: data.contentType,
              size: data.size,
              buffer: resized
          })
      }
      
      const filename = `${clean}-${Date.now()}-landsat.jpg`
      const outputPath = path.join(OUTPUT_DIR, filename)
      const final = await mergeImages(letters, outputPath)
      
      return {
          name: clean,
          originalName: name,
          total: letters.length,
          outputPath: final.path,
          width: final.width,
          height: final.height,
          letters: letters.map(x => ({
              letter: x.letter,
              url: x.url,
              code: x.code,
              size: x.size
          }))
      }
  }
  
  async function handler(m, { sock }) {
      let nama = m.text || m.quoted?.text || ""
      
      if (!nama) {
          return m.reply(
              `🛰️ *NASA Landsat Name Generator*\n\n` +
              `> Banayein banner naam awesome ala NASA Landsat!\n\n` +
              `📌 *Istemal ka tareeqa:*\n` +
              `> *${m.prefix}landsat* [naam aap]\n\n` +
              `✨ *Misaal:*\n` +
              `> ${m.prefix}landsat Ditzzx\n` +
              `> ${m.prefix}landsat Abdul MD\n\n` +
              `⚠️ *Note:*\n` +
              `> Sirf Letter A-Z jo supported\n` +
              `> Letter bada/chota automatic disamakan\n\n` +
              `> *by Abdul MD*`
          )
      }
      
      // Validasi input (sirf Letter)
      const cleanNama = nama.replace(/[^a-zA-Z]/g, "")
      if (!cleanNama) {
          return m.reply(
              `❌ *Naam ghalat hai!*\n\n` +
              `> Naam zaroori hai contains Letter A-Z sirf.\n` +
              `> Misaal: *${m.prefix}landsat Ditzzx*`
          )
      }
      
      try {
          await m.react('⏱️')
          await m.reply(`🛰️ *Processing naam "${nama}"...*\n> Fetch kar raha hai tasveer se NASA Landsat\n> Meherbani kar ke thora intezar karein`)
          
          const result = await generateLandsat(nama)
          
          // Format caption
          const caption = `🛰️ *NASA LANDSAT NAME GENERATOR*\n\n` +
              `┌─「 📝 *DETAIL* 」\n` +
              `│ ◈ Naam asli: *${result.originalName}*\n` +
              `│ ◈ Naam saaf: *${result.name}*\n` +
              `│ ◈ Total Letter: *${result.total}*\n` +
              `│\n` +
              `├─「 🖼️ *SIZE* 」\n` +
              `│ ◈ Width: *${result.width} px*\n` +
              `│ ◈ Height: *${result.height} px*\n` +
              `│\n` +
              `└─「 🔤 *LETTER* 」\n` +
              `${result.letters.map((l, i) => `│ ◈ ${i+1}. *${l.letter.toUpperCase()}* - ${l.url.split('/').pop()}`).join('\n')}\n` +
              `│\n` +
              `━━━━━━━━━━━━━━━━━━━━\n` +
              `> *Gaya Landsat by NASA*\n` +
              `> *by Abdul MD*`
          
          // Bhejein tasveer
          await sock.sendMessage(m.chat, {
              image: fs.readFileSync(result.outputPath),
              caption: caption,
              contextInfo: {
                  isForwarded: true,
                  forwardingScore: 999,
                  externalAdReply: {
                      title: "NASA Landsat Generator",
                      body: `Naam: ${result.originalName}`,
                      thumbnailUrl: "https://science.nasa.gov/wp-content/uploads/2023/09/landsat-9-logo-1024x967.png",
                      mediaType: 1,
                      renderLargerThumbnail: true,
                      sourceUrl: "https://science.nasa.gov/specials/your-name-in-landsat/"
                  }
              }
          }, { quoted: m })
          
          // Delete karein file temporary baad bheja gaya
          setTimeout(() => {
              try {
                  fs.unlinkSync(result.outputPath)
              } catch(e) {}
          }, 5000)
          
          await m.react('✅')
          
      } catch (err) {
          console.error('Landsat Error:', err)
          await m.react('❌')
          
          return m.reply(
              `❌ *Nakaam Bana raha BANNER*\n\n` +
              `> *${err.message || "Error aa gaya hai par server"}*\n\n` +
              `💡 *Solution:*\n` +
              `◈ Make sure karein naam sirf Letter A-Z\n` +
              `◈ Koshish karein ke sath naam jo zyada chota\n` +
              `◈ Baad mein dobara koshish karein\n\n` +
              `> *by Abdul MD*`
          )
      }
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
