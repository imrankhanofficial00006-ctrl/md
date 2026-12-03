// cr: Abdul MD
// tools/swhd — ek file: metadata + code feature (gabungan se engine1/plugins/tools/swhd.js)
const __hm = require("../../lib/adapter/e1.js")
const __meta = {
  "name": "swhd",
  "command": [
    "swhd"
  ],
  "category": "tools",
  "desc": "Balikin document (video/Image/sticker/audio jo sent ke taur par file) toh media aslinya",
  "usage": ".swhd (reply document) [caption]",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "cooldown": 3,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/tools").split('\\').join('/')
module.exports = __hm.plugin("tools/swhd", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/swhd.js'
  const module = { exports: {} }; const exports = module.exports;
  /**
  ✧ Name    : swhd
  ✧ Category: tools
  **/
  
  const config = require("../../lib/ext/config.js")
  
  const pluginConfig = {
      name: 'swhd',
      alias: ['swhd'],
      category: 'tools',
      description: 'Balikin document (video/tasveer/sticker/audio jo bheja gaya ke taur par file) toh media aslinya',
      usage: '.swhd (reply document) [caption]',
      example: '.swhd',
      isOwner: false,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 3,
      energi: 0,
      isEnabled: true
  }
  
  /**
 * Tentuin Shape asli media se raw message type Baileys ("documentMessage",
 * "imageMessage", wagera) + mimetype.
 *
 * Agar tipenya waqai ho chuka nahi document (reply audio/Image seedha),
 * use karein kya maujoodgi. Agar document, Shape aslinya guessed se mimetype —
 * ye kasus main ye Feature: file jo sent ke taur par document dibalikin
 * toh media jo sakta played/dekha gaya seedha.
 */
  function detectKind(rawType, mimeType = '') {
      const base = (rawType || '').replace(/Message$/, '') // "documentMessage" -> "document"
      if (base && base !== 'document') return base
      if (mimeType.startsWith('video/')) return 'video'
      if (mimeType === 'image/webp') return 'sticker' // webp taqreeban hamesha sticker
      if (mimeType.startsWith('image/')) return 'image'
      if (mimeType.startsWith('audio/')) return 'audio'
      return null
  }
  
  async function handler(m, { sock }) {
      const target = m.quoted || m
      const rawMsg = target?.message?.[target?.type] || {}
      const mimeType = rawMsg.mimetype || rawMsg.mimeType || ''
  
      // Nahi maujood hai document jo mein-reply / nahi ke-detect mimetype-
      if (!target?.type || !mimeType) {
          return m.reply(
              `📦 *sᴡʜᴅ ᴘʟᴜɢɪɴ* 🎤\n\n` +
              `> Ai nahi nemu document- ye~ ✨\n\n` +
              `> ${m.prefix}swhd (reply document)\n\n` +
              `*ᴄᴏɴᴛᴏʜ:*\n` +
              `> ${m.prefix}swhd`
          )
      }
  
      await m.react('🕕')
  
      try {
          const buffer = await target.download()
          if (!buffer || buffer.length < 10) {
              throw new Error('Nakaam download media, buffer khali')
          }
  
          // Auto resend ki bunyad par Shape asli
          const kind = detectKind(target.type, mimeType)
          const caption = m.text || ''
  
          if (kind === 'video') {
              await sock.sendMessage(m.chat, { video: buffer, caption }, { quoted: m })
          } else if (kind === 'image') {
              await sock.sendMessage(m.chat, { image: buffer, caption }, { quoted: m })
          } else if (kind === 'sticker') {
              await sock.sendMessage(m.chat, { sticker: buffer }, { quoted: m })
          } else if (kind === 'audio') {
              // WhatsApp istemal karein ogg/opus sirf banayein awaz note, format doosra (mp3, m4a)
              // bheja gaya ke taur par audio normal. Audio nahi support caption.
              const isVoiceNote = /ogg|opus/i.test(mimeType)
              await sock.sendMessage(
                  m.chat,
                  { audio: buffer, mimetype: mimeType, ptt: isVoiceNote },
                  { quoted: m }
              )
          } else {
              throw new Error(`Type nahi supported: ${mimeType}`)
          }
  
          await m.react('✅')
          return m.reply(`✅ *ʙᴇʀʜᴀsɪʟ~* 🎤✨\n\n> Ye, Ai ho chuka balikin document- toh media asli`)
      } catch (error) {
          console.error('[swhd] Error:', error)
          await m.react('❌')
          return m.reply(`❌ *ᴀᴅᴜʜ, ɢᴀɢᴀʟ*\n\n> ${error.message}\n\n> Koshish karein dobara ya, Ai wada next take bakal zyada accha~`)
      }
  }
  
  module.exports = {
      config: pluginConfig,
      handler
  }
  return module.exports
})
