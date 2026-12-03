// cr: Abdul MD
// tools/dec — ek file: metadata + code feature (gabungan se engine1/plugins/tools/dec.js)
const __hm = require("../../lib/adapter/e1.js")
const __meta = {
  "name": "dec",
  "command": [
    "dec",
    "deobfuscate",
    "deobf",
    "unobf"
  ],
  "category": "tools",
  "desc": "Deobfuscate/membongkar code JavaScript jo teracak (javascript-obfuscator, wagera)",
  "usage": ".dec <code> ya reply file .js",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "cooldown": 5,
  "energi": 2,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/tools").split('\\').join('/')
module.exports = __hm.plugin("tools/dec", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/dec.js'
  const module = { exports: {} }; const exports = module.exports;
  const fs = require('fs')
  const path = require('path')
  const crypto = require('crypto')
  /* npm install webcrack */
  const config = require("../../lib/ext/config.js")
  
  const pluginConfig = {
      name: 'dec',
      alias: ['deobfuscate', 'deobf', 'unobf'],
      category: 'tools',
      description: 'Deobfuscate/membongkar code JavaScript jo teracak (javascript-obfuscator, wagera)',
      usage: '.dec <code> ya reply file .js',
      example: '.dec .enc console.log("Hello World")',
      isOwner: false,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 5,
      energi: 2,
      isEnabled: true
  }
  
  async function handler(m, { sock }) {
      let webcrack
      try {
          ;({ webcrack } = await import('webcrack'))
      } catch {
          return m.reply(
              `❌ *Package \`webcrack\` abhi nahi terinstall!*\n\n` +
              `> Run karein command neeche diye gaye:\n\n` +
              `\`\`\`\n$ npm install webcrack\n\`\`\`\n\n` +
              `> Phir restart bot`
          )
      }
  
      const inputText = m.text?.trim()
      const quoted = m.quoted
  
      if (!inputText && !quoted) {
          return m.reply(
              `🧩 *ᴊs ᴅᴇᴏʙFᴜsᴄᴀᴛᴏʀ*\n\n` +
              `> Membongkar code JavaScript jo mein-obfuscate toh zyada terbaca\n\n` +
              `*Format:*\n` +
              `> \`${m.prefix}dec <code>\`\n\n` +
              `*Istemal ka tareeqa:*\n` +
              `> 1. Bhejein code seedha\n` +
              `> 2. Reply text contains code\n` +
              `> 3. Reply file \`.js\``
          )
      }
  
      let inputCode = null
      let sourceType = ''
  
      if (inputText) {
          inputCode = inputText
          sourceType = 'direct text'
      } else if (quoted?.text) {
          inputCode = quoted.text
          sourceType = 'quoted text'
      } else if (quoted?.isMedia) {
          const mime = quoted.message?.[quoted.type]?.mimetype || ''
          const fileName = quoted.message?.[quoted.type]?.fileName || ''
          const isJs = mime.includes('javascript') || fileName.endsWith('.js')
  
          if (!isJs) {
              return m.reply(`❌ *Nee~* Sirf file JavaScript (.js) jo supported~ 🥺`)
          }
  
          const { downloadContentFromMessage } = require("../../lib/baileys-compat.js")
          const stream = await downloadContentFromMessage(
              quoted.message[quoted.type],
              quoted.type.replace('Message', '')
          )
          const chunks = []
          for await (const chunk of stream) {
              chunks.push(chunk)
          }
          inputCode = Buffer.concat(chunks).toString('utf8')
          sourceType = 'js file'
      } else {
          return m.reply(`❌ *Ehh~* Reply text ya file .js jo chahte hain di-deobfuscate~ 🥺`)
      }
  
      m.react('⏳')
      await m.reply(`🧩 *ᴍᴇᴍʙᴏɴɢᴋᴀʀ ᴋᴏᴅᴇ...*`)
  
      try {
          const tempDir = path.join(process.cwd(), 'temp')
          if (!fs.existsSync(tempDir)) {
              fs.mkdirSync(tempDir, { recursive: true })
          }
  
          const result = await webcrack(inputCode)
          const code = result.code
  
          if (!code || !code.trim()) {
              throw new Error('Nateeja deobfuscate khali — possibility input nahi hai code obfuscated jo recognized')
          }
  
          const filename = `Deobfuscated_${Date.now()}_${crypto.randomBytes(3).toString('hex')}.js`
          const outPath = path.join(tempDir, filename)
          fs.writeFileSync(outPath, code)
  
          const saluranId = config.saluran?.id || 'https://whatsapp.com/channel/0029Vb7JOvhEwEjnQgO8Ui3d'
          const saluranName = config.saluran?.name || config.bot?.name || 'Abdul MD'
  
          await sock.sendMessage(m.chat, {
              document: fs.readFileSync(outPath),
              mimetype: 'application/javascript',
              fileName: filename,
              caption: `🧩 *JavaScript Deobfuscated*\n> Source: ${sourceType}`,
              contextInfo: {
                  forwardingScore: 9999,
                  isForwarded: true,
                  forwardedNewsletterMessageInfo: {
                      newsletterJid: saluranId,
                      newsletterName: saluranName,
                      serverMessageId: 127
                  }
              }
          }, { quoted: m })
  
          if (fs.existsSync(outPath)) fs.unlinkSync(outPath)
  
          m.react('✅')
  
      } catch (err) {
          console.error('[DEC] Error:', err.message)
          m.react('❌')
          return m.reply(
              `❌ *ɢᴀɢᴀʟ ᴅᴇᴏʙFᴜsᴄᴀᴛᴇ*\n\n` +
              `> ${err.message}\n\n` +
              `⚠️ Make sure karein code jo entered valid & waqai nateeja obfuscator (obfuscator.io/javascript-obfuscator)`
          )
      }
  }
  
  module.exports = {
      config: pluginConfig,
      handler
  }
  return module.exports
})
