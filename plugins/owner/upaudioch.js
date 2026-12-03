// cr: Abdul MD
// owner/upaudioch — ek file: metadata + code feature (gabungan se engine7/plugins/owner/upaudioch.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "upaudioch",
  "command": [
    "upaudioch",
    "tovnsaluran",
    "uploadaudioch",
    "upaudiosaluran"
  ],
  "category": "owner",
  "desc": "Upload audio ke Channel (channel) WhatsApp",
  "usage": ".upaudioch (reply audio) <teks>",
  "owner": true,
  "group": false,
  "private": false,
  "premium": false,
  "cooldown": 10,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/owner").split('\\').join('/')
module.exports = __hm.plugin("owner/upaudioch", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/upaudioch.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const { HAIMIYA_CORE_CONFIG } = require("../../lib/ext/config.e7.js");
  const config = __hmDef(require("../../lib/ext/config.e7.js"));
  const pluginConfig = {
      name: 'upaudioch',
      alias: ['tovnsaluran', 'uploadaudioch', 'upaudiosaluran'],
      category: 'owner',
      description: 'Upload audio ke Channel (channel) WhatsApp',
      usage: '.upaudioch (reply audio) <text>',
      example: '.upaudioch Message se owner',
      isOwner: true,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 10,
      energi: 0,
      isEnabled: true
  }
  
  async function handler(m, { sock }) {
      const quoted = m.quoted
      
      if (!quoted) {
          return m.reply(
              `💕 *ᴜᴘʟᴏᴀᴅ ᴀᴜᴅɪᴏ ᴛᴏ ᴄʜᴀɴɴᴇʟ* 💕\n\n` +
              `╭━━━━━━━━━━━━━━━━━━━━━⬣\n` +
              `┃ ✦ *Method Istemal karein*\n` +
              `┃\n` +
              `┃   Reply audio ke sath caption\n` +
              `┃   ${m.prefix}upaudioch <text>\n` +
              `┃\n` +
              `┃ ✦ *Example*\n` +
              `┃\n` +
              `┃   ${m.prefix}upaudioch Info Latest!\n` +
              `┃\n` +
              `┃ 💗 *Abdul MD:* Chahte hain upload audio ke channel kya darling~?\n` +
              `╰━━━━━━━━━━━━━━━━━━━━━⬣`
          )
      }
      
      const text = m.args.join(' ') || m.text?.trim() || 'Audio se Owner'
      
      // 🔥 LEIN ID CHANNEL Se CONFIG
      const CHANNEL_ID = HAIMIYA_CORE_CONFIG.saluran?.id
      if (!CHANNEL_ID) {
          return m.reply(
              `❌ *ᴇʀʀᴏʀ*\n\n` +
              `> ID Channel nahi mila mein config!\n` +
              `> Check karein part \`Channel.id\` di config.js`
          )
      }
      
      const mime = quoted.mimetype || quoted.msg?.mimetype || ''
      
      if (!/audio/.test(mime)) {
          return m.reply(`❌ *ᴇʀʀᴏʀ*\n\n> Reply audio/awaz note jo chahte hain diupload darling~ 🥺`)
      }
      
      m.react('💕')
      await m.reply(`⏳ *ᴘʀᴏᴄᴇꜱꜱɪɴɢ...*\n\n💗 *Abdul MD:* Dobara upload audio ke channel darling~ thora intezar karein yaa 🎵`)
      
      try {
          const audioBuffer = await quoted.download()
          
          if (!audioBuffer) {
              throw new Error('Nakaam download audio')
          }
          
          await sock.sendMessage(CHANNEL_ID, {
              audio: audioBuffer,
              mimetype: 'audio/mpeg',
              ptt: true,
              contextInfo: {
                  isForwarded: true,
                  mentionedJid: [m.sender],
                  businessMessageForwardInfo: {
                      businessOwnerJid: "0@s.whatsapp.net"
                  },
                  forwardedNewsletterMessageInfo: {
                      newsletterName: `${text}`,
                      newsletterJid: CHANNEL_ID
                  }
              }
          })
          
          m.react('✅')
          
          await m.reply(
              `✅ *ᴜᴘʟᴏᴀᴅ sᴜᴄᴄᴇss*\n\n` +
              `╭━━━━━━━━━━━━━━━━━━━━━⬣\n` +
              `┃ 🎵 *ᴀᴜᴅɪᴏ*: Kamyabi se bhej diya gaya\n` +
              `┃ 📢 *ᴄʜᴀɴɴᴇʟ*: ${CHANNEL_ID}\n` +
              `┃ 📝 *ᴘᴇꜱᴀɴ*: ${text}\n` +
              `┃\n` +
              `┃ 💗 *Abdul MD:* Audio ho chuka Sent darling~ 🎤\n` +
              `╰━━━━━━━━━━━━━━━━━━━━━⬣`
          )
          
      } catch (err) {
          console.error('[UpAudioCh] Error:', err)
          m.react('💔')
          await m.reply(
              `💔 *ᴇʀʀᴏʀ*\n\n` +
              `> ${err.message}\n\n` +
              `> Koshish karein dobara ya darling~ 🥺`
          )
      }
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
