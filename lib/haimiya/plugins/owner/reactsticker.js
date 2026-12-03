// cr: Abdul MD
/**
 * © Kureza MD — Abdul MD V1
 * Created by Kureza
 *
 * React Sticker — Reaction Sticker jo paste kar raha hai chat mein (messageAssociation Type 11).
 * Konsep & code asli: noxXza.exe (ReactSticker). Diadaptasi ke Abdul MD ki taraf se Kureza MD.
 *
 * .addstc (owner) reply Sticker → save karein database mein
 * .delstc <jumlah> (owner) delete karein Sticker se order sab se start
 * .clearstc (owner) sab delete karein Sticker
 * .reactstc <jumlah> reply chat target → send karein Reaction Sticker (berurutan & spinning)
 * Data: lib/database/reactstc.json
 */
'use strict'
const fs = require('fs')
const path = require('path')

const STC_PATH = path.join(__dirname, '..', '..', 'lib', 'database', 'reactstc.json')
const MAX_REACT = 100       // limit Safe per command (spam berlebihan sakta hai banayein number kena limit)
const DELAY = 500
const KEYS = ['url', 'fileSha256', 'fileEncSha256', 'mediaKey', 'mimetype', 'directPath', 'fileLength', 'mediaKeyTimestamp', 'isAnimated', 'isAvatar']

const load = () => {
  try {
    if (!fs.existsSync(STC_PATH)) { fs.mkdirSync(path.dirname(STC_PATH), { recursive: true }); fs.writeFileSync(STC_PATH, '[]') }
    const d = JSON.parse(fs.readFileSync(STC_PATH, 'utf8'))
    return Array.isArray(d) ? d : []
  } catch { return [] }
}
const save = (list) => fs.writeFileSync(STC_PATH, JSON.stringify(list, null, 2))
const idOf = (j) => String(j || '').split('@')[0].split(':')[0]
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
const running = new Set()   // ek Process Reaction per chat

let handler = async (m, { KUREZA: sock, command, args, prefix, isCreator, Reply }) => {
  const cmd = String(command).toLowerCase()
  const p = prefix || '.'
  const ownerOnly = cmd !== 'reactstc'
  if (ownerOnly && !isCreator) return Reply(global.mess?.owner || 'Ye Feature sirf Owner ke liye hai.')

  if (cmd === 'addstc') {
    if (!m.quoted) return Reply('Reply Sticker jo chahte hain added')
    if (!String(m.quoted.mtype || m.quoted.type || '').includes('sticker')) return Reply('Jo aap reply nahi sticker')
    const raw = JSON.parse(JSON.stringify(m.quoted.msg || m.quoted))
    const st = {}
    for (const k of KEYS) if (raw[k] !== undefined) st[k] = raw[k]
    if (typeof st.mediaKey !== 'string' || !st.directPath) return Reply('Data sticker nahi Complete, try karein sticker doosra')
    const list = load()
    if (list.some((s) => s.fileSha256 === st.fileSha256)) return Reply('Sticker ye pehle se maujood hai database mein')
    list.push(st); save(list)
    return Reply(`Sticker kamyab shamil kiya gaya! Total sticker: ${list.length}`)
  }

  if (cmd === 'delstc') {
    const list = load()
    if (!list.length) return Reply('Database sticker abhi bhi empty hai')
    const n = parseInt(args[0], 10)
    if (isNaN(n) || n < 1) return Reply(`Misaal: ${p}delstc 1`)
    if (n > list.length) return Reply(`Total sticker database mein sirf ${list.length}`)
    list.splice(0, n); save(list)
    return Reply(`Kamyab delete kar raha ${n} sticker. Remaining sticker: ${list.length}`)
  }

  if (cmd === 'clearstc') {
    const total = load().length
    if (!total) return Reply('Database sticker ho chuka empty')
    save([])
    return Reply(`Kamyab delete kar raha sab sticker (${total} sticker)`)
  }

  // reactstc
  if (!m.quoted) return Reply('Reply chat log jo chahte hain mein-react Sticker')
  const stickers = load()
  if (!stickers.length) return Reply(`Database sticker abhi bhi khali, add karein pehle istemal karein ${p}addstc`)
  let n = parseInt(args[0], 10)
  if (isNaN(n) || n < 1) return Reply(`Misaal: ${p}reactstc 30`)
  if (n > MAX_REACT) { n = MAX_REACT }
  if (running.has(m.chat)) return Reply('Reaction Sticker chat mein ye abhi bhi chal raha hai, wait karein complete.')

  const ctx = m.msg?.contextInfo || m.message?.extendedTextMessage?.contextInfo || {}
  const stanzaId = ctx.stanzaId || m.quoted.id || m.quoted.key?.id
  const quotedSender = ctx.participant || m.quoted.sender || m.quoted.key?.participant
  if (!stanzaId) return Reply('Failed! Read nahi ho saka Message jo mein-reply, try karein reply repeat.')
  const mine = [sock.user?.id, sock.user?.lid].filter(Boolean).map(idOf)
  const isMine = mine.includes(idOf(quotedSender)) || !!m.quoted.fromMe
  const targetKey = {
    remoteJid: m.chat,
    fromMe: isMine,
    id: stanzaId,
    ...(m.isGroup && !isMine ? { participant: quotedSender } : {})
  }

  running.add(m.chat)
  let sent = 0
  try {
    for (let i = 0; i < n; i++) {
      await sock.relayMessage(m.chat, {
        messageContextInfo: { messageAssociation: { associationType: 11, parentMessageKey: targetKey } },
        stickerMessage: stickers[i % stickers.length]
      }, {})
      sent++
      if (i < n - 1) await sleep(DELAY)
    }
  } catch (e) {
    console.error('[REACTSTC]', e.message)
    return Reply(`❌ Stop mein ${sent}/${n} reaksi: ${e.message}`)
  } finally { running.delete(m.chat) }
  if (sent < parseInt(args[0], 10)) return Reply(`ℹ️ Dibatasi Max ${MAX_REACT} Reaction per command. Sent: ${sent}.`)
}

handler.command = ['addstc', 'delstc', 'clearstc', 'reactstc']
handler.help = ['reactstc', 'addstc', 'delstc', 'clearstc']
handler.tags = ['owner']

module.exports = handler
