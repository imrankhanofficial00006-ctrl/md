// cr: Abdul MD
// Text-to-Speech ElevenLabs via Termai
// .elevenlabs <text>
// .elevenlabs awaz=bella speed=1.2 pitch=0 format=mp3 <text>
// reply text + .elevenlabs [Option]
const { elevenlabs } = require('../../lib/services/termai.cjs')
const { reactTo } = require('../../lib/hitoshi-compat.cjs')

const MAX_CHARS = 1000
const FORMATS = ['mp3', 'wav', 'ogg']
const DEF = { voice: 'bella', speed: 1.0, pitch: 0, format: 'mp3' }

// lein Option key=value mein start text, sisanya toh text jo dibacakan
function parse(input) {
  const opt = { ...DEF }
  const words = String(input || '').trim().split(/\s+/)
  let i = 0
  for (; i < words.length; i++) {
    const mm = words[i].match(/^(voice|speed|pitch|format|ptt)=(.+)$/i)
    if (!mm) break
    const k = mm[1].toLowerCase(), v = mm[2]
    if (k === 'voice') opt.voice = v.toLowerCase()
    else if (k === 'speed') opt.speed = Number(v)
    else if (k === 'pitch') opt.pitch = Number(v)
    else if (k === 'format') opt.format = v.toLowerCase()
    else if (k === 'ptt') opt.ptt = /^(1|true|on|ya)$/i.test(v)
  }
  return { opt, text: words.slice(i).join(' ').trim() }
}

let handler = async (m, { sock, text, prefix, command, reply }) => {
  const p = prefix || '.'
  const { opt, text: own } = parse(text)
  const q = (own || m.quoted?.text || m.quoted?.caption || '').trim()

  if (!q) {
    return reply(
`Likhein text jo chahte hain banaya gaya awaz.

*Misaal:*
${p}${command} Salam! Khush aamdeed mein Termai API.
${p}${command} awaz=bella speed=1.2 Salam sab kuch

*Option (opsional):*
• awaz=<naam>  (default: ${DEF.voice})
• speed=0.5–2   (default: ${DEF.speed})
• pitch=-12–12  (default: ${DEF.pitch})
• format=${FORMATS.join('/')}  (default: ${DEF.format})
• ptt=1 (bhejein ke taur par awaz note)

Sakta hai bhi reply text phir type karein ${p}${command}`)
  }

  if (q.length > MAX_CHARS) return reply(`Text bohot lamba hai (${q.length}). Max ${MAX_CHARS} karakter.`)
  if (!Number.isFinite(opt.speed) || opt.speed < 0.5 || opt.speed > 2) return reply('speed zaroori hai number darmiyan 0.5 aur 2.')
  if (!Number.isFinite(opt.pitch) || opt.pitch < -12 || opt.pitch > 12) return reply('pitch zaroori hai number darmiyan -12 aur 12.')
  if (!FORMATS.includes(opt.format)) return reply(`format zaroori hai ghalat ek se: ${FORMATS.join(', ')}.`)

  try {
    await reactTo(sock, m, '⏳')
    const { buffer, mime } = await elevenlabs(q, opt)
    await sock.sendMessage(m.chat, {
      audio: buffer,
      mimetype: opt.ptt ? 'audio/ogg; codecs=opus' : mime,
      ptt: !!opt.ptt
    }, { quoted: m })
    await reactTo(sock, m, '✅')
  } catch (e) {
    console.error('[TERMAI-ELEVENLABS]', e)
    await reactTo(sock, m, '❌')
    return reply(`❌ Nakaam: ${e?.message || e}`)
  }
}

handler.command = ['elevenlabs', 'eleven', 'ttsel']
handler.help = ['elevenlabs <teks>', 'elevenlabs voice=bella speed=1.2 <teks>']
handler.tags = ['ai']
handler.limit = true


module.exports = require('../../lib/hitoshi-compat.cjs').adapt(handler)