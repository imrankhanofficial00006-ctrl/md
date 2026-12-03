// cr: Abdul MD
// Theme.js — badlein Theme & wallpaper chat group (nazar aa raha hai sab member). Admin group / owner.
// Port ke CJS. Zaroorat hai API baileys: signalRepository.encryptGroupMessage + sendNode (checked waqt runtime).
const crypto = require('crypto')
const fs = require('fs')
const os = require('os')
const path = require('path')
const { getMedia } = require('../../lib/utils')

const COLOR_PRESETS = {
  pink: 'ff69b4', biru: '1e90ff', ungu: '9b59b6', hitam: '121212', hijau: '2ecc71',
  merah: 'e74c3c', kuning: 'f1c40f', oren: 'e67e22', putih: 'f5f6fa'
}
const MAX_IMG = 10 * 1024 * 1024
const normId = (jid) => String(jid || '').split('@')[0].split(':')[0]

// ── protobuf writer Min ──
class W {
  constructor() { this.b = [] }
  varint(n) {
    let v = BigInt(n)
    if (v < 0n) v += 1n << 64n
    while (v > 0x7fn) { this.b.push(Number(v & 0x7fn) | 0x80); v >>= 7n }
    this.b.push(Number(v))
    return this
  }
  tag(f, w) { return this.varint((f << 3) | w) }
  int(f, n) { return this.tag(f, 0).varint(n) }
  bool(f, v) { return this.int(f, v ? 1 : 0) }
  fixed32(f, n) { this.tag(f, 5); const x = Buffer.alloc(4); x.writeUInt32LE(n >>> 0); this.b.push(...x); return this }
  float(f, n) { this.tag(f, 5); const x = Buffer.alloc(4); x.writeFloatLE(n); this.b.push(...x); return this }
  bytes(f, buf) { this.tag(f, 2).varint(buf.length); this.b.push(...buf); return this }
  string(f, s) { return this.bytes(f, Buffer.from(String(s))) }
  done() { return Buffer.from(this.b) }
}

function encodeTheme(t) {
  const w = new W().int(1, t.settingTimestampMs || Date.now())
  if (t.clearTheme) w.bool(2, true)
  else if (t.solidColor) {
    const s = t.solidColor
    w.bytes(11, new W().fixed32(1, s.light).fixed32(2, s.dark).bool(3, s.doodle !== false).done())
  } else if (t.customImage) {
    const c = t.customImage
    w.bytes(13, new W().string(1, c.directPath).bytes(2, c.mediaKey).bytes(3, c.fileEncSha256).bytes(4, c.fileSha256).float(5, c.dimLevel || 0).done())
  }
  return w.done()
}

// ── wallpaper: enkripsi + upload ──
function encryptWallpaper(img) {
  const mediaKey = crypto.randomBytes(32)
  const exp = Buffer.from(crypto.hkdfSync('sha256', mediaKey, Buffer.alloc(32), Buffer.from('WhatsApp Chat Wallpaper Keys'), 112))
  const iv = exp.subarray(0, 16)
  const cipher = crypto.createCipheriv('aes-256-cbc', exp.subarray(16, 48), iv)
  const enc = Buffer.concat([cipher.update(img), cipher.final()])
  const mac = crypto.createHmac('sha256', exp.subarray(48, 80)).update(Buffer.concat([iv, enc])).digest().subarray(0, 10)
  const encFile = Buffer.concat([enc, mac])
  return {
    encFile, mediaKey,
    fileSha256: crypto.createHash('sha256').update(img).digest(),
    fileEncSha256: crypto.createHash('sha256').update(encFile).digest()
  }
}

async function uploadWallpaper(sock, img) {
  const { encFile, mediaKey, fileSha256, fileEncSha256 } = encryptWallpaper(img)
  const tmp = path.join(os.tmpdir(), `wp_${Date.now()}_${crypto.randomBytes(4).toString('hex')}.enc`)
  try {
    fs.writeFileSync(tmp, encFile)
    const up = await sock.waUploadToServer(tmp, { fileEncSha256B64: fileEncSha256.toString('base64'), mediaType: 'image' })
    if (!up?.directPath) throw new Error('server nahi returning directPath')
    return { directPath: up.directPath, mediaKey, fileEncSha256, fileSha256 }
  } finally {
    try { fs.unlinkSync(tmp) } catch {}
  }
}

// tasveer se paigham khud ya paigham jo mein-reply
// tasveer se paigham khud, ya se paigham tasveer jo mein-reply (getMedia ho chuka menangani kasus reply)
async function imageFrom(sock, msg) {
  const st = await getMedia(sock, msg, ['imageMessage']).catch((e) => {
    console.log('[THEME] nakaam download karein tasveer:', e && e.message || e)
    return null
  })
  return st?.buffer || null
}

