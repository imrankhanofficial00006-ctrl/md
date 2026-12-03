// cr: Abdul MD
// owner/addscraper — ek file: metadata + code feature (gabungan se engine7/plugins/owner/addscraper.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "addscraper",
  "command": [
    "addscraper",
    "newscraper",
    "createscraper",
    "tambahscraper"
  ],
  "category": "owner",
  "desc": "Add kar raha hai scraper naya ke src/scraper/ (Owner only)",
  "usage": ".addscraper <nama>",
  "owner": true,
  "group": false,
  "private": true,
  "premium": false,
  "cooldown": 5,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/owner").split('\\').join('/')
module.exports = __hm.plugin("owner/addscraper", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/addscraper.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const fs = __hmDef(require("fs"));
  const path = __hmDef(require("path"));
  const { downloadContentFromMessage } = require("@whiskeysockets/baileys");
  
  const pluginConfig = {
      name: 'addscraper',
      alias: ['addscraper', 'newscraper', 'createscraper', 'tambahscraper'],
      category: 'owner',
      description: 'Add kar raha hai scraper naya ke src/scraper/ (Sirf owner ke liye hai)',
      usage: '.addscraper <naam>',
      example: '.addscraper konchan\n\nReply Message jo contains code scraper',
      isOwner: true,
      isPremium: false,
      isGroup: false,
      isPrivate: true,
      cooldown: 5,
      energi: 0,
      isEnabled: true
  }
  
  function isValidScraperName(name) {
      return /^[a-zA-Z0-9_]+$/.test(name)
  }
  
  function getExistingScrapers(scraperDir) {
      if (!fs.existsSync(scraperDir)) return []
      const files = fs.readdirSync(scraperDir)
      return files.filter(file => file.endsWith('.js') && !file.includes('.backup')).map(file => file.replace('.js', ''))
  }
  
  async function handler(m, { sock }) {
      let code = null
      let name = null
      
      // Lein naam se command
      const args = m.text?.split(/\s+/) || []
      if (args.length > 1) {
          name = args[1].toLowerCase()
      }
      
      // 🔥 FIX: Deteksi reply ke sath zyada accha
      let quotedMsg = m.quoted || (m.message?.extendedTextMessage?.contextInfo?.quotedMessage)
      
      if (quotedMsg) {
          console.log('[AddScraper] Maujood hai quoted paigham detected')
          
          // Check karein se text paigham
          if (quotedMsg.conversation) {
              code = quotedMsg.conversation.trim()
              console.log('[AddScraper] Mila se conversation, length:', code.length)
          }
          // Check karein se extendedTextMessage
          else if (quotedMsg.extendedTextMessage?.text) {
              code = quotedMsg.extendedTextMessage.text.trim()
              console.log('[AddScraper] Mila se extendedTextMessage, length:', code.length)
          }
          // Check karein se documentMessage (file)
          else if (quotedMsg.documentMessage) {
              const doc = quotedMsg.documentMessage
              const fileName = doc.fileName || ''
              console.log('[AddScraper] Mila file:', fileName)
              
              if (!fileName.endsWith('.js')) {
                  return m.reply(`💔 *Error!* File zaroori hai berekstensi .js darling~\n\nAap bhejein: ${fileName}`)
              }
              
              try {
                  const stream = await downloadContentFromMessage(doc, 'document')
                  let buffer = Buffer.from([])
                  for await (const chunk of stream) {
                      buffer = Buffer.concat([buffer, chunk])
                  }
                  code = buffer.toString('utf-8')
                  console.log('[AddScraper] File loaded, length:', code.length)
              } catch (err) {
                  console.error('[AddScraper] Nakaam download file:', err)
                  return m.reply(`💔 *Nakaam download file!*\n\n${err.message}`)
              }
          }
          // Check karein se imageMessage (tasveer) -> error
          else if (quotedMsg.imageMessage) {
              return m.reply(`💔 *Error!* Reply zaroori hai TEXT ya FILE .js, nahi hai tasveer darling~`)
          }
      } else {
          console.log('[AddScraper] Nahi maujood hai quoted paigham')
      }
      
      // 🔥 FIX: Agar abhi bhi ga mila code, check karein se command seedha
      // Format: .addscraper namascraper // code yahan
      if (!code && args.length > 2) {
          code = args.slice(2).join(' ')
          console.log('[AddScraper] Mila se command text, length:', code.length)
      }
      
      // 🔥 FIX: Agar abhi bhi ga mila, check karein se m.text baad command
      if (!code && m.text) {
          const match = m.text.match(/\.addscraper\s+\w+\s+([\s\S]+)/)
          if (match) {
              code = match[1].trim()
              console.log('[AddScraper] Mila se regex match, length:', code.length)
          }
      }
      
      // Dikhayein menu agar kam
      if (!code || !name) {
          const scraperDir = path.join(process.cwd(), 'src', 'scraper')
          const existingScrapers = getExistingScrapers(scraperDir)
          
          let statusMsg = !code ? '❌ Code scraper nahi mila!' : '❌ Name scraper nahi mila!'
          
          return m.reply(
  `💕 *Abdul MD - ADD SCRAPER* 💕
  
  ┌────────────────────┐
  │ ⚠️ *${statusMsg}*
 │
 │ 📌 *Method Istemal karein (Chunein ghalat ek):*
 │
 │ 1️⃣ *Paigham ko reply karein + command:*
 │ [Reply code scraper]
 │ .addscraper hdvid
 │
 │ 2️⃣ *Command seedha + code:*
 │ .addscraper hdvid
 │ const axios = require('axios')
 │ async function hdvid(url) {
 │ return { data: 'test' }
 │ }
 │ module.exports = { hdvid }
 │
 │ 📌 *Naam Valid:*
 │ Letter, number, _
 │ Misaal: hdvid, anime_v2
 └────────────────────┘
 
 📁 *Scraper On:*
 ${existingScrapers.length > 0 ? existingScrapers.slice(0, 15).map(s => `│ • ${s}.js`).join('\n') : '│ • Abhi nahi maujood hai'}
  ${existingScrapers.length > 15 ? `│ • ...dan ${existingScrapers.length - 15} baqi` : ''}
 
 💕 *Abdul MD:* Koshish karein Method ke-2, seedha likhein kodenya baad command darling~ 🦋`
          )
      }
      
      // Validasi naam
      if (!isValidScraperName(name)) {
          return m.reply(
  `💔 *Ghalat NAME!*
 
 ┌────────────────────┐
 │ Naam sirf ijazat: │
 │ • Letter a-z │
 │ • Number 0-9 │
 │ • Underscore _ │
 └────────────────────┘
 
 ❌ Naam: \`${name}\`
  
  💕 Koshish karein dobara darling~ 🦋`
          )
      }
      
      // Validasi Min code (zaroori hai maujood hai isinya)
      if (code.length < 20) {
          return m.reply(
  `💔 *CODE BOHOT CHOTA HAI!*
 
 ┌────────────────────┐
 │ Code scraper aap │
 │ sirf ${code.length} Character.│
 │ Min 20 Character.│
 │ │
 │ Make sure karein aap reply│
 │ paigham jo contains │
 │ code scraper ya │
 └────────────────────┘
 
 💕 Koshish karein dobara darling~ 🦋`
          )
      }
      
      await m.react('📝')
      
      try {
          const scraperDir = path.join(process.cwd(), 'src', 'scraper')
          
          if (!fs.existsSync(scraperDir)) {
              fs.mkdirSync(scraperDir, { recursive: true })
          }
          
          const filePath = path.join(scraperDir, `${name}.js`)
          const exists = fs.existsSync(filePath)
          
          // Backup agar maujood hai
          if (exists) {
              const backupPath = path.join(scraperDir, `${name}.backup.${Date.now()}.js`)
              fs.copyFileSync(filePath, backupPath)
              console.log(`[AddScraper] Backup created: ${backupPath}`)
          }
          
          // Format code - make sure karein maujood hai module.exports
          let finalCode = code
          if (!code.includes('module.exports') && !code.includes('exports.')) {
              finalCode = `// Scraper: ${name}\n// Banaya gaya: ${new Date().toLocaleString()}\n\n${code}\n\nmodule.exports = { ${name} }`
          }
          
          // Likhein file
          fs.writeFileSync(filePath, finalCode, 'utf-8')
          
          const lines = finalCode.split('\n').length
          const size = (Buffer.byteLength(finalCode, 'utf-8') / 1024).toFixed(2)
          
          await m.reply(
  `✅ *SCRAPER Kamyab!*
  
  ┌────────────────────┐
  │ 📋 *Info:*
  │ • Naam: ${name}.js
 │ • Location: src/scraper/
 │ • Row: ${lines}
 │ • Size: ${size} KB
  │ • Status: ${exists ? 'Updated' : 'New'}
  └────────────────────┘
  
  💕 *Abdul MD:* Scraper ${name} Ready istemal hota hai darling~
 
 🦋 *Mat bhool gaya restart bot taake seedha on!*`
          )
          
          await m.react('✅')
          
      } catch (err) {
          console.error('[AddScraper] Error:', err)
          await m.react('💔')
          await m.reply(
  `💔 *Nakaam SAVE KAR RAHA HAI!*
 
 ┌────────────────────┐
 │ ❌ ${err.message.substring(0, 60)}
  └────────────────────┘
  
  💕 Koshish karein dobara darling~ 🦋`
          )
      }
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
