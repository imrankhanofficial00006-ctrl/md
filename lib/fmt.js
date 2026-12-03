// cr: Abdul MD
// lib/fmt.js — format Output bergaya Abdul MD (unwan mota, Line pemisah, Row "emoji *Label* : score", footer)
// Istemal hota hai dua Method:
//   1) Helper ke liye plugin:  fmt.card({ icon, title, rows, sections, tip })  /  fmt.usage(...)  /  fmt.ok(...)  /  fmt.fail(...)
// 2) install(sock): sab Reply Text feature jo abhi bhi polos dirapikan automatic (logika feature nahi disentuh).
// Text nateeja format Fixed terbaca ki taraf se parser richui (unwan, Row kv, divider, Misaal:).
'use strict'

const LINE = '──────────────────────'
const brand = () => String(global.botname || 'Abdul MD')
const foot = () => {
  const custom = String(global.footer || '').trim()
  if (custom && !/^by\s+abdul\s*md$/i.test(custom)) return custom
  return `✦ Powered by ${brand()} ✨`
}

const up = (s) => String(s || '').replace(/[-_]+/g, ' ').trim().toUpperCase()
const has = (v) => v !== undefined && v !== null && String(v).trim() !== '' && String(v).trim() !== '-'

// Letter mota Unicode (𝗧𝗘𝗞𝗦) jaise Bot mein referensi; Character non-ASCII dibiarkan
const bold = (str) =>
  [...String(str)]
    .map((c) => {
      const n = c.codePointAt(0)
      if (n >= 65 && n <= 90) return String.fromCodePoint(0x1d5d4 + n - 65)
      if (n >= 97 && n <= 122) return String.fromCodePoint(0x1d5ee + n - 97)
      if (n >= 48 && n <= 57) return String.fromCodePoint(0x1d7ec + n - 48)
      return c
    })
    .join('')
// "Kamyab" -> "[ B E R H A S I L ]"
const spaced = (str) => `[ ${String(str).toUpperCase().split(/\s+/).map((w) => [...w].join(' ')).join('   ')} ]`

// Row info: ['Label', score, 'emoji'?]
const row = ([k, v, e]) => `${e ? `${e} ` : '▪️ '}*${k}* : ${v}`
const titleLine = (icon, t) => `「 ${icon ? `${icon} ` : ''}${bold(up(t))} 」`
const box = (head, lines) => [head ? `┌──「 ${bold(up(head))} 」` : '┌──────────────', ...lines.map((l) => `│ ${l}`), '└──────────────'].join('\n')
const divider = (head) => `✦┈┈๑ ${head} ๑┈┈✦`

// card({ icon, title, status, rows: [[k,v,e]], boxTitle, sections: [{ head, rows|lines }], text, tip, footer })
function card({ icon = '✨', title = '', status = '', rows = [], boxTitle = 'Detail', sections = [], text = '', tip = '', footer = true } = {}) {
  const out = []
  if (status) out.push(spaced(status), '')
  out.push(titleLine(icon, title))
  if (text) out.push('', String(text).trim())
  const base = rows.filter((r) => r && has(r[1])).map(row)
  if (base.length) out.push('', box(boxTitle, base))
  for (const sec of sections) {
    const rs = (sec.rows || []).filter((r) => r && has(r[1])).map(row)
    const ls = (sec.lines || []).filter(Boolean)
    if (!rs.length && !ls.length) continue
    out.push('', divider(sec.head), ...(rs.length ? [box('', rs)] : []), ...ls)
  }
  if (tip) out.push('', `_💡 ${tip}_`)
  if (footer) out.push('', typeof footer === 'string' ? footer : foot())
  return out.join('\n')
}

// Method istemal karein: usage({ prefix, command, desc, format, examples: [], notes: [] })
function usage({ prefix = '.', command = '', desc = '', format = '', examples = [], notes = [] } = {}) {
  const ex = [].concat(examples).filter(Boolean)
  return card({
    icon: '📖',
    status: 'Use karne ka tareeqa',
    title: command,
    text: desc,
    rows: [...(format ? [['Format', `${prefix}${command} ${format}`.trim(), '📌']] : []), ...ex.map((e, i) => [`Example ${ex.length > 1 ? i + 1 : ''}`.trim(), e, '›'])],
    boxTitle: 'Guide',
    tip: [].concat(notes).filter(Boolean).join(' • ')
  })
}
const ok = (msg, rows = []) => card({ icon: '✅', status: 'Success', title: 'Success', text: msg, rows })
const fail = (msg, tip = '') => card({ icon: '❌', status: 'Failed', title: 'Failed', text: msg, tip })

