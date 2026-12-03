// cr: Abdul MD
// maker/autocrop — ek file: metadata + code feature (gabungan se engine1/plugins/maker/autocrop.js)
const __hm = require("../../lib/adapter/e1.js")
const __meta = {
  "name": "autocrop",
  "command": [
    "autocrop",
    "crop",
    "acrop"
  ],
  "category": "maker",
  "desc": "Cut Image/video automatic ke mutabiq ratio",
  "usage": ".autocrop <rasio> (reply Image/video)",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "cooldown": 10,
  "energi": 1,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/maker").split('\\').join('/')
module.exports = __hm.plugin("maker/autocrop", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/autocrop.js'
  const module = { exports: {} }; const exports = module.exports;
  const sharp = require('sharp')
  const { spawn } = require('child_process')
  const { writeFile, unlink, mkdir } = require('node:fs/promises')
  const { existsSync } = require('node:fs')
  const { join } = require('node:path')
  const os = require('node:os')
  
  const pluginConfig = {
      name: 'autocrop',
      alias: ['crop', 'acrop'],
      category: 'maker',
      description: 'Cut tasveer/video automatic ke mutabiq ratio',
      usage: '.autocrop <rasio> (reply tasveer/video)',
      example: '.autocrop 9:16',
      cooldown: 10,
      energi: 1,
      isEnabled: true
  }
  
  // Jalanin ffmpeg ke taur par child process, reject agar exit code != 0
  function runFfmpeg(args) {
      return new Promise((resolve, reject) => {
          const proc = spawn('ffmpeg', args)
          let stderr = ''
          proc.stderr.on('data', (d) => { stderr += d.toString() })
          proc.on('error', reject) // ffmpeg binary nahi mila, wagera
          proc.on('close', (code) => {
              if (code === 0) resolve()
              else reject(new Error(`ffmpeg exit code ${code}: ${stderr.slice(-500)}`))
          })
      })
  }
  
  async function cropImage(buffer, ratio) {
      return sharp(buffer)
          .resize({
              width: 1080,
              height: Math.round(1080 / ratio),
              fit: 'cover',
              position: 'center' // ✅ crop fokus ke middle
          })
          .toBuffer()
  }
  
  // Sama logic-nya kayak sharp fit:'cover' + position:'center':
  // scale video taake ghalat ek Side pas, lagatar crop Remaining kelebihannya beech mein.
  // ffmpeg filter expression use variable `a` (aspect ratio input) default ffmpeg,
  // toh nahi zaroorat hai ffprobe manual banayein read karein width/height pehle.
  async function cropVideo(inputPath, outputPath, ratio) {
      const targetW = 1080
      const targetH = Math.round(1080 / ratio)
  
      // Agar video zyada chauda se target ratio -> samain ooncha pehle (scale height),
      // chauda kelebihannya baad mein kepotong pas crop. Sebaliknya agar zyada "patla" -> samain chauda.
      const filter =
          `scale=w='if(gt(a,${ratio}),-2,${targetW})':h='if(gt(a,${ratio}),${targetH},-2)',` +
          `crop=${targetW}:${targetH}`
  
      const args = [
          '-y',
          '-i', inputPath,
          '-vf', filter,
          '-c:v', 'libx264',
          '-preset', 'veryfast',
          '-crf', '23',
          '-c:a', 'aac',
          '-movflags', '+faststart',
          outputPath
      ]
  
      await runFfmpeg(args)
  }
  
  async function handler(m, { sock }) {
      const isImage = m.isImage || (m.quoted && m.quoted.type === 'imageMessage')
      const isVideo = m.isVideo || (m.quoted && m.quoted.type === 'videoMessage')
  
      if (!isImage && !isVideo) {
          return m.reply(`✨ *Abdul MD Autocrop*\n\n> Kahan tasveer/video jo chahte hain mein-crop? 🎤`)
      }
  
      const ratioStr = m.args[0] || '1:1'
      const parts = ratioStr.split(':')
      const ratio = parseFloat(parts[0]) / parseFloat(parts[1])
  
      if (isNaN(ratio) || ratio <= 0) {
          return m.reply(`❌ *Ehh~* Format ratio ghalat! Misaal: \`9:16\` ya \`1:1\``)
      }
  
      m.react('🕕')
  
      try {
          let buffer = m.quoted?.isMedia ? await m.quoted.download() : await m.download()
  
          if (isImage) {
              const outBuffer = await cropImage(buffer, ratio)
  
              m.react('✅')
              return sock.sendMessage(m.chat, {
                  image: outBuffer,
                  caption: `✨ *Abdul MD Autocrop*\n\n> Crop ratio ${ratioStr} khatam! 📐`
              }, { quoted: m })
          }
  
          // isVideo: zaroorat hai file fisik banayein ffmpeg (nahi sakta hai se buffer seedha)
          const tmpDir = join(os.tmpdir(), 'autocrop')
          if (!existsSync(tmpDir)) await mkdir(tmpDir, { recursive: true })
  
          const inputPath = join(tmpDir, `in-${Date.now()}.mp4`)
          const outputPath = join(tmpDir, `out-${Date.now()}.mp4`)
  
          await writeFile(inputPath, buffer)
  
          try {
              await cropVideo(inputPath, outputPath, ratio)
  
              m.react('✅')
              await sock.sendMessage(m.chat, {
                  video: { url: outputPath },
                  caption: `✨ *Abdul MD Autocrop*\n\n> Crop video ratio ${ratioStr} khatam! 📐🎬`
              }, { quoted: m })
          } finally {
              // Bersihin file temp kuch bhi hasilnya (kamyab/nakaam)
              await unlink(inputPath).catch(() => {})
              await unlink(outputPath).catch(() => {})
          }
  
      } catch (e) {
          console.error('[Autocrop] Error:', e.message)
          m.react('❌')
          m.reply(
              /ffprobe|ffmpeg/i.test(e.message)
                  ? `❌ *Abdul MD Error*\n\n> Nakaam cutting video. Make sure karein \`ffmpeg\`/\`ffprobe\` terinstall server par.`
                  : `❌ *Abdul MD Error*\n\n> Nakaam cutting media.`
          )
      }
  }
  
  module.exports = { config: pluginConfig, handler }
  return module.exports
})
