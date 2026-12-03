// cr: Abdul MD
import { rbRun, rbRegister } from '../../lib/engine/plugins.js'

// ───────── logika feature (pehle wala mein lib/) ─────────
const feature = async ({ rbG, rbLib }) => {
  const { unlinkSync, readFileSync, writeFileSync, existsSync, mkdirSync } = (await import('fs'))
  const { join } = (await import('path'))
  const { exec } = (await import('child_process'))

  const handler = async (m, { conn, sock, usedPrefix, command, reply }) => {
    const client = conn || sock
    try {
      let q = m.quoted ? m.quoted : m
      let mime = (q.msg || q).mimetype || q.mimetype || q.mediaType || (q.msg || q).mtype || q.mtype || ""
      if (q.mtype === "audioMessage" || q.msg?.audioMessage || q.message?.audioMessage) {
        mime = mime || "audio/mp4"
      }

      if (!/audio/.test(mime)) {
        return (reply || m.reply)(`*[INFO] Reply audio ya VN ke sath command ${usedPrefix + command}*`)
      }

      let tmpDir = join(process.cwd(), 'database', 'tmp')
      if (!existsSync(tmpDir)) mkdirSync(tmpDir, { recursive: true })

      let getRandom = (ext) => `${Math.floor(Math.random() * 100000)}_${Date.now()}${ext}`
      let inputPath = join(tmpDir, getRandom(".mp3"))
      let outputPath = join(tmpDir, getRandom(".mp3"))

      let media = null
      if (typeof q.download === "function") {
        media = await q.download().catch(() => null)
      }
      if (!media && typeof m.quoted?.download === "function") {
        media = await m.quoted.download().catch(() => null)
      }

      if (typeof media === "string") {
        inputPath = media
      } else if (Buffer.isBuffer(media)) {
        writeFileSync(inputPath, media)
      } else {
        return (reply || m.reply)("❌ Failed! Download nahi ho saka audio. Reply karein (reply) Message audio ya VN!")
      }

      const ffmpegFilter = "-af \"acompressor=threshold=0.1:ratio=20:attack=1:release=10,acrusher=level_in=8:level_out=18:bits=8:mode=log:aa=1\""
      exec(`ffmpeg -hide_banner -loglevel error -y -i "${inputPath}" ${ffmpegFilter} "${outputPath}"`, async (err) => {
        try {
          try { unlinkSync(inputPath) } catch {}
          if (err) return (reply || m.reply)("❌ Process karne mein error aa gaya Effect audio!")

          let buff = readFileSync(outputPath)
          await client.sendMessage(m.chat, {
            audio: buff,
            mimetype: "audio/mpeg",
            ptt: false
          }, { quoted: m })

          try { unlinkSync(outputPath) } catch {}
        } catch {
          (reply || m.reply)("Error processing audio file")
        }
      })
    } catch (e) {
      console.error(e);
      (reply || m.reply)("❌ Error aa gaya hai par Feature audio effect.")
    }
  }

  handler.help = ["distortion"]
  handler.tags = ['audio']
  handler.command = ["distortion"]
  handler.limit = true
  return handler
}

rbRegister("audio/distortion", feature)

let handler = (m, ctx) => rbRun("audio/distortion", m, ctx)

handler.command = ['distortion']
handler.help = ["distortion"]
handler.tags = ['audio']

export default handler