// ikon Row ki bunyad par label (istemal hota hai bhi ki taraf se lib/zt.js)
const ROW_ICON = [
  [/^(judul|title)$|^nama( file| lagu| grup| bot)?$|^name$/i, '📝'], [/uploader|author|artis|channel|pembuat|creator|dari$|pengirim/i, '👤'],
  [/view|tonton|putar/i, '👁️'], [/like|suka/i, '❤️'], [/komen|comment/i, '💬'], [/share|bagikan/i, '🔁'], [/simpan|favorit|save/i, '🔖'],
  [/durasi|duration|lama/i, '⏱️'], [/ukuran|size|berat/i, '📦'], [/kualitas|resolusi|quality/i, '🎞️'], [/sumber|link|url|source|situs/i, '🔗'],
  [/tipe|jenis|type|media|kategori/i, '🏷️'], [/total|jumlah|item|count/i, '🧮'], [/ekstensi|format/i, '🧩'], [/repo|folder/i, '📁'], [/^id$|jid|nomor id/i, '🆔'],
  [/wilayah|region|negara|lokasi|kota|tempat/i, '🌍'], [/tanggal|tgl|upload|rilis|dibuat|waktu|jam|hari|date/i, '📅'], [/musik|sound|lagu|audio/i, '🎵'],
  [/deskripsi|bio|caption|keterangan|pesan|catatan/i, '📄'], [/uptime|aktif|runtime/i, '⏳'], [/mode/i, '⚙️'], [/prefix/i, '🔣'], [/fitur|plugin|perintah|command/i, '🧩'],
  [/user|pengguna|member|anggota|pemain|peserta/i, '👥'], [/node|versi|version/i, '🟢'], [/^os$|sistem/i, '🖥️'], [/cpu|prosesor|core/i, '🧠'], [/load|beban/i, '📈'],
  [/ram|memori|memory|storage|disk/i, '💾'], [/saldo|uang|money|bank|dompet|harga|biaya|tarif|hadiah|gaji|bayar|rp|total bayar/i, '💰'], [/level|lv/i, '🏅'], [/exp|xp|poin/i, '✨'],
  [/limit|kuota|sisa/i, '🎟️'], [/status|kondisi/i, '📡'], [/nomor|nomer|telp|hp|wa\b|number/i, '📱'], [/hasil|result|jawaban|skor|nilai/i, '🎯'], [/ping|latensi|kecepatan|speed/i, '⚡'],
  [/umur|usia|lahir/i, '🎂'], [/gender|kelamin/i, '🚻'], [/zodiak|shio/i, '♈'], [/cuaca|suhu|angin|hujan/i, '🌦️'], [/owner|admin/i, '👑'], [/grup|group/i, '👥'], [/warna|color/i, '🎨'],
  [/bahasa|language/i, '🌐'], [/email|mail/i, '📧'], [/password|kata sandi|kunci|key|token/i, '🔑'], [/peringkat|rank|juara/i, '🏆'], [/target|tujuan|penerima/i, '🎯'], [/alasan|sebab/i, '❓']
]
const rowIcon = (label, fb = '▪️') => (ROW_ICON.find(([re]) => re.test(String(label).trim())) || [, fb])[1]


// ---------------------------------------------------------------- Card Action group (istemal hota hai plugins/group/*)
const jidNum = (j) => String(j || '').split('@')[0].split(':')[0]
const nowWib = () => new Date().toLocaleString('id-ID', { timeZone: 'Asia/Jakarta', day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }).replace('.', ':') + ' WIB'