async function fetchUrl(url) {
  const res = await fetch(url, { signal: AbortSignal.timeout(30000) })
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  if (!/^image\//i.test(res.headers.get('content-type') || '')) throw new Error('URL nahi hai file tasveer')
  return Buffer.from(await res.arrayBuffer())
}

module.exports = {
  name: 'tema',
  command: ['temagc', 'settemagc'], // hindari bentrok ke sath .tema (plugins/info/Theme.js = Theme Display bot)
  category: 'group',
  desc: 'Badlein Theme & wallpaper chat group',
  usage: '<#hex|warna|reset> ya reply/bhejein Photo + .tema',
  group: true,
  run: async (ctx) => {
    const { sock, msg, from, args, prefix, command, reply, isOwner } = ctx
    try {
      const q = (args || []).join(' ').trim()
      const p = prefix || '.'
      const cmd = command || 'temagc'

      const meta = await sock.groupMetadata(from).catch(() => null)
      if (!meta) return reply('❌ Nakaam fetch kar raha hai metadata group.')

      const me = sock.authState?.creds?.me || sock.user || {}
      const botIds = new Set([normId(me.id), normId(me.lid)].filter(Boolean))
      const senderNum = normId(ctx.sender)
      const isAdm = (x) => x.admin === 'admin' || x.admin === 'superadmin'
      const isSenderAdmin = meta.participants?.some((x) => (normId(x.id) === senderNum || normId(x.lid) === senderNum) && isAdm(x))
      const isBotAdmin = meta.participants?.some((x) => (botIds.has(normId(x.id)) || botIds.has(normId(x.lid))) && isAdm(x))
      if (!isSenderAdmin && !isOwner) return reply('❌ Sirf admin ke liye hai group / owner.')
      if (meta.restrict && !isBotAdmin) return reply('❌ Jadikan bot admin pehle (group ho raha dibatasi).')

      const hasImage = !!(msg?.message?.imageMessage || msg?.message?.extendedTextMessage?.contextInfo?.quotedMessage?.imageMessage)
      const urlMatch = q.match(/^(https?:\/\/\S+)$/i)
      if (!q && !hasImage) {
        return reply(
          `🎨 *THEME & WALLPAPER Group*\n\n` +
          `• \`${p}${cmd} #ff69b4\` → Color hex\n` +
          `• \`${p}${cmd} pink\` → Color tez\n  _(${Object.keys(COLOR_PRESETS).join(', ')})_\n` +
          `• Reply / bhejein Photo + \`${p}${cmd}\` → wallpaper\n` +
          `• \`${p}${cmd} <link foto>\` → wallpaper se URL\n` +
          `• \`${p}${cmd} reset\` → wapis default`
        )
      }

      if (typeof sock.signalRepository?.encryptGroupMessage !== 'function' || typeof sock.sendNode !== 'function') {
        return reply('❌ Version baileys bot ye abhi nahi supporting badlein Theme group (zaroorat hai signalRepository.encryptGroupMessage & sendNode).')
      }

      const theme = { settingTimestampMs: Date.now() }
      const preset = COLOR_PRESETS[q.toLowerCase()]
      const hex = preset || (/^#?[0-9a-f]{6}$/i.test(q) ? q.replace('#', '') : null)
      let label

      if (/^(reset|hapus|clear)$/i.test(q)) {
        theme.clearTheme = true
        label = 'Reset ke default'
      } else if (hex) {
        const c = (0xff000000 | parseInt(hex, 16)) >>> 0
        theme.solidColor = { light: c, dark: c, doodle: true }
        label = `Color #${hex.toUpperCase()}`
      } else if (hasImage || urlMatch) {
        const img = hasImage ? await imageFrom(sock, msg) : await fetchUrl(urlMatch[1])
        if (!img?.length) throw new Error('tasveer khali / nakaam downloaded')
        if (img.length > MAX_IMG) throw new Error('Size tasveer Max 10 MB')
        const up = await uploadWallpaper(sock, img)
        theme.customImage = { ...up, dimLevel: 0 }
        label = hasImage ? 'Wallpaper Photo' : 'Wallpaper se URL'
      } else {
        return reply(`Format nahi recognized. Istemal karein hex (\`#ff69b4\`), naam Color, Photo, ya \`${p}${cmd} reset\`.`)
      }

      const themeBytes = encodeTheme(theme)
      const inner = new W().int(2, 34).bytes(30, themeBytes).done()
      const payload = new W().bytes(12, inner).done()

      const mode = meta.addressingMode || 'lid'
      const meId = mode === 'lid' && me.lid ? me.lid : me.id
      const padFn = require('@whiskeysockets/baileys').writeRandomPadMax16
      const padded = typeof padFn === 'function' ? padFn(payload) : payload
      const { ciphertext } = await sock.signalRepository.encryptGroupMessage({ group: from, data: padded, meId })

      const idFn = require('@whiskeysockets/baileys').generateMessageIDV2
      await sock.sendNode({
        tag: 'message',
        attrs: { id: typeof idFn === 'function' ? idFn(me.id) : crypto.randomBytes(10).toString('hex').toUpperCase(), to: from, type: 'media', addressing_mode: mode },
        content: [{ tag: 'enc', attrs: { v: '2', type: 'skmsg', mediatype: 'chat_theme' }, content: ciphertext }]
      })
      return reply(`✅ Theme group tabdeel kiya gaya!\n🎨 ${label}`)
    } catch (err) {
      console.log('[THEME] error:', err && err.stack || err)
      return reply(`❌ Nakaam change Theme group:\n> ${String(err && err.message || err).slice(0, 200)}`)
    }
  }
}
