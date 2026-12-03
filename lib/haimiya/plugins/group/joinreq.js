// cr: Abdul MD
/**
 * © Kureza MD — Abdul MD V1
 * Created by Kureza
 *
 * Kelola Request join ho gaya Group (Group ke sath "Setujui Member naya" Active). Sirf admin; bot zaroori admin.
 * .listreq list jo waiting
 * .accreq all | <jumlah> | <nomor> accept tamam / N pehla / Number khaas
 * .tolakreq all | <jumlah> | <nomor> reject karein
 */
'use strict'

const CHUNK = 20
const SHOW = 15
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
const digits = (j) => String(j || '').split('@')[0].split(':')[0].replace(/\D/g, '')
const normNum = (n) => { let d = String(n || '').replace(/\D/g, ''); if (d.startsWith('0')) d = '62' + d.slice(1); return d }
const phoneOf = (r) => digits(r.phone_number || r.pn || r.jid)
const via = (r) => {
  const v = String(r.request_method || '').toLowerCase()
  if (v.includes('invite')) return 'ke zariye link'
  if (v.includes('linked')) return 'ke zariye komunitas'
  if (v.includes('non_admin')) return 'added member'
  return ''
}
const wib = (t) => {
  t = Number(t); if (!Number.isFinite(t) || t <= 0) return ''
  return new Date((t < 1e12 ? t * 1000 : t) + 7 * 3600e3).toISOString().replace('T', ' ').slice(0, 16) + ' WIB'
}

async function pending(sock, jid) {
  const list = await sock.groupRequestParticipantsList(jid)
  return Array.isArray(list) ? list.filter((r) => r && r.jid) : []
}

let handler = async (m, { KUREZA: sock, command, args, prefix, isCreator, Reply }) => {
  if (!m.isGroup) return Reply(global.mess?.group || 'Ye Feature sirf Group mein chal sakta hai.')
  if (!m.isAdmin && !isCreator) return Reply(global.mess?.admin || 'Ye Feature sirf Admin ke liye hai Group.')
  if (!m.isBotAdmin) return Reply(global.mess?.botAdmin || 'Jadikan bot admin pehle.')
  const cmd = String(command).toLowerCase()
  const p = prefix || '.'

  let list
  try { list = await pending(sock, m.chat) } catch (e) { return Reply('❌ Failed! Read nahi ho saka Request. Make sure karein Feature "Setujui Member naya" Active is Group mein.') }

  if (cmd === 'listreq') {
    if (!list.length) return Reply('✅ Maujood nahi hai Request join ho gaya jo waiting.')
    const rows = list.slice(0, SHOW).map((r, i) => `${i + 1}. +${phoneOf(r)}${via(r) ? ` · ${via(r)}` : ''}${wib(r.request_time) ? `\n    ${wib(r.request_time)}` : ''}`).join('\n')
    return Reply(`📥 *REQUEST JOIN HO GAYA* (${list.length})\n\n${rows}${list.length > SHOW ? `\n…dan ${list.length - SHOW} baqi` : ''}\n\n${p}accreq all | <jumlah> | <number>\n${p}tolakreq all | <jumlah> | <number>`)
  }

  const action = cmd === 'accreq' ? 'approve' : 'reject'
  const label = action === 'approve' ? 'received' : 'rejected'
  const arg = String(args[0] || '').toLowerCase()
  if (!arg) return Reply(`Format: ${p}${cmd} all | <jumlah> | <number>\nMisaal: ${p}${cmd} 5 (5 pehla) ya ${p}${cmd} 08123456789`)
  if (!list.length) return Reply('✅ Maujood nahi hai Request join ho gaya jo waiting.')

  let target
  if (arg === 'all' || arg === 'semua') target = list
  else if (/^\d{1,3}$/.test(arg)) target = list.slice(0, Math.max(1, parseInt(arg, 10)))
  else {
    const want = normNum(arg)
    target = list.filter((r) => phoneOf(r) === want || digits(r.jid) === want)
    if (!target.length) return Reply(`Number ${want} nahi maujood hai mein list Request. Dekhein *${p}listreq*.`)
  }

  let ok = 0, fail = 0
  for (let i = 0; i < target.length; i += CHUNK) {
    const part = target.slice(i, i + CHUNK).map((r) => r.jid)
    try { await sock.groupRequestParticipantsUpdate(m.chat, part, action); ok += part.length } catch { fail += part.length }
    if (i + CHUNK < target.length) await sleep(1500)
  }
  return Reply(`${action === 'approve' ? '✅' : '🚫'} ${ok} Request ${label}${fail ? `, ${fail} Failed` : ''}.`)
}

handler.command = ['listreq', 'accreq', 'tolakreq']
handler.help = ['listreq', 'accreq', 'tolakreq']
handler.tags = ['group']

module.exports = handler