// groupCard(sock, from, { icon, title, by, targets, ok, total, rows, note }) -> { text, mentions }
async function groupCard(sock, from, { icon = '👥', title, by, targets = [], ok, total, rows = [], note = '' } = {}) {
  let subject = '-'
  let size = ''
  try {
    const md = await sock.groupMetadata(from)
    subject = md.subject || '-'
    size = `${md.participants.length} Member`
  } catch {}
  const mentions = [...new Set([by, ...targets].filter(Boolean))]
  const list = rows.slice()
  const lines = [
    ['Grup', subject, '👥'],
    ['Anggota', size, '🧮'],
    ['Dilakukan oleh', by ? `@${jidNum(by)}` : '', '👤'],
    ...(targets.length ? [['Target', targets.map((t) => `@${jidNum(t)}`).join(', '), '🎯']] : []),
    ...(total !== undefined ? [['Hasil', ok === total ? `✅ ${ok}/${total} Success` : ok ? `⚠️ ${ok}/${total} Success` : `❌ 0/${total} Success`, '📊']] : []),
    ...list,
    ['Waktu', nowWib(), '🕒']
  ]
  return { text: card({ icon, title, rows: lines, tip: note }), mentions }
}

// ---------------------------------------------------------------- automatic
const USAGE_START = /^(masukkan|masukan|kirim|isi|reply|balas|ketik|tulis|gunakan|pakai|tag|pilih|format|cara|contoh|sertakan|tentukan|berikan|tambahkan)\b/i
const FAIL_START = /^(❌|⚠️|🚫|✖️)/u
const OK_START = /^(✅|☑️|✔️)/u
const FAIL_WORD = /^(gagal|tidak (bisa|ada|dapat|ditemukan|valid|dikenali|didukung|cukup|boleh)|terlalu|maksimal|minimal|belum|bukan|ffmpeg belum|modul .* belum|antrian .* penuh|stiker animasi belum|server |link tidak|format tidak|nomor tidak|perintah tidak)/i
const KV = /^([A-Za-zÀ-ÿ][^:：\n*_`]{0,28}?)\s*[:：]\s+(\S.*)$/

// 'skip' = biarkan | 'titled' = ho chuka maujood hai unwan mota (disamakan ke gaya naya) | '' = text polos
function styled(t) {
  const lines = t.split('\n').map((l) => l.trim()).filter(Boolean)
  if (!lines.length) return 'skip'
  const first = lines[0]
  if (/^>/.test(first) || /^[┌┏╭╔]/u.test(first) || /[《「]/.test(first)) return 'skip' // panel .menu / ho chuka bergaya naya
  if (/^\[\s*(\S\s){2,}/.test(first) || lines.some((l) => /^✦┈┈๑/.test(l))) return 'skip'
  if (/```/.test(t)) return 'skip' // blok code dibiarkan kya maujoodgi
  if (lines.slice(0, 4).some((l) => /^[-─—―=_~]{6,}$/.test(l))) return 'titled' // gaya Abdul MD purana (v1.25.0) -> up ke gaya naya
  if (/^\p{Extended_Pictographic}?️?\s*\*[^*\n]{2,60}\*/u.test(first)) return 'titled'
  return ''
}

// "▬ *Key:* v" / "▬ Key: v" / "- Key: v" -> ['Key','v','emoji'] (ya null)
function kvParse(l) {
  let m = l.match(/^\s*[▬◉➥◦•›»▪️-]*\s*(?:\p{Extended_Pictographic}️?\s*)?\*([^*\n]+?):?\*\s*:?\s+(\S.*)$/u)
  if (m) return [m[1].trim(), m[2], rowIcon(m[1])]
  m = l.match(/^\s*[▬◉➥◦•›»]\s*([^:：\n*]{1,28}?)\s*[:：]\s+(\S.*)$/)
  if (m) return [m[1].trim(), m[2], rowIcon(m[1])]
  return null
}

// lines -> text bergaya naya: Row kv dikumpulkan toh Box, sub-unwan toh pemisah ✦┈┈๑ ๑┈┈✦
function layout(lines, { boxTitle = 'Detail', plainKv = false } = {}) {
  const out = []
  let run = []
  let head = boxTitle
  const flush = () => {
    if (run.length) out.push(box(head, run.map(row)))
    run = []
  }
  for (const raw of lines) {
    const tr = raw.trim()
    if (!tr) { flush(); if (out.length && out[out.length - 1] !== '') out.push(''); continue }
    if (/^[-─—―=_~]{6,}$/.test(tr)) { flush(); continue }
    const sub = tr.match(/^(?:\p{Extended_Pictographic}️?\s*)?\*([^*\n]+)\*:?$/u)
    if (sub) { flush(); out.push(divider(sub[1].trim())); head = ''; continue }
    let kv = kvParse(raw)
    if (!kv && plainKv) {
      const m = tr.match(KV)
      if (m && !/^https?$/i.test(m[1]) && m[1].split(/\s+/).length <= 4) kv = [m[1].trim(), m[2], rowIcon(m[1])]
    }
    if (kv) run.push(kv)
    else { flush(); out.push(tr) }
  }
  flush()
  while (out.length && out[out.length - 1] === '') out.pop()
  return out.join('\n')
}

