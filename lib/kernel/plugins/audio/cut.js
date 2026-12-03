// cr: Abdul MD
import { rbRun, rbRegister } from '../../lib/engine/plugins.js'

// ───────── logika feature (pehle wala mein lib/) ─────────
const feature = async ({ rbG, rbLib }) => {
  const { unlinkSync, readFileSync, writeFileSync, existsSync, mkdirSync } = (await import('fs'))
  const { join } = (await import('path'))
  const { spawn } = (await import('child_process'))

  const TIME_REGEX = /^(\d{1,2}:)?[0-5]?\d:[0-5]\d(\.\d+)?$|^\d+(\.\d+)?$/

  let handler = async (m, { conn, sock, args, usedPrefix, command, reply }) => {
      const client = conn || sock
      try {
          let q = m.quoted ? m.quoted : m
          let mime = (q.msg || q).mimetype || q.mimetype || q.mediaType || (q.msg || q).mtype || q.mtype || ''
          if (q.mtype === 'audioMessage' || q.msg?.audioMessage || q.message?.audioMessage) {
              mime = mime || 'audio/mp4'
          }

          if (!/audio/.test(mime)) {
              return (reply || m.reply)(`Reply karein vn/audio jo chahte hain tabdeel kiya gaya ke sath caption *${usedPrefix + command}*`)
          }

          if (!args[0] || !args[1] || !TIME_REGEX.test(args[0].trim()) || !TIME_REGEX.test(args[1].trim())) {
              return (reply || m.reply)(`Format waqt ghalat hai!\nMisaal: *${usedPrefix + command} 00:00:10 00:00:30*`)
          }

          const startPos = args[0].trim()
          const duration = args[1].trim()

          let tmpDir = join(process.cwd(), 'database', 'tmp')
          if (!existsSync(tmpDir)) mkdirSync(tmpDir, { recursive: true })

          let getRandom = (ext) => `${Date.now()}_${Math.floor(Math.random() * 10000)}${ext}`
          let inputPath = join(tmpDir, getRandom('.mp3'))
          let outputPath = join(tmpDir, getRandom('.mp3'))

          let media = null
          if (typeof q.download === 'function') {
              media = await q.download().catch(() => null)
          }
          if (!media && typeof m.quoted?.download === 'function') {
              media = await m.quoted.download().catch(() => null)
          }
          if (!media && client?.downloadAndSaveMediaMessage) {
              media = await client.downloadAndSaveMediaMessage(q).catch(() => null)
          }
          if (!media && client?.downloadMediaMessage) {
              media = await client.downloadMediaMessage(q).catch(() => null)
          }

          if (typeof media === 'string') {
              inputPath = media
          } else if (Buffer.isBuffer(media)) {
              writeFileSync(inputPath, media)
          } else {
              return (reply || m.reply)('❌ Failed! Download nahi ho saka audio.')
          }

          const cleanup = () => {
              try { if (existsSync(inputPath)) unlinkSync(inputPath) } catch {}
              try { if (existsSync(outputPath)) unlinkSync(outputPath) } catch {}
          }

          const ff = spawn('ffmpeg', [
              '-hide_banner',
              '-loglevel', 'error',
              '-y',
              '-ss', startPos,
              '-i', inputPath,
              '-t', duration,
              '-c', 'copy',
              outputPath
          ])

          const timer = setTimeout(() => {
              try { ff.kill('SIGKILL') } catch {}
              cleanup();
              (reply || m.reply)('❌ Pemrosesan audio melebihi time limit (timeout).')
          }, 30000)

          ff.on('close', async (code) => {
              clearTimeout(timer)
              try {
                  if (code !== 0 || !existsSync(outputPath)) {
                      cleanup()
                      return (reply || m.reply)('❌ Failed cutting audio.')
                  }

                  let buff = readFileSync(outputPath)
                  cleanup()

                  await client.sendMessage(m.chat, {
                      audio: buff,
                      mimetype: 'audio/mpeg',
                      ptt: false
                  }, { quoted: m })
              } catch {
                  cleanup();
                  (reply || m.reply)('Error processing file')
              }
          })

          ff.on('error', () => {
              clearTimeout(timer)
              cleanup();
              (reply || m.reply)('❌ Failed running FFmpeg.')
          })
      } catch (e) {
          console.error(e);
          (reply || m.reply)('❌ Error aa gaya jab cutting audio.')
      }
  }

  handler.help = ['potongaudio']
  handler.tags = ['audio']
  handler.command = ['cut'];
  handler.limit = true;
  return handler
}

rbRegister("audio/cut", feature)

let handler = (m, ctx) => rbRun("audio/cut", m, ctx)

handler.command = ['cut']
handler.help = ["cutaudio", "potongaudio"]
handler.tags = ['audio']

export default handler
