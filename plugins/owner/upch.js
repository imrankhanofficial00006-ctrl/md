// cr: Abdul MD
// owner/upch — ek file: metadata + code feature (gabungan se engine3/plugins/owner/upch.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "upch",
  "command": [
    "uploadch",
    "uploadsaluran",
    "uch"
  ],
  "category": "owner",
  "desc": "Upload Image, audio, video, ya Text ke Channel",
  "usage": ".upch <id saluran> <teks opsional>",
  "owner": true,
  "group": false,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 10,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/owner").split('\\').join('/')
module.exports = __hm.plugin("owner/upch", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/upch.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const fs = __hmDef(require("fs"));
  const path = __hmDef(require("path"));
  const crypto = __hmDef(require("crypto"));
  const { exec } = require("child_process");
  const { promisify } = require("util");
  const { downloadMediaMessage } = require("../../lib/ext/src/lib/baileys.js");
  const config = __hmDef(require("../../lib/ext/config.e3.js"));
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.js"));
  
  const run = promisify(exec)
  
  const pluginConfig = {
      name: "upch",
      alias: ["uploadch", "uploadsaluran", "uch"],
      category: "owner",
      description: "Upload tasveer, audio, video, ya text ke Channel",
      usage: ".upch <id saluran> <text opsional>",
      example: ".upch 12xxx@newsletter Salam!",
      cooldown: 10,
      energi: 0,
      isOwner: true,
      isEnabled: true
  }
  
  async function toOggOpus(inputBuf) {
      const tmp = path.join(process.cwd(), "temp")
      if (!fs.existsSync(tmp)) fs.mkdirSync(tmp, { recursive: true })
      const id = crypto.randomBytes(6).toString("hex")
      const inp = path.join(tmp, `upch_in_${id}`)
      const out = path.join(tmp, `upch_out_${id}.ogg`)
      fs.writeFileSync(inp, inputBuf)
      await run(`ffmpeg -y -i "${inp}" -vn -map_metadata -1 -ac 1 -ar 48000 -c:a libopus -b:a 96k -vbr on -application audio -f ogg "${out}"`)
      const buf = fs.readFileSync(out)
      try { fs.unlinkSync(inp) } catch {}
      try { fs.unlinkSync(out) } catch {}
      return buf
  }
  
  function generateWaveform(audioBuf, samples = 64) {
      const waveform = new Uint8Array(samples)
      const chunkSize = Math.floor(audioBuf.length / samples)
      for (let i = 0; i < samples; i++) {
          const offset = i * chunkSize
          let sum = 0
          const len = Math.min(chunkSize, audioBuf.length - offset)
          for (let j = 0; j < len; j++) {
              sum += Math.abs(audioBuf[offset + j] - 128)
          }
          waveform[i] = Math.min(255, Math.floor((sum / len) * 2.5))
      }
      return waveform
  }
  
  async function handler(m, { sock }) {
      const args = m.text?.replace(/^\.upch\s+/i, '').split(" ") || []
      const chId = args[0]?.includes("@newsletter") ? args.shift() : config?.saluran?.id
      const chName = config?.saluran?.name || config?.bot?.name || "Abdul MD"
      const caption = args.join(" ").trim()
  
      const quoted = m.quoted || m
      const isImage = m.isImage || (m.quoted && m.quoted.type === 'imageMessage')
      const isVideo = m.isVideo || (m.quoted && m.quoted.type === 'videoMessage')
      const isAudio = m.type === 'audioMessage' || (m.quoted && m.quoted.type === 'audioMessage')
      const isMedia = isImage || isVideo || isAudio
  
      if (!isMedia && !caption) {
          return m.reply(
              `📤 *UPLOAD CHANNEL*\n\n` +
              `Bhejein/reply media ke sath caption:\n` +
              `  \`${m.prefix}upch 12xxx@newsletter <text opsional>\`\n\n` +
              `*Support:*\n` +
              `  🖼️ Tasveer\n` +
              `  🎥 Video\n` +
              `  🎵 Audio/VN\n` +
              `  📝 Text (baghair media)`
          )
      }
  
      await m.react("🕕")
  
      try {
          if (!isMedia && caption) {
              await sock.sendMessage(chId, { text: caption })
              await m.react("✅")
              return m.reply(`✅ Text kamyab bheja gaya ke Channel`)
          }
  
          const mediaBuf = await downloadMediaMessage(quoted, "buffer", {})
          if (!mediaBuf || mediaBuf.length < 1000) throw new Error("Media bohot chota hai ya nakaam download")
  
          if (isImage) {
              await sock.sendMessage(chId, {
                  image: mediaBuf,
                  caption: caption || undefined
              })
              await m.react("✅")
              return m.reply("✅ Tasveer kamyab bheja gaya ke Channel")
          }
  
          if (isVideo) {
              await sock.sendMessage(chId, {
                  video: mediaBuf,
                  caption: caption || undefined
              })
              await m.react("✅")
              return m.reply("✅ Video kamyab bheja gaya ke Channel")
          }
  
          if (isAudio) {
              const opusBuf = await toOggOpus(mediaBuf)
              if (opusBuf.length < 5000) throw new Error("Convert opus nakaam")
              const waveform = generateWaveform(opusBuf)
              await sock.sendMessage(chId, {
                  audio: opusBuf,
                  mimetype: "audio/ogg; codecs=opus",
                  ptt: true,
                  waveform: Array.from(waveform)
              })
              await m.react("✅")
              return m.reply("✅ Audio kamyab bheja gaya ke Channel")
          }
  
          m.reply("❌ Type media nahi supported")
      } catch (e) {
          console.error("[UpCh]", e)
          await m.react("☢")
          await m.reply(te(m.prefix, m.command, m.pushName))
      }
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