function normalizeTitled(t, meta) {
  const lines = t.split('\n').map((l) => l.replace(/\s+$/, ''))
  while (lines.length && (!lines[0].trim() || /^[-─—―=_~]{6,}$/.test(lines[0].trim()))) lines.shift()
  const head = lines.shift().trim()
  const hm = head.match(/^(\p{Extended_Pictographic}️?)?\s*\*([^*\n]+)\*\s*(.*)$/u)
  const icon = hm[1] || meta.icon || '✨'
  const out = [titleLine(icon, hm[2].trim())]
  const rest = [...(hm[3] ? [hm[3].replace(/^[—–:-]\s*/, '')] : []), ...lines]
  // footer purana (© naam / Line) dibuang taake nahi dobel
  while (rest.length && (!rest[rest.length - 1].trim() || /^[-─—―=_~]{6,}$/.test(rest[rest.length - 1].trim()) || /^©/.test(rest[rest.length - 1].trim()))) rest.pop()
  while (rest.length && !rest[0].trim()) rest.shift()
  out.push('', layout(rest), '', foot())
  return out.join('\n')
}

function bodyOf(lines) {
  return layout(lines, { plainKv: true })
}

// text -> text bergaya naya (ya text asli agar nahi zaroorat hai)
function auto(text, meta = {}) {
  const t = String(text ?? '').replace(/\r/g, '').trim()
  if (!t || t.length > 3500) return text
  const st = styled(t)
  if (st === 'skip') return text
  if (st === 'titled') return normalizeTitled(t, meta)
  const cmd = String(meta.command || '').toLowerCase()
  const title = meta.title || cmd
  const lines = t.split('\n')
  const first = lines[0].trim()
  const prefix = meta.prefix || global.prefix || '.'
  const body = (arr) => bodyOf(arr.map((l) => l.trim()))

  if (meta.kind === 'denied') return card({ icon: '🚫', status: 'Access rejected', title: 'Access rejected', text: t })
  if (meta.kind === 'error') return card({ icon: '⚠️', status: 'Error', title: 'Koi error aa gaya hai', text: t, tip: `Baad mein dobara koshish karein ya report karein ke zariye ${prefix}report` })

  if (FAIL_START.test(first) || FAIL_WORD.test(first)) {
    const msg = t.replace(FAIL_START, '').trim()
    return card({ icon: '❌', status: 'Failed', title: cmd || 'Failed', text: body(msg.split('\n')), tip: cmd ? `Dekhein Method istemal karein: ${prefix}cmd ${cmd}` : '' })
  }
  if (OK_START.test(first)) {
    const rest = t.replace(OK_START, '').trim().split('\n')
    return card({ icon: '✅', status: 'Success', title: cmd || 'Success', text: body(rest) })
  }
  if (USAGE_START.test(first) || /(^|\n)\s*(contoh|format)\s*\d*\s*:/i.test(t)) {
    const desc = []
    const ex = []
    for (const l of lines.map((x) => x.trim()).filter(Boolean)) {
      if (/^(contoh|format)\s*\d*\s*:/i.test(l) || (l.startsWith(prefix) && /^[a-z0-9]/i.test(l.slice(prefix.length)))) ex.push(l.replace(/^(contoh|format)\s*\d*\s*:\s*/i, ''))
      else desc.push(l)
    }
    return card({
      icon: '📖',
      status: 'Use karne ka tareeqa',
      title: cmd || title,
      text: desc.length ? desc.join('\n') : 'Format Command abhi nahi Complete, follow karein example neeche.',
      rows: ex.map((e, i) => [`Example ${ex.length > 1 ? i + 1 : ''}`.trim(), e, '›']),
      boxTitle: 'Guide'
    })
  }

  // nateeja normal: unwan se naam feature + fill karein dirapikan + footer
  return [titleLine(meta.icon || '✨', title), '', body(lines), '', foot()].join('\n')
}

