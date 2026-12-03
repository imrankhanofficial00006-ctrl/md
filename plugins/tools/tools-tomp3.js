// cr: Abdul MD
// tools/tools-tomp3 — ek file: metadata + code feature (gabungan se engine2/plugins/tools/tools-tomp3.js)
const __hm = require("../../lib/adapter/e2.js")
const __meta = {
  "command": ["mp3"],
  "category": "tools",
  "owner": false,
  "group": false,
  "admin": false,
  "botAdmin": false,
  "desc": "Feature mp3 (Abdul MD Pack)"
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/tools").split('\\').join('/')
module.exports = __hm.plugin("tools/tools-tomp3", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/tools-tomp3.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const { spawn } = require("child_process");
  const fs = __hmDef(require("fs"));
  const path = __hmDef(require("path"));
  const { tmpdir } = require("os");
  
  const handler = async (m, { conn, usedPrefix, command }) => {
    const quoted = m.quoted ? m.quoted : m
    const mime = (quoted.msg || quoted).mimetype || ''
    const isMedia = /video|audio/.test(mime)
  
    if (!isMedia) {
      return m.reply(`Paigham ko reply karein video/audio ke sath caption *${usedPrefix + command}*`)
    }
  
    m.reply("thora intezar karein ")
  
    try {
      const inputPath = path.join(tmpdir(), `${Date.now()}_input`)
      const outputPath = path.join(tmpdir(), `${Date.now()}_output.mp3`)
  
      const buffer = await quoted.download()
      fs.writeFileSync(inputPath, buffer)
  
      await new Promise((resolve, reject) => {
        const ffmpeg = spawn('ffmpeg', ['-i', inputPath, '-vn', '-ab', '128k', '-ar', '44100', '-y', outputPath])
        ffmpeg.on('close', (code) => {
          if (code === 0) resolve()
          else reject(new Error(`ffmpeg nakaam ke sath code ${code}`))
        })
      })
  
      await conn.sendMessage(m.chat, {
        audio: { url: outputPath },
        mimetype: 'audio/mpeg',
        ptt: false
      }, { quoted: m })
  
      fs.unlinkSync(inputPath)
      fs.unlinkSync(outputPath)
    } catch (err) {
      console.error(err)
      m.reply('Occurred error waqt mengonversi ke MP3.')
    }
  }
  
  handler.command = ['mp3']
  handler.tags = ['tools']
  handler.help = ["tomp3"]
  
  const __hmDefault = handler
  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  return __hmExports
})
