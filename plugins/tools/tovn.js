// cr: Abdul MD
// tools/tovn — ek file: metadata + code feature (gabungan se engine3/plugins/tools/tovn.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "tovn",
  "command": [
    "tovoicenote",
    "toptt",
    "audiotovn"
  ],
  "category": "tools",
  "desc": "Change audio/video ban gaya voice note",
  "usage": ".tovn (reply/caption audio/video)",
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
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/tools").split('\\').join('/')
module.exports = __hm.plugin("tools/tovn", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/tovn.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const { queueFFmpeg } = require("../../lib/ext/src/lib/haimiya-ffmpeg.js");
  const fs = __hmDef(require("fs"));
  const path = __hmDef(require("path"));
  const pluginConfig = {
      name: 'tovn',
      alias: ['tovoicenote', 'toptt', 'audiotovn'],
      category: 'tools',
      description: 'Change audio/video ban gaya awaz note',
      usage: '.tovn (reply/caption audio/video)',
      example: '.tovn',
      isOwner: false,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 5,
      energi: 1,
      isEnabled: true
  }
  
  async function handler(m, { sock }) {
      let mediaSource = null
      let downloadFn = null
      let isVideo = false
      
      const selfIsVideo = m.isVideo || m.type === 'videoMessage' || m.message?.videoMessage
      const selfIsAudio = m.isAudio || m.type === 'audioMessage' || m.message?.audioMessage
      
      const quotedIsVideo = m.quoted && (
          m.quoted.isVideo || 
          m.quoted.type === 'videoMessage' || 
          m.quoted.mtype === 'videoMessage' ||
          m.quoted.message?.videoMessage
      )
      const quotedIsAudio = m.quoted && (
          m.quoted.isAudio || 
          m.quoted.type === 'audioMessage' || 
          m.quoted.mtype === 'audioMessage' ||
          m.quoted.message?.audioMessage
      )
      
      if (selfIsVideo) {
          mediaSource = 'self'
          downloadFn = m.download
          isVideo = true
      } else if (selfIsAudio) {
          mediaSource = 'self'
          downloadFn = m.download
      } else if (quotedIsVideo) {
          mediaSource = 'quoted'
          downloadFn = m.quoted.download
          isVideo = true
      } else if (quotedIsAudio) {
          mediaSource = 'quoted'
          downloadFn = m.quoted.download
      }
      
      if (!mediaSource) {
          await m.reply(
              `❌ *ɢᴀɢᴀʟ*\n\n` +
              `> Nahi maujood hai audio/video jo Detected!\n\n` +
              `*Istemal ka tareeqa:*\n` +
              `> 1. Bhejein audio/video + caption \`${m.prefix}tovn\`\n` +
              `> 2. Reply audio/video ke sath \`${m.prefix}tovn\``
          )
          return
      }
  
  
      const tempDir = path.join(process.cwd(), 'temp')
      if (!fs.existsSync(tempDir)) fs.mkdirSync(tempDir, { recursive: true })
  
      const timestamp = Date.now()
      const ext = isVideo ? 'mp4' : 'mp3'
      const inputPath = path.join(tempDir, `input_${timestamp}.${ext}`)
      const outputPath = path.join(tempDir, `vn_${timestamp}.ogg`)
  
      await m.react('🕕')
      try {
          const buffer = await downloadFn()
  
          if (!buffer || buffer.length === 0) {
              await m.react('❌')
              await m.reply(
                  `❌ *ɢᴀɢᴀʟ*\n\n` +
                  `> Nahi sakta hai download kar raha media.\n` +
                  `> Media shayad ho chuka nahi Available.`
              )
              return
          }
  
          fs.writeFileSync(inputPath, buffer)
  
          const ffmpegCmd = [
              'ffmpeg -y',
              `-i "${inputPath}"`,
              '-vn',
              '-c:a libopus',
              '-b:a 128k',
              '-ar 48000',
              '-ac 1',
              '-application voip',
              `"${outputPath}"`
          ].join(' ')
  
          await queueFFmpeg(ffmpegCmd)
  
          if (!fs.existsSync(outputPath)) {
              await m.react('❌')
              await m.reply(
                  `❌ *ᴋᴏɴᴠᴇʀsɪ ɢᴀɢᴀʟ*\n\n` +
                  `> Nakaam mengkonversi ke awaz note.\n` +
                  `> Make sure karein ffmpeg terinstall ke sath sahi.`
              )
              return
          }
  
          const vnBuffer = fs.readFileSync(outputPath)
  
          await sock.sendMedia(m.chat, vnBuffer, null, m, {
              type: 'audio',
              ptt: true
          })
  
          await m.react('✅')
  
      } catch (error) {
          await m.react('❌')
          await m.reply(
              `❌ *ᴇʀʀᴏʀ*\n\n` +
              `> Koi error aa gaya hai waqt processing.\n` +
              `> _${error.message}_`
          )
      } finally {
          if (fs.existsSync(inputPath)) fs.unlinkSync(inputPath)
          if (fs.existsSync(outputPath)) fs.unlinkSync(outputPath)
      }
  }
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