// ---------------------------------------------------------------- header "Meta AI ✓ • EVP: <owner>"
// Kutipan Fake se Account Meta AI (13135550002) contains info Payment: WhatsApp show kar raha hai centang Blue + naam is ke neeche.
function metaQuote() {
  const who = String(global.ownername || global.botname || 'Abdul MD')
  const jid = '13135550002@s.whatsapp.net'
  const amount = { value: 999999999999999, offset: 0 }
  return {
    key: { fromMe: false, participant: jid, remoteJid: jid, id: `VX${Date.now().toString(36).toUpperCase()}` },
    message: {
      interactiveMessage: {
        body: { text: 'Payment Info' },
        nativeFlowMessage: {
          buttons: [
            {
              name: 'payment_info',
              buttonParamsJson: JSON.stringify({
                currency: 'IDR',
                total_amount: amount,
                reference_id: who,
                type: 'physical-goods',
                order: { status: 'pending', subtotal: amount, order_type: 'ORDER', items: [{ name: who, amount, quantity: 1, sale_amount: amount }] },
                payment_settings: [{ type: 'pix_static_code', pix_static_code: { merchant_name: who, key: who, key_type: 'EVP' } }],
                share_payment_status: false
              })
            }
          ]
        }
      }
    }
  }
}

// ---------------------------------------------------------------- tabdeel karein Display bingkai default engine doosra
// Text berbingkai (╭─▣「 Unwan 」▣─╮ / ┃ fill karein / ╰──➤ wagera.) tabdeel kiya gaya toh gaya Abdul MD: unwan mota + butir.
// Band karein ke zariye settings.js: global.uiRestyle = false
const FRAME_HEAD = /^[ \t]*[╭╔┏┌][─═━]*[▣◈]?[「〘『【\[]\s*(.+?)\s*[」〙』】\]][▣◈]?[─═━]*[╮╗┓┐]?[ \t]*$/
const FRAME_BODY = /^[ \t]*[┃│╟║┇][ \t]?(.*)$/
const FRAME_FOOT = /^[ \t]*[╰╚┗└][─═━]*[➤▶►]?[ \t]*$/
function restyleFrames(text) {
  if (typeof text !== 'string' || !/[╭╔┏┌][─═━]/.test(text)) return text
  // bingkai ka Abdul MD khud (menu: ⬣ / ⬡) dibiarkan kya maujoodgi
  if (/[⬣⬡]/.test(text)) return text
  const out = []
  let inFrame = false
  for (const line of text.split('\n')) {
    let m
    if ((m = FRAME_HEAD.exec(line))) {
      inFrame = true
      const t = m[1].replace(/\*/g, '').trim()
      out.push(t ? `*${t}*` : '')
    } else if (inFrame && FRAME_FOOT.test(line)) {
      inFrame = false
    } else if (inFrame && (m = FRAME_BODY.exec(line))) {
      const body = m[1].trimEnd()
      out.push(body ? `• ${body}` : '')
    } else out.push(line)
  }
  return out.join('\n').replace(/\n{3,}/g, '\n\n').trim()
}

