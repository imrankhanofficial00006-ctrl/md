// cr: Abdul MD
// ai/claudepro — ek file: metadata + code feature (gabungan se engine1/plugins/ai/claudepro.js)
const __hm = require("../../lib/adapter/e1.js")
const __meta = {
  "name": "claudepro",
  "command": [
    "claudepro",
    "cldpro",
    "aipro"
  ],
  "category": "ai",
  "desc": "AI Chat + Vision (Claude-Pro)",
  "usage": ".claudepro <text> (reply Image opsional)",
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
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/ai").split('\\').join('/')
module.exports = __hm.plugin("ai/claudepro", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/claudepro.js'
  const module = { exports: {} }; const exports = module.exports;
  const fetch = require("../../lib/fetchcompat.js")
  const FormData = require('form-data')
  const { getDatabase } = require("../../lib/ext/src/lib/database.js")
  
  const pluginConfig = {
      name: 'claudepro',
      alias: ['cldpro', 'aipro'],
      category: 'ai',
      description: 'AI Chat + Vision (Claude-Pro)',
      usage: '.claudepro <text> (reply tasveer opsional)',
      example: '.claudepro ye error kya?',
      cooldown: 5,
      energi: 2,
      isEnabled: true
  }
  
  //
  // 🔥 UPLOADER INTERNAL (ANTI Nakaam)
  //
  
  // CATBOX
  async function uploadCatbox(buffer) {
      const form = new FormData()
      form.append('reqtype', 'fileupload')
      form.append('fileToUpload', buffer, {
          filename: 'file.jpg',
          contentType: 'image/jpeg'
      })
  
      const res = await fetch('https://catbox.moe/user/api.php', {
          method: 'POST',
          body: form,
          headers: form.getHeaders(),
          timeout: 30000
      })
  
      if (!res.ok) throw new Error('Catbox nakaam')
  
      const text = await res.text()
      if (!text.startsWith('http')) throw new Error('Catbox ghalat')
  
      return text
  }
  
  // TMPFILES
  async function uploadTmp(buffer) {
      const form = new FormData()
      form.append('file', buffer, 'file.jpg')
  
      const res = await fetch('https://tmpfiles.org/api/v1/upload', {
          method: 'POST',
          body: form,
          headers: form.getHeaders()
      })
  
      const json = await res.json()
      if (!json?.data?.url) throw new Error('Tmp nakaam')
  
      let url = json.data.url
      const id = url.match(/\/(\d+)/)?.[1]
      if (id) url = `https://tmpfiles.org/dl/${id}/file.jpg`
  
      return url
  }
  
  // LITTERBOX
  async function uploadLitter(buffer) {
      const form = new FormData()
      form.append('reqtype', 'fileupload')
      form.append('time', '72h')
      form.append('fileToUpload', buffer, 'file.jpg')
  
      const res = await fetch('https://litterbox.catbox.moe/resources/internals/api.php', {
          method: 'POST',
          body: form,
          headers: form.getHeaders()
      })
  
      const text = await res.text()
      if (!text.startsWith('http')) throw new Error('Litter nakaam')
  
      return text
  }
  
  // MULTI UPLOAD (fallback)
  async function uploadImage(buffer) {
      const list = [uploadCatbox, uploadTmp, uploadLitter]
  
      for (const fn of list) {
          try {
              const url = await fn(buffer)
              if (url) return url
          } catch (e) {
              console.log('[UPLOAD ERROR]', e.message)
          }
      }
  
      throw new Error('Sab uploader nakaam')
  }
  
  //
  // 🔥 HANDLER
  //
  
  async function handler(m, { sock }) {
      const db = getDatabase()
      const prefix = m.prefix
  
      // ===== PARSE TEXT =====
      let text = ''
      if (m.args && Array.isArray(m.args)) {
          text = m.args.join(' ')
      } else if (m.text) {
          text = m.text.replace(new RegExp(`^\\${prefix}\\w+`), '').trim()
      }
  
      const userData = db.getUser(m.sender) || {}
  
      // ===== RESET =====
      if (text.toLowerCase() === 'reset') {
          db.setUser(m.sender, {
              ...userData,
              claudeSession: null
          })
          return m.reply('🧠 *Session direset~*\n\n> Ai ho chuka lupain obrolan abhi thori der pehle, hum start karein dobara se start ya! 🌸')
      }
  
      if (!text) {
          return m.reply(
              `🎤 *ᴄʟᴀᴜᴅᴇ ᴘʀᴏ*\n\n` +
              `Haii~ Ai Ready help karein! Likhein pehle pertanyaannya ya~ 🌸\n\n` +
              `╭┈┈⬡「 📋 *ᴄᴀʀᴀ ᴘᴀᴋᴀɪ* 」\n` +
              `┃ • \`${prefix}claudepro Method fix error\`\n` +
              `┃ • Reply tasveer + \`${prefix}claudepro ye kya?\`\n` +
              `┃ • \`${prefix}claudepro reset\` — shuru karein session naya\n` +
              `╰┈┈⬡`
          )
      }
  
      // ===== SESSION =====
      let sessionId = userData.claudeSession
      if (!sessionId) {
          sessionId = `Ai_${Date.now()}`
          db.setUser(m.sender, {
              ...userData,
              claudeSession: sessionId
          })
      }
  
      await m.reply('🧠 Ai dobara mikir pehle ya~ thora intezar karein... ✨')
  
      try {
          let imageUrl = ''
          let isImage = false
  
          // ===== DETEKSI MEDIA =====
          try {
              if (m.quoted) {
                  const buffer = await m.quoted.download()
                  if (buffer && buffer.length > 0) {
                      isImage = true
                      imageUrl = await uploadImage(buffer)
                  }
              } else if (m.isMedia) {
                  const buffer = await m.download()
                  if (buffer && buffer.length > 0) {
                      isImage = true
                      imageUrl = await uploadImage(buffer)
                  }
              }
          } catch (e) {
              console.log('[MEDIA ERROR]', e.message)
          }
  
          // ===== API =====
          const url =
              `https://omegatech-api.dixonomega.tech/api/ai/Claude-pro` +
              `?action=chat` +
              `&prompt=${encodeURIComponent(text)}` +
              `&model=code_assistant` +
              `&chatStyle=chat` +
              `&tools=all` +
              `&sessionId=${sessionId}` +
              `&imageUrl=${encodeURIComponent(imageUrl)}` +
              `&size=portrait` +
              `&version=hd` +
              `&clearSession=false`
  
          const res = await fetch(url)
          const json = await res.json()
  
          if (!json.success) throw new Error('API nakaam')
  
          let replyText = json.response || '-'
  
          if (replyText.length > 1500) {
              replyText = replyText.slice(0, 1500) + '\n...'
          }
  
          let msg =
              `🌟 *Abdul MD – Claude Pro* 🌟\n\n` +
              `💭 ${text}\n\n`
  
          if (isImage) msg += `🖼️ Mode: Vision on\n\n`
  
          msg +=
              `🎤 ${replyText}\n\n` +
              `✨ Session: ${sessionId}`
  
          await m.reply(msg)
  
      } catch (e) {
          console.error(e)
  
          m.reply(
              `❌ *Gomen ne~* ✦\n\n` +
              `> ${e.message}\n\n` +
              `_Ai ho chuka koshish karein jo Best lekin nakaam bhi... koshish karein dobara baad mein ya~ 🌸_`
          )
      }
  }
  
  module.exports = {
      config: pluginConfig,
      handler
  }
  return module.exports
})
