// cr: Abdul MD
// owner/sprem — ek file: metadata + code feature (gabungan se engine1/plugins/owner/sprem.js)
const __hm = require("../../lib/adapter/e1.js")
const __meta = {
  "name": "sprem",
  "command": [
    "stickerpremium",
    "premiumsticker"
  ],
  "category": "owner",
  "desc": "Change sticker normal ban gaya sticker premium",
  "usage": ".sprem [Number]",
  "owner": true,
  "group": false,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 3,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/owner").split('\\').join('/')
module.exports = __hm.plugin("owner/sprem", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/sprem.js'
  const module = { exports: {} }; const exports = module.exports;
  const { generateWAMessageFromContent, proto } = require("../../lib/baileys-compat.js")
  
  const pluginConfig = {
      name: 'sprem',
      alias: ['stickerpremium', 'premiumsticker'],
      category: 'owner',
      description: 'Change sticker normal ban gaya sticker premium',
      usage: '.sprem [number]',
      example: '.sprem',
      isOwner: true,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 3,
      energi: 0,
      isEnabled: true
  }
  
  async function handler(m, { sock }) {
      const q = m.quoted
  
      // Check karein kya reply sticker
      if (!q || !q.isSticker) {
          return m.reply(
              `⭐ *sᴛɪᴄᴋᴇʀ ᴘʀᴇᴍɪᴜᴍ*\n\n` +
              `> Reply sticker jo chahte hain banaya gaya premium!\n\n` +
              `> Usage: \`${m.prefix}sprem\``
          )
      }
  
      try {
          // Lein data sticker se quoted.paigham.stickerMessage
          const msg = q.message?.stickerMessage || q.message?.[q.type] || {}
  
          const stickerMessage = proto.Message.StickerMessage.fromObject({
              url: msg.url,
              fileSha256: msg.fileSha256,
              fileEncSha256: msg.fileEncSha256,
              mediaKey: msg.mediaKey,
              mimetype: msg.mimetype || 'image/webp',
              height: msg.height || 512,
              width: msg.width || 512,
              directPath: msg.directPath,
              fileLength: msg.fileLength,
              mediaKeyTimestamp: msg.mediaKeyTimestamp,
              isAnimated: msg.isAnimated || false,
              stickerSentTs: Date.now(),
              isAvatar: false,
              isAiSticker: true,
              premium: 1,
              isLottie: false,
              accessibilityLabel: msg.accessibilityLabel || '',
              contextInfo: {
                  stanzaId: q.id,
                  participant: q.sender,
                  remoteJid: m.chat
              }
          })
  
          let targetJid = m.chat
          const num = m.args?.[0]?.replace(/[^0-9]/g, '')
          if (num) targetJid = num + '@s.whatsapp.net'
  
          const waMsg = generateWAMessageFromContent(
              targetJid,
              { stickerMessage },
              {
                  userJid: sock.user.id,
                  quoted: m
              }
          )
  
          await sock.relayMessage(targetJid, waMsg.message, {
              messageId: waMsg.key.id
          })
  
          m.react('✅')
  
      } catch (e) {
          console.error('[sprem]', e)
          m.react('❌')
          m.reply(`❌ *Gomen ne~* ✦\n\n> ${e.message}\n\n_Ai ho chuka koshish karein jo Best lekin nakaam bhi... koshish karein dobara baad mein ya~ 🌸_`)
      }
  }
  
  module.exports = {
      config: pluginConfig,
      handler
  }
  return module.exports
})