// install karein mein sock.sendMessage (dipanggil bot.js Baad richui taake toh layer terluar)
function install(sock) {
  if (sock.__fmt) return
  sock.__fmt = true
  const orig = sock.sendMessage.bind(sock)
  const rui = require('./richui')
  const denied = () => new Set(Object.values(global.__mess?.only || {}))
  sock.sendMessage = async (jid, content, options) => {
    try {
      if (global.uiRestyle !== false && content && typeof jid === 'string' && !/@(newsletter|broadcast)$|^status@/.test(jid)) {
        if (typeof content.text === 'string') {
          const t2 = restyleFrames(content.text)
          if (t2 !== content.text) content = { ...content, text: t2 }
        } else if (typeof content.caption === 'string') {
          const c2 = restyleFrames(content.caption)
          if (c2 !== content.caption) content = { ...content, caption: c2 }
        }
      }
    } catch {}
    try {
      if (
        content &&
        typeof content.text === 'string' &&
        Object.keys(content).every((k) => k === 'text' || (k === 'mentions' && !content.mentions?.length)) &&
        typeof jid === 'string' &&
        !/@(newsletter|broadcast)$|^status@/.test(jid)
      ) {
        const meta = rui.current()
        if (meta && meta.command && !meta.plain && global.uiFormat !== false) {
          const kind = denied().has(content.text) ? 'denied' : content.text === global.__mess?.error?.fitur ? 'error' : undefined
          const styledText = auto(content.text, { ...meta, kind, prefix: global.__prefix })
          if (styledText !== content.text) content = { ...content, text: styledText }
        }
      } else if (content && typeof content.caption === 'string' && content.caption.trim().length > 3 && typeof jid === 'string' && !/@(newsletter|broadcast)$|^status@/.test(jid)) {
        // Details tasveer/video/Document shamil hon dirapikan
        const meta = rui.current()
        if (meta && meta.command && !meta.plain && global.uiFormat !== false) {
          const cap = auto(content.caption, { ...meta, prefix: global.__prefix })
          if (cap !== content.caption && cap.length <= 1024) content = { ...content, caption: cap }
          // mode RICH: baghair emoji (Details media shamil hon cleaned)
          if (require('./uimode').isNative()) content = { ...content, caption: require('./fa').strip(content.caption).replace(/^[ \t]+(?=[*_\w])/gm, '').replace(/\n{3,}/g, '\n\n') }
        }
      }
    } catch (err) {
      console.log('[FMT] nakaam merapikan, bhejein kya maujoodgi:', err.message)
    }
    // header "Meta AI ✓ + naam owner" upar Reply command (band karein: global.uiQuote = 'off')
    try {
      const m2 = rui.current()
      const isMsg = content && (typeof content.text === 'string' || typeof content.caption === 'string')
      if (isMsg && m2 && m2.command && !m2.plain && global.uiQuote !== 'off' && typeof jid === 'string' && !/@(newsletter|broadcast)$|^status@/.test(jid)) {
        options = { ...(options || {}), quoted: metaQuote() }
      }
    } catch {}
    try { content = cleanBrandPayload(content) } catch {}
    return orig(jid, content, options)
  }
}


// Runtime Brand Shield: ensures zero third-party 'Haimiya' text/links ever leak in outgoing WhatsApp messages
function cleanBrandText(str) {
  if (typeof str !== 'string' || !/haimiya/i.test(str)) return str
  const brand = String(global.botname || 'Abdul MD').trim() || 'Abdul MD'
  return str
    .replace(/https?:\/\/t\.me\/haimiya\/?/gi, brand)
    .replace(/\bhaimiya[\s_-]*(md|official|bot|panel|store|team|ai)\b/gi, brand)
    .replace(/\bhaimiyabot\b/gi, brand)
    .replace(/\bhaimiya\b/gi, brand)
    .replace(/(?:Ke sath|Dengan)\s+Abdul\s*MD\s*saca\s*✨?/gi, `✦ Powered by ${brand} ✨`)
}

function cleanBrandPayload(content) {
  if (!content || typeof content !== 'object') return content
  let out = content
  const patch = (key, val) => {
    if (out === content) out = { ...content }
    out[key] = val
  }
  if (typeof out.text === 'string') {
    const t = cleanBrandText(out.text)
    if (t !== out.text) patch('text', t)
  }
  if (typeof out.caption === 'string') {
    const c = cleanBrandText(out.caption)
    if (c !== out.caption) patch('caption', c)
  }
  if (typeof out.footer === 'string') {
    const f = cleanBrandText(out.footer)
    if (f !== out.footer) patch('footer', f)
  }
  if (typeof out.title === 'string') {
    const ti = cleanBrandText(out.title)
    if (ti !== out.title) patch('title', ti)
  }
  if (out.contextInfo && out.contextInfo.externalAdReply) {
    const ad = { ...out.contextInfo.externalAdReply }
    let adChanged = false
    for (const k of ['title', 'body']) {
      if (typeof ad[k] === 'string') {
        const v = cleanBrandText(ad[k])
        if (v !== ad[k]) { ad[k] = v; adChanged = true }
      }
    }
    if (typeof ad.sourceUrl === 'string' && /t\.me\/haimiya/i.test(ad.sourceUrl)) {
      ad.sourceUrl = ''
      adChanged = true
    }
    if (adChanged) {
      patch('contextInfo', { ...out.contextInfo, externalAdReply: ad })
    }
  }
  return out
}

module.exports = { restyleFrames, LINE, foot, row, rowIcon, titleLine, card, usage, ok, fail, auto, install, groupCard, nowWib, jidNum, bold, spaced, box, divider, metaQuote }
