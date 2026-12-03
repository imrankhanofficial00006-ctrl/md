// cr: Abdul MD
// AI audio via Termai: .songai <prompt>  |  .voicecover <model> (reply audio)
const { sse, statusMsg } = require('../../lib/services/termai.cjs')
const { pickMedia, reactTo } = require('../../lib/hitoshi-compat.cjs')

let handler = async (m, { sock, text, prefix, command, reply }) => {
  const cmd = String(command).toLowerCase()
  const p = prefix || '.'
  const q = String(text || '').trim()
  const status = statusMsg(sock, m)
  let ok = false

  try {
    if (cmd === 'songai' || cmd === 'songgenerator') {
      if (!q) return reply(`Likhein tafseel lagunya.\n\n*Misaal:* ${p}${cmd} gana pop ceria ke bare mein Vacation, Language Indonesia`)
      await reactTo(sock, m, '⏳'); await status('⏳ Waiting antrian...')
      await sse({ path: '/api/audioProcessing/song-generator', params: { prompt: q } }, async (d) => {
        const s = String(d.status || '')
        if (/queueing|generating/i.test(s)) { await status(`⏳ ${d.msg || s}`); return false }
        if (s === 'failed') throw new Error('Nakaam bana raha gana.')
        if (s === 'reject') throw new Error(d.msg || 'Request rejected.')
        if (d.result?.audioUrl) {
          await sock.sendMessage(m.chat, { text: `🎵 *${q}*\n_${d.result.tags || ''}_\n\n${d.result.lyrics || ''}` }, { quoted: m })
          await sock.sendMessage(m.chat, { audio: { url: d.result.audioUrl }, mimetype: 'audio/mp4' }, { quoted: m })
          ok = true; return true
        }
        return false
      })
    } else {
      // cover / covers (awaz changer)
      if (!q) return reply(`Sertakan naam model suaranya.\n\n*Misaal:* reply audio ke sath caption ${p}${cmd} <model>`)
      const media = pickMedia(m)
      if (!media || !/audio/.test(media.mime)) return reply(`Reply audio/VN ke sath caption ${p}${cmd} <model>`)
      await reactTo(sock, m, '⏳'); await status('⏳ Uploading audio...')
      const audio = await media.download()
      await sse({ path: '/api/audioProcessing/voice-covers', params: { model: q }, data: audio, headers: { 'Content-Type': 'application/octet-stream' } }, async (d) => {
        const s = String(d.status || '')
        if (s === 'reject') throw new Error(d.msg || 'Request rejected.')
        if (/eror|error|failed/i.test(s)) throw new Error('Process karne mein nakami hui audio.')
        if (d.result) {
          await sock.sendMessage(m.chat, { audio: { url: d.result }, mimetype: 'audio/mp4' }, { quoted: m })
          ok = true; return true
        }
        if (d.msg) await status(`⏳ ${d.msg}`)
        return false
      })
    }
    await reactTo(sock, m, ok ? '✅' : '❌')
    if (!ok) return reply('❌ Nahi maujood hai nateeja se server, koshish karein dobara.')
  } catch (e) {
    console.error('[TERMAI-AUDIO]', e)
    await reactTo(sock, m, '❌')
    return reply(`❌ Nakaam: ${e?.message || e}`)
  }
}

handler.command = ['songai', 'songgenerator', 'voicecover', 'termaicover']
handler.help = ['songai <prompt>', 'voicecover <model> (reply audio)']
handler.tags = ['ai']
handler.limit = true
handler.premium = true


module.exports = require('../../lib/hitoshi-compat.cjs').adapt(handler)