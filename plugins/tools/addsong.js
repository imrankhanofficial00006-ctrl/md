// cr: Abdul MD
// tools/addsong — ek file: metadata + code feature (gabungan se engine1/plugins/tools/addsong.js)
const __hm = require("../../lib/adapter/e1.js")
const __meta = {
  "name": "addsong",
  "command": [
    "addsong",
    "imgtosong",
    "songtovideo",
    "photosong"
  ],
  "category": "tools",
  "desc": "Merge karein Image + audio ban gaya video (Image chup + Music)",
  "usage": ".addsong (send karein Image sath sath reply audio)",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "cooldown": 10,
  "energi": 2,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/tools").split('\\').join('/')
module.exports = __hm.plugin("tools/addsong", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/addsong.js'
  const module = { exports: {} }; const exports = module.exports;
  const { queueFFmpeg } = require("../../lib/ext/src/lib/ffmpegQueue.js")
  const fs = require('fs')
  const path = require('path')
  
  const pluginConfig = {
      name: 'addsong',
      alias: ['imgtosong', 'songtovideo', 'photosong'],
      category: 'tools',
      description: 'Merge karein tasveer + audio ban gaya video (tasveer chup + gana)',
      usage: '.addsong (bhejein tasveer sath sath reply audio)',
      example: '.addsong',
      isOwner: false,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 10,
      energi: 2,
      isEnabled: true
  }
  
  async function handler(m, { sock }) {
      // ── Deteksi tasveer (se paigham waqt ye) ──
      const selfIsImage = m.isImage || m.type === 'imageMessage' || m.message?.imageMessage
  
      // ── Deteksi audio (se quoted/reply) ──
      const quotedIsAudio = m.quoted && (
          m.quoted.isAudio ||
          m.quoted.type === 'audioMessage' ||
          m.quoted.mtype === 'audioMessage' ||
          m.quoted.message?.audioMessage
      )
  
      // Validasi: zaroori hai maujood hai tasveer di paigham abhi
      if (!selfIsImage) {
          await m.reply(
              `⭐ *Ai Abdul MD AddSong!*\n\n` +
              `Eeh~? Gambarnya kahan ye? 🌸\n` +
              `Main nahi sakta hai banayein videonya baghair tasveer lho~\n\n` +
              `*Method pakainya:*\n` +
              `> 1. Reply audio/gana jo aap chahte hain~ 🎵\n` +
              `> 2. Tasveer bhejein + caption \`${m.prefix}addsong\`\n\n` +
              `> Main intezar karein ya~ 💕`
          )
          return
      }
  
      // Validasi: zaroori hai reply ke audio
      if (!quotedIsAudio) {
          await m.reply(
              `⭐ *Ai Abdul MD AddSong!*\n\n` +
              `Muu~ lagunya abhi nahi mein-reply ye! 🎶\n` +
              `Main zaroorat hai lagunya bhi banayein banayein videonya~\n\n` +
              `*Method pakainya:*\n` +
              `> 1. Reply audio/gana jo aap chahte hain~ 🎵\n` +
              `> 2. Tasveer bhejein + caption \`${m.prefix}addsong\`\n\n` +
              `> Koshish karein dobara ya~ main intezar karein! 💕`
          )
          return
      }
  
      await m.react('🎵')
      await m.reply(
          `⭐ *Ai Abdul MD AddSong!*\n\n` +
          `Thora ya~ main dobara gabungin tasveer sama lagunya~ 🌸\n` +
          `> Nahi kahan-kahan kyun, main yahan~ ✨💕`
      )
  
      const tempDir = path.join(process.cwd(), 'temp')
      if (!fs.existsSync(tempDir)) fs.mkdirSync(tempDir, { recursive: true })
  
      const ts = Date.now()
      const imgPath   = path.join(tempDir, `addsong_img_${ts}.jpg`)
      const audioPath = path.join(tempDir, `addsong_audio_${ts}.mp3`)
      const outPath   = path.join(tempDir, `addsong_out_${ts}.mp4`)
  
      try {
          const [imgBuffer, audioBuffer] = await Promise.all([
              m.download(),
              m.quoted.download()
          ])
  
          if (!imgBuffer || imgBuffer.length === 0) {
              await m.react('💔')
              await m.reply(
                  `⭐ *Ai Abdul MD AddSong!*\n\n` +
                  `Kyaa~ main nakaam download gambarnya ye~ 😢\n` +
                  `> Koshish karein bhejein repeat ya~ 🌸`
              )
              return
          }
          if (!audioBuffer || audioBuffer.length === 0) {
              await m.react('💔')
              await m.reply(
                  `⭐ *Ai Abdul MD AddSong!*\n\n` +
                  `Kyaa~ main nakaam download lagunya ye~ 😢\n` +
                  `> Koshish karein reply repeat audionya ya~ 🌸`
              )
              return
          }
  
          fs.writeFileSync(imgPath, imgBuffer)
          fs.writeFileSync(audioPath, audioBuffer)
  
          const cmd = [
              `ffmpeg -y`,
              `-loop 1 -i "${imgPath}"`,
              `-i "${audioPath}"`,
              `-c:v libx264 -preset ultrafast`,
              `-tune stillimage`,
              `-c:a aac -b:a 192k`,
              `-pix_fmt yuv420p`,
              `-vf "scale=trunc(iw/2)*2:trunc(ih/2)*2"`,
              `-shortest`,
              `"${outPath}"`
          ].join(' ')
  
          await queueFFmpeg(cmd)
  
          if (!fs.existsSync(outPath)) {
              await m.react('💔')
              await m.reply(
                  `⭐ *Ai Abdul MD AddSong!*\n\n` +
                  `Muu~ videonya nakaam banaya gaya ye~ 😔\n` +
                  `> Pastiin ffmpeg ho chuka terinstall ya~ 🌸`
              )
              return
          }
  
          const videoBuffer = fs.readFileSync(outPath)
  
          await sock.sendMessage(m.chat, {
              video: videoBuffer,
              mimetype: 'video/mp4',
              caption:
                  `⭐ *Ai Abdul MD AddSong!*\n\n` +
                  `Ja~n! Videonya ho chuka toh~ 🎵✨\n` +
                  `Tasveer + lagunya kamyab digabung lho!\n\n` +
                  `> *"Ai loves you~!"* 💕🌸`
          }, { quoted: m })
  
          await m.react('⭐')
  
      } catch (error) {
          console.error('[AddSong] Error:', error)
          await m.react('💔')
          await m.reply(
              `⭐ *Ai Abdul MD AddSong!*\n\n` +
              `Kyaa~ maujood hai jo ghalat ye, Sorry ya~ 🙏\n` +
              `> _${error.message}_\n\n` +
              `> Baad mein dobara koshish karein ya~ 💕`
          )
      } finally {
          for (const f of [imgPath, audioPath, outPath]) {
              try { if (fs.existsSync(f)) fs.unlinkSync(f) } catch (_) {}
          }
      }
  }
  
  module.exports = {
      config: pluginConfig,
      handler
  }
  return module.exports
})
