// cr: Abdul MD
import { rbRun, rbRegister } from '../../lib/engine/plugins.js'

// .hdvideo  (reply / bhejein video)
// Perbesar & perjelas video use karta hai ffmpeg: upscale lanczos + denoise + sharpen + koreksi Color.
// Note: ye filter ffmpeg normal, nahi hai AI. Hasilnya zyada tez & bada, lekin detail jo
// nahi maujood hai mein video asli nahi hoga appeared. Zaroorat hai ffmpeg & ffprobe Installed server par.

const feature = async () => {
  const fs = (__m => __m.default ?? __m)((await import('node:fs')))
  const path = (__m => __m.default ?? __m)((await import('node:path')))
  const os = (__m => __m.default ?? __m)((await import('node:os')))
  const crypto = (__m => __m.default ?? __m)((await import('node:crypto')))
  const { execFile } = (await import('node:child_process'))
  const { promisify } = (await import('node:util'))

  const execFileAsync = promisify(execFile)

  const MAX_BYTES = 50 * 1024 * 1024      // Size video Max
  const MAX_SECONDS = 60                  // Duration Max (beban CPU)
  const MAX_LONG_SIDE = 1920              // Side Longest nateeja Max (Full HD)
  const FFMPEG_TIMEOUT = 8 * 60 * 1000
  const DOC_THRESHOLD = 45 * 1024 * 1024  // upar ye bheja gaya ke taur par Document

  let busy = false // ek Process sekaligus, taake server nahi bhaari

  const formatBytes = (bytes) => {
    if (!bytes) return '0 B'
    const k = 1024
    const sizes = ['B', 'KB', 'MB', 'GB']
    const i = Math.min(sizes.length - 1, Math.floor(Math.log(bytes) / Math.log(k)))
    return `${parseFloat((bytes / Math.pow(k, i)).toFixed(2))} ${sizes[i]}`
  }

  const formatDuration = (seconds) => {
    const s = Math.max(0, Math.round(seconds || 0))
    return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`
  }

  const parseFps = (rate) => {
    const mt = String(rate || '').match(/^(\d+(?:\.\d+)?)\/(\d+(?:\.\d+)?)$/)
    if (!mt || !Number(mt[2])) return null
    const v = Number(mt[1]) / Number(mt[2])
    return v > 0 ? Math.round(v * 100) / 100 : null
  }

  const probe = async (file) => {
    const { stdout } = await execFileAsync('ffprobe', [
      '-v', 'error',
      '-print_format', 'json',
      '-show_format',
      '-show_streams',
      file
    ], { maxBuffer: 10 * 1024 * 1024, timeout: 60000 })

    const data = JSON.parse(stdout || '{}')
    const streams = data.streams || []
    const v = streams.find(s => s.codec_type === 'video')
    if (!v || !v.width || !v.height) throw new Error('Video nahi terbaca (nahi maujood hai stream video).')

    return {
      width: Number(v.width),
      height: Number(v.height),
      fps: parseFps(v.avg_frame_rate) || parseFps(v.r_frame_rate),
      duration: parseFloat(data.format?.duration || v.duration || 0) || 0,
      audio: streams.some(s => s.codec_type === 'audio')
    }
  }

  // Size target: 2x, lekin Side Longest nahi melebihi Full HD; hamesha genap
  const targetSize = (w, h) => {
    const long = Math.max(w, h)
    const scale = Math.min(2, MAX_LONG_SIDE / long)
    if (scale <= 1) return { w, h, scaled: false }
    const even = n => Math.max(2, Math.round(n / 2) * 2)
    return { w: even(w * scale), h: even(h * scale), scaled: true }
  }

  const runFfmpeg = (input, output, filter, hasAudio) => execFileAsync('ffmpeg', [
    '-y', '-hide_banner', '-nostdin',
    '-loglevel', 'error',
    '-i', input,
    '-vf', filter,
    '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '21', '-pix_fmt', 'yuv420p',
    ...(hasAudio ? ['-c:a', 'aac', '-b:a', '128k'] : ['-an']),
    '-movflags', '+faststart',
    output
  ], { maxBuffer: 10 * 1024 * 1024, timeout: FFMPEG_TIMEOUT })

  const handler = async (m, { sock, conn, usedPrefix, command, reply }) => {
    const client = sock || conn
    const q = m.quoted ? m.quoted : m
    const mime = (q.msg || q).mimetype || q.mtype || ''

    if (!/video|gif/.test(mime)) {
      return reply(
        `🎞️ *HD VIDEO*\n\n` +
        `Reply karein ya bhejein video ke sath caption:\n` +
        `• \`${usedPrefix + command}\`\n\n` +
        `Video diperbesar pahunch gaya 2x (Max Full HD), dipertajam, kam kiya gaya noise, aur warnanya banaya gaya zyada Alive.\n\n` +
        `_Batas: ${formatBytes(MAX_BYTES)}, Duration ${MAX_SECONDS} second. Ye filter ffmpeg, nahi hai AI, toh nateeja Best appeared mein video jo resolusinya chota ya agak buram._`
      )
    }

    if (busy) return reply('⏳ Abhi bhi maujood hai video doosra jo processed. Koshish karein dobara thora ya.')
    busy = true

    const id = `${Date.now()}_${crypto.randomBytes(4).toString('hex')}`
    const tmpIn = path.join(os.tmpdir(), `hdv_in_${id}.mp4`)
    const tmpOut = path.join(os.tmpdir(), `hdv_out_${id}.mp4`)
    const started = Date.now()

    try {
      let media
      if (typeof q.download === 'function') media = await q.download()
      else if (typeof client?.downloadMediaMessage === 'function') media = await client.downloadMediaMessage(q)

      if (!media || !Buffer.isBuffer(media)) {
        return reply('❌ Nakaam download kar raha video. Make sure karein video sakta hai played.')
      }
      if (media.length > MAX_BYTES) {
        return reply(`❌ Video bohot bada hai (${formatBytes(media.length)}). Max ${formatBytes(MAX_BYTES)}.`)
      }

      await fs.promises.writeFile(tmpIn, media)

      let meta
      try {
        meta = await probe(tmpIn)
      } catch (e) {
        if (e?.code === 'ENOENT') return reply('❌ ffmpeg/ffprobe abhi nahi Installed server par bot.')
        throw e
      }

      if (meta.duration > MAX_SECONDS) {
        return reply(`❌ Duration video bohot lamba hai (${formatDuration(meta.duration)}). Max ${MAX_SECONDS} second.`)
      }

      await reply(global.mess?.wait || '⏳ Processing video, meherbani kar ke intezar karein...')

      const t = targetSize(meta.width, meta.height)
      const scale = t.scaled ? `scale=${t.w}:${t.h}:flags=lanczos,` : ''
      // se jo sab se Complete ke jo sab se simple; aage barhein ke agla / Next agar nakaam
      const chains = [
        `${scale}hqdn3d=1:0.8:6:6,unsharp=5:5:0.8:5:5:0.4,eq=contrast=1.06:saturation=1.10:brightness=0.02`,
        `${scale}unsharp=5:5:0.8:5:5:0.4`,
        t.scaled ? `scale=${t.w}:${t.h}:flags=bicubic` : 'null'
      ]

      let lastErr = null
      for (const [i, chain] of chains.entries()) {
        try {
          await runFfmpeg(tmpIn, tmpOut, chain, meta.audio)
          if (fs.existsSync(tmpOut) && fs.statSync(tmpOut).size > 1024) { lastErr = null; break }
          throw new Error('Nateeja video khali.')
        } catch (e) {
          lastErr = e
          console.warn(`[HDVIDEO] filter #${i + 1} gagal:`, String(e?.stderr || e?.message || e).slice(0, 200))
          await fs.promises.unlink(tmpOut).catch(() => null)
        }
      }
      if (lastErr) throw new Error('Sab filter ffmpeg nakaam. Koshish karein video doosra.')

      const out = await probe(tmpOut)
      const outBuffer = await fs.promises.readFile(tmpOut)
      const took = ((Date.now() - started) / 1000).toFixed(1)

      const caption =
        `🎞️ *HD VIDEO*\n\n` +
        `• 📐 *Resolusi:* \`${meta.width}x${meta.height} ➔ ${out.width}x${out.height}\`\n` +
        `• ⏱️ *Duration:* \`${formatDuration(out.duration)}\`${out.fps ? `  • 🎬 *FPS:* \`${out.fps}\`` : ''}\n` +
        `• 📦 *Size:* \`${formatBytes(media.length)} ➔ ${formatBytes(outBuffer.length)}\`\n` +
        `• ⚙️ *Process:* \`${took}s\`` +
        (t.scaled ? '' : `\n\n_Video ho chuka Full HD ya zyada, toh sirf dipertajam baghair diperbesar._`)

      if (outBuffer.length > DOC_THRESHOLD) {
        return await client.sendMessage(m.chat, {
          document: outBuffer,
          mimetype: 'video/mp4',
          fileName: `hd_${Date.now()}.mp4`,
          caption
        }, { quoted: m })
      }

      return await client.sendMessage(m.chat, { video: outBuffer, mimetype: 'video/mp4', caption }, { quoted: m })
    } catch (err) {
      console.error('[HDVIDEO ERROR]', err)
      return reply(`❌ Process karne mein nakami hui video: ${err?.message || err}`)
    } finally {
      busy = false
      await fs.promises.unlink(tmpIn).catch(() => null)
      await fs.promises.unlink(tmpOut).catch(() => null)
    }
  }

  handler.help = ['hdvideo', 'hdvid', 'vhd']
  handler.tags = ['tools']
  handler.command = ['hdvideo']
  handler.category = 'tools'
  handler.description = 'Perbesar & pertajam video ke sath ffmpeg (upscale 2x, denoise, sharpen)'
  handler.limit = true
  handler.register = true
  return handler
}

rbRegister('tools/hdvideo', feature)

let handler = (m, ctx) => rbRun('tools/hdvideo', m, ctx)

handler.command = ['hdvideo', 'remini']
handler.help = ['hdvideo']
handler.tags = ['tools']

export default handler
