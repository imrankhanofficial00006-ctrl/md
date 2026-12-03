// cr: Abdul MD
// owner/getmp3 — ek file: metadata + code feature (gabungan se engine7/plugins/owner/getmp3.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "getmp3",
  "command": [
    "getmp3",
    "getaudio",
    "ambilmp3",
    "ambilaudio"
  ],
  "category": "owner",
  "desc": "Lein file MP3/Audio se folder assets/audio",
  "usage": ".getmp3 <nama_file.mp3>",
  "owner": true,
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
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/owner").split('\\').join('/')
module.exports = __hm.plugin("owner/getmp3", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/getmp3.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const fs = __hmDef(require("fs"));
  const path = __hmDef(require("path"));
  const config = __hmDef(require("../../lib/ext/config.e7.js"));
  const pluginConfig = {
      name: 'getmp3',
      alias: ['getaudio', 'ambilmp3', 'ambilaudio'],
      category: 'owner',
      description: 'Lein file MP3/Audio se folder assets/audio',
      usage: '.getmp3 <nama_file.mp3>',
      example: '.getmp3 Abdul MD.mp3',
      isOwner: true,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 3,
      energi: 0,
      isEnabled: true
  }
  
  async function handler(m, { sock }) {
      const args = m.args || []
      const fileName = args[0]?.trim()
      
      if (!fileName) {
          return m.reply(
              `💕 *ɢᴇᴛ ᴍᴘ3* 💕\n\n` +
              `╭━━━━━━━━━━━━━━━━━━━━━⬣\n` +
              `┃ ✦ *Method Istemal karein*\n` +
              `┃\n` +
              `┃   ${m.prefix}getmp3 <nama_file.mp3>\n` +
              `┃\n` +
              `┃ ✦ *Example*\n` +
              `┃\n` +
              `┃   ${m.prefix}getmp3 Abdul MD.mp3\n` +
              `┃\n` +
              `┃ ✦ *Dekhein list file*\n` +
              `┃   ${m.prefix}listmp3\n` +
              `╰━━━━━━━━━━━━━━━━━━━━━⬣\n\n` +
              `💗 *Abdul MD:* Chahte hain lein audio kya darling~?`
          )
      }
      
      m.react('💕')
      
      try {
          const audioPath = path.join(process.cwd(), 'assets', 'audio', fileName)
          
          if (!fs.existsSync(audioPath)) {
              m.react('💔')
              return m.reply(
                  `💔 *ᴇʀʀᴏʀ*\n\n` +
                  `> File *${fileName}* nahi mila folder mein assets/audio darling~\n\n` +
                  `> Type karein *${m.prefix}listmp3* ke liye dekhein list file jo Available 🥺`
              )
          }
          
          const audioBuffer = fs.readFileSync(audioPath)
          const fileSizeMB = (audioBuffer.length / (1024 * 1024)).toFixed(2)
          
          await sock.sendMessage(m.chat, {
              audio: audioBuffer,
              mimetype: 'audio/mpeg',
              ptt: false,
              fileName: fileName
          }, { quoted: m })
          
          m.react('✅')
          
          await m.reply(
              `💕 *ɢᴇᴛ ᴍᴘ3* 💕\n\n` +
              `╭━━━━━━━━━━━━━━━━━━━━━⬣\n` +
              `┃ ✅ *ʙᴇʀʜᴀꜱɪʟ*\n` +
              `┃\n` +
              `┃ 🎵 *ɴᴀᴍᴇ*: ${fileName}\n` +
              `┃ 📦 *ᴜᴋᴜʀᴀɴ*: ${fileSizeMB} MB\n` +
              `┃\n` +
              `┃ 💗 *Abdul MD:* Ye dia audio nya darling~ 🎶\n` +
              `╰━━━━━━━━━━━━━━━━━━━━━⬣`
          )
          
      } catch (err) {
          console.error('[GetMP3] Error:', err)
          m.react('💔')
          return m.reply(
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
