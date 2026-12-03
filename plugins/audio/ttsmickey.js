// cr: Abdul MD
// tts/ttsmickey — ek file: metadata + code feature (gabungan se engine7/plugins/tts/ttsmickey.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "ttsmickey",
  "command": [
    "ttsmickey",
    "mickeytts",
    "ttsmickeymouse"
  ],
  "category": "audio",
  "desc": "Text to Speech ke sath Audio Mickey Mouse",
  "usage": ".ttsmickey <text>",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "cooldown": 15,
  "energi": 1,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/tts").split('\\').join('/')
module.exports = __hm.plugin("tts/ttsmickey", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/ttsmickey.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const axios = __hmDef(require("axios"));
  const { spawn } = require("child_process");
  const fs = __hmDef(require("fs"));
  const path = __hmDef(require("path"));
  const pluginConfig = {
      name: 'ttsmickey',
      alias: ['mickeytts', 'ttsmickeymouse'],
      category: 'audio',
      description: 'Text to Speech ke sath awaz Mickey Mouse',
      usage: '.ttsmickey <text>',
      example: '.ttsmickey Oh boy!',
      isOwner: false,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 15,
      energi: 1,
      isEnabled: true
  }
  
  async function convertToOpus(inputPath, outputPath) {
      return new Promise((resolve, reject) => {
          const ffmpeg = spawn('ffmpeg', ['-i', inputPath, '-c:a', 'libopus', '-b:a', '64k', '-vbr', 'on', '-compression_level', '10', '-y', outputPath])
          ffmpeg.on('close', (code) => code === 0 ? resolve(true) : reject(new Error(`FFmpeg error`)))
          ffmpeg.on('error', reject)
      })
  }
  
  async function handler(m, { sock }) {
      const text = m.text?.trim()
      if (!text) return m.reply(`🐭 *ᴍɪᴄᴋᴇʏ ᴍᴏᴜsᴇ ᴛᴛs*\n\n> Istemal karein: \`${m.prefix}ttsmickey <text>\``)
      
      m.react('🐭')
      
      try {
          const res = await axios.get(`https://api.emiliabot.my.id/tools/text-to-speech?text=${encodeURIComponent(text)}`, { timeout: 60000 })
          const voice = res.data?.result?.find(v => v.mickey_mouse && !v.error)
          if (!voice) {
              m.react('❌')
              return m.reply(`❌ Mickey Mouse awaz error. Koshish karein TTS doosra.`)
          }
          
          const tempDir = path.join(process.cwd(), 'temp')
          if (!fs.existsSync(tempDir)) fs.mkdirSync(tempDir, { recursive: true })
          
          const wavPath = path.join(tempDir, `tts_${Date.now()}.wav`)
          const opusPath = path.join(tempDir, `tts_${Date.now()}.ogg`)
          
          const audioRes = await axios.get(voice.mickey_mouse, { responseType: 'arraybuffer' })
          fs.writeFileSync(wavPath, Buffer.from(audioRes.data))
          await convertToOpus(wavPath, opusPath)
          
          await sock.sendMessage(m.chat, {
              audio: fs.readFileSync(opusPath),
              mimetype: 'audio/ogg; codecs=opus',
              ptt: true,
              contextInfo: { isForwarded: true, forwardingScore: 999, externalAdReply: { title: '🐭 Mickey Mouse TTS', body: text.substring(0, 50), mediaType: 2 } }
          }, { quoted: m })
          
          fs.unlinkSync(wavPath)
          fs.unlinkSync(opusPath)
          m.react('✅')
      } catch (err) {
          m.react('❌')
          m.reply(`❌ *ᴇʀʀᴏʀ*\n\n> ${err.message}`)
      }
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
