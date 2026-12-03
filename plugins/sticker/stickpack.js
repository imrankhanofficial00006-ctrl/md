// cr: Abdul MD
// Port se 'plugin naya' (stick_pack.js) — logika & text output sama ke sath plugin asal; executed ke zariye lib/haimiya.js.
const S = require("../../lib/adapter/core.js")
const crypto = require('crypto')
const https = require('https')
const JSZip = require('jszip')
const path = require('path')
const fs = require('fs')

function getStickerStore(db, sender) {
  const raw = db.raw()
  if (!raw.sticker) raw.sticker = {}
  if (!raw.sticker[sender]) raw.sticker[sender] = []

  for (const item of raw.sticker[sender]) {
    if (typeof item.buffer !== 'string') {
      item.buffer = Buffer.from(toBuffer(item.buffer)).toString('base64')
    }
  }

  return { pack: raw.sticker[sender] }
}

function saveStickerStore(db) {
  db.saveDatabase()
}

function toBuffer(value) {
  if (Buffer.isBuffer(value)) return value
  if (value && value.type === 'Buffer' && Array.isArray(value.data)) return Buffer.from(value.data)
  if (typeof value === 'string') return Buffer.from(value, 'base64')
  throw new Error('Format buffer nahi recognized')
}

function sha256Of(stickerMessage) {
  return Buffer.from(stickerMessage.fileSha256).toString('hex')
}

function sha256(buffer) {
  return crypto.createHash('sha256').update(buffer).digest()
}

function toB64Url(buffer) {
  return Buffer.from(buffer)
    .toString('base64')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/g, '')
}

function isWebP(buffer) {
  return buffer.length >= 12 &&
    buffer.toString('ascii', 0, 4) === 'RIFF' &&
    buffer.toString('ascii', 8, 12) === 'WEBP'
}

function isAnimatedWebP(buffer) {
  if (!isWebP(buffer)) return false
  let offset = 12
  while (offset < buffer.length - 8) {
    const chunk = buffer.toString('ascii', offset, offset + 4)
    const size = buffer.readUInt32LE(offset + 4)
    if (chunk === 'VP8X' && (buffer[offset + 8] & 0x02)) return true
    if (chunk === 'ANIM' || chunk === 'ANMF') return true
    offset += 8 + size + (size % 2)
  }
  return false
}

function classifySticker(buffer, stickerMessage) {
  if (stickerMessage.isLottie) {
    return { ext: 'json', mimetype: 'application/json', isAnimated: true, isLottie: true }
  }
  return { ext: 'webp', mimetype: 'image/webp', isAnimated: isAnimatedWebP(buffer), isLottie: false }
}

async function makeTrayWebp(buffer) {
  const sharp = (await import('sharp')).default
  return await sharp(buffer, { animated: false })
    .resize(252, 252, { fit: 'cover' })
    .webp()
    .toBuffer()
}

async function makeBlankTrayWebp() {
  const sharp = (await import('sharp')).default
  return await sharp({
    create: { width: 252, height: 252, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } }
  }).webp().toBuffer()
}

async function makeThumbnailJpeg(buffer) {
  const sharp = (await import('sharp')).default
  return await sharp(buffer)
    .resize(252, 252, { fit: 'cover' })
    .jpeg()
    .toBuffer()
}

async function uploadToServer(sock, buffer, { hkdf, mediaPath, mediaKey = crypto.randomBytes(32) }) {
  const expanded = Buffer.from(
    crypto.hkdfSync('sha256', mediaKey, Buffer.alloc(32), Buffer.from(hkdf), 112)
  )

  const iv = expanded.subarray(0, 16)
  const cipherKey = expanded.subarray(16, 48)
  const macKey = expanded.subarray(48, 80)

  const cipher = crypto.createCipheriv('aes-256-cbc', cipherKey, iv)
  const encrypted = Buffer.concat([cipher.update(buffer), cipher.final()])

  const mac = crypto
    .createHmac('sha256', macKey)
    .update(iv)
    .update(encrypted)
    .digest()
    .subarray(0, 10)

  const encBuffer = Buffer.concat([encrypted, mac])
  const fileSha256 = sha256(buffer)
  const fileEncSha256 = sha256(encBuffer)

  const iq = await sock.query({
    tag: 'iq',
    attrs: {
      id: sock.generateMessageTag?.() ?? Date.now().toString(),
      to: 's.whatsapp.net',
      type: 'set',
      xmlns: 'w:m',
    },
    content: [{ tag: 'media_conn', attrs: {} }],
  })

  const mediaConn = iq.content?.find(v => v.tag === 'media_conn')
  if (!mediaConn) throw new Error('media_conn nahi mila')

  const auth = mediaConn.attrs?.auth
  if (!auth) throw new Error('auth media_conn nahi mila')

  const hosts = (mediaConn.content || [])
    .filter(v => v.tag === 'host')
    .map(v => v.attrs?.hostname)
    .filter(Boolean)

  if (!hosts.length) throw new Error('host upload nahi mila')

  const token = encodeURIComponent(
    fileEncSha256.toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '')
  )

  let lastError
  for (const host of hosts) {
    try {
      const json = await new Promise((resolve, reject) => {
        const url = new URL(
          `https://${host}${mediaPath}/${token}?auth=${encodeURIComponent(auth)}&token=${token}`
        )
        const req = https.request({
          hostname: url.hostname,
          port: 443,
          path: url.pathname + url.search,
          method: 'POST',
          headers: {
            Origin: 'https://web.whatsapp.com',
            Referer: 'https://web.whatsapp.com/',
            'Content-Type': 'application/octet-stream',
            'Content-Length': encBuffer.length,
          },
        }, (res) => {
          let body = ''
          res.on('data', c => body += c)
          res.on('end', () => {
            if (res.statusCode < 200 || res.statusCode >= 300)
              return reject(new Error(`Upload nakaam ${res.statusCode}: ${body}`))
            try { resolve(JSON.parse(body)) }
            catch { reject(new Error(`Response nahi hai JSON: ${body}`)) }
          })
        })
        req.on('error', reject)
        req.write(encBuffer)
        req.end()
      })

      const directPath = json.direct_path ?? json.directPath ?? json.url ?? json.path
      if (!directPath) throw new Error('directPath nahi mila')

      return { mediaKey, fileLength: buffer.length, fileSha256, fileEncSha256, directPath, ...json }
    } catch (e) {
      lastError = e
    }
  }

  throw lastError ?? new Error('Sab host upload nakaam')
}

