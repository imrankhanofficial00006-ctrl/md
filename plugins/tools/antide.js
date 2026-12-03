// cr: Abdul MD
// tools/antide — ek file: metadata + code feature (gabungan se engine8/plugins/tools/antide.js)
const __hm = require("../../lib/adapter/e8.js")
const __meta = {
  "name": "antide",
  "command": [
    "antide",
    "ad",
    "recall"
  ],
  "category": "tools",
  "desc": "Showing fill karein Message asli (Text/Image/video/sticker) jo ho chuka deleted, taken se Message log jo me-reply Message wo",
  "usage": ".antide (reply Message log jo me-reply Message jo ho chuka deleted)",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 3,
  "energi": 1,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/tools").split('\\').join('/')
module.exports = __hm.plugin("tools/antide", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/antide.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.e8.js"));
  
  const pluginConfig = {
      name: 'antide',
      alias: ['ad', 'recall'],
      category: 'tools',
      description: 'Showing fill karein paigham asli (text/tasveer/video/sticker) jo ho chuka delete kiya gaya, taken se paigham shakhs jo me-reply paigham wo',
      usage: '.antide (reply paigham shakhs jo me-reply paigham jo ho chuka delete kiya gaya)',
      example: '.antide',
      isOwner: false,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 3,
      energi: 1,
      isEnabled: true
  }
  
  function getEmbeddedQuoted(quotedRaw) {
      if (!quotedRaw || !quotedRaw.message) return null
  
      const msgTypes = Object.keys(quotedRaw.message)
      for (const type of msgTypes) {
          const content = quotedRaw.message[type]
          if (content?.contextInfo?.quotedMessage) {
              return {
                  message: content.contextInfo.quotedMessage,
                  participant: content.contextInfo.participant,
                  stanzaId: content.contextInfo.stanzaId
              }
          }
      }
      return null
  }
  
  function detectType(waMessage) {
      if (waMessage.imageMessage) return 'image'
      if (waMessage.videoMessage) return 'video'
      if (waMessage.stickerMessage) return 'sticker'
      if (waMessage.audioMessage) return 'audio'
      if (waMessage.conversation || waMessage.extendedTextMessage) return 'text'
      return null
  }
  
  function getText(waMessage) {
      return (
          waMessage.conversation ||
          waMessage.extendedTextMessage?.text ||
          waMessage.imageMessage?.caption ||
          waMessage.videoMessage?.caption ||
          ''
      )
  }
  
  async function handler(m, { sock }) {
      if (!m.quoted) {
          await m.reply(
              `🗑️ *ᴀɴᴛɪᴅᴇ*\n\n` +
              `Paigham ko reply karein koi shakhs jo isinya me-reply paigham doosra jo ho chuka delete kiya gaya, ke sath caption:\n` +
              `\`${m.prefix}antide\`\n\n` +
              `Bot hoga lein fill karein paigham asli (text/tasveer/video/sticker) jo Saved mein mein reply wo.`
          )
          return
      }
  
      try {
          console.log('========== [antide] DEBUG m.quoted ==========')
          console.log(JSON.stringify(m.quoted, (key, value) => {
              if (value && (value.type === 'Buffer' || value instanceof Uint8Array)) {
                  return `[Buffer ${value.data?.length ?? value.length ?? 0} bytes]`
              }
              return value
          }, 2))
          console.log('========== [antide] keys of m.quoted.paigham (agar maujood hai) ==========')
          console.log(m.quoted.message ? Object.keys(m.quoted.message) : 'm.quoted.message maujood nahi hai')
          console.log('==============================================')
      } catch (e) {
          console.log('[antide] nakaam debug log:', e.message)
      }
  
      const quotedRaw = m.quoted.message ? m.quoted : (m.quoted.msg || m.quoted)
      const embedded = getEmbeddedQuoted(quotedRaw)
  
      if (!embedded) {
          await m.reply(
              `❌ Paigham jo aap reply wo nahi hai reply ke paigham doosra (nahi maujood hai quotedMessage).\n\n` +
              `💡 Make sure karein alurnya: A bhejein paigham → B reply paigham A → aap reply paigham B istemal karein \`${m.prefix}antide\`.`
          )
          return
      }
  
      const waMsg = embedded.message
      const type = detectType(waMsg)
  
      if (!type) {
          await m.reply('❌ Type paigham asli nahi recognized/nahi supported.')
          return
      }
  
      await m.react('🕕')
  
      try {
          if (type === 'text') {
              const text = getText(waMsg)
              await m.reply(`🗑️ *Paigham jo delete kiya gaya:*\n\n${text || '(kosong)'}`)
              await m.react('✅')
              return
          }
  
          const { downloadMediaMessage } = await import('@whiskeysockets/baileys')
  
          const fakeMsg = {
              key: {
                  remoteJid: m.chat,
                  id: embedded.stanzaId || `ANTIDE${Date.now()}`,
                  participant: embedded.participant || m.quoted.sender || undefined
              },
              message: waMsg
          }
  
          const buffer = await downloadMediaMessage(
              fakeMsg,
              'buffer',
              {},
              { logger: console, reuploadRequest: sock.updateMediaMessage }
          )
  
          const caption = `🗑️ *${type === 'image' ? 'Photo' : type === 'video' ? 'Video' : 'Media'} jo delete kiya gaya*\n${getText(waMsg)}`.trim()
  
          if (type === 'image') {
              await sock.sendMessage(m.chat, { image: buffer, caption }, { quoted: m })
          } else if (type === 'video') {
              await sock.sendMessage(m.chat, { video: buffer, caption }, { quoted: m })
          } else if (type === 'sticker') {
              await sock.sendMessage(m.chat, { sticker: buffer }, { quoted: m })
          } else if (type === 'audio') {
              await sock.sendMessage(m.chat, { audio: buffer, mimetype: 'audio/mp4' }, { quoted: m })
          }
  
          await m.react('✅')
  
      } catch (error) {
          console.error('[antide] error:', error.message || error)
          m.reply(te(m.prefix, m.command, m.pushName))
          await m.react('❌')
      }
  }
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
