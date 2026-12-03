// cr: Abdul MD
import axios from 'axios'

const BASE_URL = 'https://pollchbyjiyyad-21.vercel.app'
const POST_RE = /https?:\/\/(?:www\.|m\.)?whatsapp\.com\/channel\/([A-Za-z0-9_-]+)\/(\d+)/i

function toText(v) {
  if (v == null) return ''
  if (typeof v === 'string') return v.trim()
  if (typeof v === 'number' || typeof v === 'boolean') return String(v)
  if (v instanceof Error) return v.message || String(v)
  if (typeof v === 'object') {
    for (const k of ['message', 'error', 'msg', 'detail', 'reason', 'result']) {
      const t = toText(v[k])
      if (t) return t
    }
    try { return JSON.stringify(v).slice(0, 250) } catch { return 'Unknown error' }
  }
  return String(v)
}

let handler = async (m, { text, prefix, reply }) => {
  const p = prefix || '.'
  const brand = global.botname || 'Abdul MD'
  const raw = String(text || '').trim()
  const started = Date.now()

  if (!raw) {
    return reply(`Usage:\n• ${p}votech <channel_post_link> <option>\n• ${p}votech status\n\n_Powered by ${brand}_`)
  }

  if (raw.toLowerCase() === 'status') {
    try {
      await axios.get(BASE_URL, { timeout: 10000 })
      return reply(`📡 *${brand} — Vote API Status*\n\n• Status: Online ✅\n• Time: ${Date.now() - started}ms`)
    } catch (e) {
      return reply(`❌ Vote API Offline: ${toText(e)}`)
    }
  }

  const match = raw.match(POST_RE)
  if (!match) return reply(`❌ Invalid Channel post link.\nUsage: ${p}votech <channel_post_link> <option>`)
  const cleanUrl = `https://whatsapp.com/channel/${match[1]}/${match[2]}`
  const option = raw.replace(POST_RE, '').trim()
  if (!option) return reply(`❌ Missing poll option.\nUsage: ${p}votech <channel_post_link> 1`)

  try {
    const res = await axios.post(`${BASE_URL}/api/vote`, { url: cleanUrl, pesan: option, option }, { timeout: 25000 })
    const d = res.data
    if (!d?.status) throw new Error(toText(d?.error || d?.message || 'Vote rejected'))
    const r = d.result || {}
    return reply(
      `✅ *${brand} — Poll Vote Sent*\n\n` +
      `• Post ID : #${match[2]}\n` +
      `• Option  : ${option}\n` +
      `• Success : ${r.success ?? 1} / ${r.total ?? 1}\n` +
      `• Time    : ${Date.now() - started}ms\n\n` +
      `_Powered by ${brand}_`
    )
  } catch (e) {
    return reply(`❌ Poll vote failed: ${toText(e)}`)
  }
}

handler.command = ['votech', 'votesaluran']
handler.help = ['votech']
handler.tags = ['channel']
handler.owner = true

export default handler