async function sendCustomStickerPack(sock, m, pack) {
  const zip = new JSZip()
  const stickersMetadata = []
  const hydrated = pack.map(item => ({ ...item, buffer: toBuffer(item.buffer) }))

  for (const item of hydrated) {
    const fileName = `${toB64Url(sha256(item.buffer))}.${item.ext}`
    zip.file(fileName, item.buffer)
    stickersMetadata.push({
      fileName,
      isAnimated: item.isAnimated,
      emojis: [''],
      accessibilityLabel: '',
      isLottie: item.isLottie,
      mimetype: item.mimetype,
    })
  }

  const trayIconFileName = 'tray_icon.webp'
  const traySource = hydrated.find(v => !v.isLottie)?.buffer
  const trayBuffer = traySource ? await makeTrayWebp(traySource) : await makeBlankTrayWebp()

  zip.file(trayIconFileName, trayBuffer)

  const archive = await zip.generateAsync({ type: 'nodebuffer', compression: 'STORE' })

  const packUpload = await uploadToServer(sock, archive, {
    hkdf: 'WhatsApp Sticker Pack Keys',
    mediaPath: '/mms/sticker-pack',
  })

  const thumbnailBuffer = await makeThumbnailJpeg(trayBuffer)

  const thumbUpload = await uploadToServer(sock, thumbnailBuffer, {
    hkdf: 'WhatsApp Sticker Pack Thumbnail Keys',
    mediaPath: '/mms/thumbnail-sticker-pack',
    mediaKey: packUpload.mediaKey,
  })

  await sock.relayMessage(
    m.chat,
    {
      messageContextInfo: {
        messageSecret: crypto.randomBytes(32),
      },
      stickerPackMessage: {
        stickerPackId: 'Pack_' + crypto.randomBytes(8).toString('hex'),
        name: global.namaOwner,
        publisher: global.namaBot,
        packDescription: 'WhatsApp bot using Baileys',
        stickers: stickersMetadata,
        fileLength: packUpload.fileLength,
        fileSha256: packUpload.fileSha256,
        fileEncSha256: packUpload.fileEncSha256,
        mediaKey: packUpload.mediaKey,
        directPath: packUpload.directPath,
        mediaKeyTimestamp: Math.floor(Date.now() / 1000),
        stickerPackSize: packUpload.fileLength,
        stickerPackOrigin: 2,
        trayIconFileName,
        thumbnailDirectPath: thumbUpload.directPath,
        thumbnailSha256: thumbUpload.fileSha256,
        thumbnailEncSha256: thumbUpload.fileEncSha256,
        thumbnailHeight: 252,
        thumbnailWidth: 252,
        imageDataHash: thumbUpload.fileSha256.toString('base64'),
      },
    },
    { quoted: m }
  )
}

const handler = async (m, { sock, command, db }) => {
  const { pack } = getStickerStore(db, m.sender)

  if (command === 'tspk' || command === 'pack') {
    if (!pack.length)
      return m.reply('Pack abhi bhi khali, add karein pehle ke sath .addtspk')
    return sendCustomStickerPack(sock, m, pack)
  }

  const sticker = m.quoted?.fakeObj?.message?.stickerMessage
  if (!m.quoted || !sticker)
    return m.reply('Reply sticker jo chahte hain processed.')

  const sha256Hex = sha256Of(sticker)

  if (command === 'addtspk' || command === 'addpack') {
    if (pack.some(v => v.sha256 === sha256Hex))
      return m.reply('Sticker ho chuka maujood hai di pack.')

    const buffer = await m.quoted.download()
    if (!buffer) return m.reply('Nakaam download sticker.')

    const type = classifySticker(buffer, sticker)
    pack.push({
      sha256: sha256Hex,
      buffer: Buffer.from(buffer).toString('base64'),
      ...type
    })

    saveStickerStore(db)

    const label = type.isLottie ? 'lottie' : type.isAnimated ? 'animated' : 'static'
    return m.reply(`Shamil kiya gaya (${label}). Total ${pack.length} sticker di pack.`)
  }

  if (command === 'deltspk' || command === 'delpack') {
    const idx = pack.findIndex(v => v.sha256 === sha256Hex)
    if (idx === -1) return m.reply('Sticker nahi mila di pack.')

    pack.splice(idx, 1)
    saveStickerStore(db)

    return m.reply(`Delete kiya gaya. Remaining ${pack.length} sticker di pack.`)
  }
}

handler.command = ['pack', 'addpack', 'delpack', 'tspk', 'addtspk', 'deltspk']

module.exports = S.wrap(handler, {"category": "sticker"})
