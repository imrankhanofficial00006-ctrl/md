// cr: Abdul MD
// sticker/swm — ek file: metadata + code feature (gabungan se engine3/plugins/sticker/swm.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "swm",
  "command": [
    "stickerwm",
    "stickermark",
    "colong"
  ],
  "category": "sticker",
  "desc": "Change kar raha hai packname aur author par sticker",
  "usage": ".swm <packname> ya .swm <packname>|<author>",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 5,
  "energi": 1,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/sticker").split('\\').join('/')
module.exports = __hm.plugin("sticker/swm", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/swm.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const config = __hmDef(require("../../lib/ext/config.e3.js"));
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.js"));
  const { addExifToWebp, isAnimatedWebp, DEFAULT_METADATA } = require("../../lib/ext/src/lib/haimiya-exif.js");
  
  const pluginConfig = {
      name: 'swm',
      alias: ['wm', 'stickerwm', 'stickermark', 'colong'],
      category: 'sticker',
      description: 'Change kar raha hai packname aur author par sticker',
      usage: '.swm <packname> ya .swm <packname>|<author>',
      example: '.swm BotName',
      isOwner: false,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 5,
      energi: 1,
      isEnabled: true
  }
  
  async function handler(m, { sock, config: botConfig }) {
      const quoted = m.quoted
      
      if (!quoted) {
          return m.reply(
              `🖼️ *sᴛɪᴄᴋᴇʀ ᴡᴀᴛᴇʀᴍᴀʀᴋ*\n\n` +
              `> Reply sticker ke sath caption:\n` +
              `> \`${m.prefix}swm packname\`\n\n` +
              `*ᴄᴏɴᴛᴏʜ:*\n` +
              `> \`${m.prefix}swm Abdul MD\`\n` +
              `> \`${m.prefix}swm Abdul MD|LuckyArchz\` _(packname + author)_`
          )
      }
      
      const isSticker = quoted.type === 'stickerMessage' || quoted.isSticker
      if (!isSticker) {
          return m.reply(`❌ *ɢᴀɢᴀʟ*\n\n> Paigham ko reply karein sticker, nahi hai ${quoted.type?.replace('Message', '') || 'media doosra'}`)
      }
      
      const input = m.text?.trim()
      if (!input) {
          return m.reply(
              `❌ *ɢᴀɢᴀʟ*\n\n` +
              `> Daalein packname\n\n` +
              `*ᴄᴏɴᴛᴏʜ:*\n` +
              `> \`${m.prefix}swm Abdul MD\`\n` +
              `> \`${m.prefix}swm Abdul MD|LuckyArchz\` _(+ author)_`
          )
      }
      
      let packname, author
      
      if (input.includes('|')) {
          const parts = input.split('|')
          packname = parts[0]?.trim() || ''
          author = parts[1]?.trim() || ''
      } else {
          packname = input
          author = ''
      }
      
      m.react('🕕')
      
      try {
          const buffer = await quoted.download()
          
          if (!buffer || buffer.length === 0) {
              m.react('❌')
              return m.reply(`❌ *ɢᴀɢᴀʟ*\n\n> Nakaam downloading sticker`)
          }
          
          const exifOpts = { packname, author, emojis: ['🤖'] }
          const riff = buffer.slice(0, 4).toString('ascii')
          const webpSig = buffer.length >= 12 ? buffer.slice(8, 12).toString('ascii') : ''
          const isWebp = riff === 'RIFF' && webpSig === 'WEBP'
          
          if (isWebp) {
              const stickerBuffer = await addExifToWebp(buffer, exifOpts)
              await sock.sendMessage(m.chat, {
                  sticker: stickerBuffer,
                  contextInfo: { isForwarded: true, forwardingScore: 1 }
              }, { quoted: m })
          } else {
              const isVideo = buffer.slice(0, 3).toString('hex') === '000000' ||
                              buffer.slice(4, 8).toString('ascii') === 'ftyp'
              
              if (isVideo) {
                  await sock.sendVideoAsSticker(m.chat, buffer, m, exifOpts)
              } else {
                  await sock.sendImageAsSticker(m.chat, buffer, m, exifOpts)
              }
          }
          
          m.react('✅')
          
      } catch (error) {
          console.error('[SWM] Error:', error.message)
          m.react('☢')
          m.reply(te(m.prefix, m.command, m.pushName))
      }
  }
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
