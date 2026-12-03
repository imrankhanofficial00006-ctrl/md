// cr: Abdul MD
/**
 * © Kureza MD — Hitoshi MD V1
 * Created by Kureza
 */

// Sticker save hota hai mein lib/database/badge.webp, settings on/off per number bot mein lib/database/badge.json.

const fs = require('fs')
const path = require('path')

const dir = path.join(__dirname, 'database')
const FILE_STICKER = path.join(dir, 'badge.webp')
const FILE_META = path.join(dir, 'badge.json')

const digits = (jid) => String(jid || '').split(':')[0].split('@')[0].replace(/\D/g, '')

function readMeta() {
    try { return JSON.parse(fs.readFileSync(FILE_META, 'utf8')) } catch { return {} }
}
function writeMeta(meta) {
    fs.mkdirSync(dir, { recursive: true })
    fs.writeFileSync(FILE_META, JSON.stringify(meta, null, 2))
}

const hasBadge = () => fs.existsSync(FILE_STICKER)

function saveBadge(buffer, isAnimated) {
    fs.mkdirSync(dir, { recursive: true })
    fs.writeFileSync(FILE_STICKER, buffer)
    const meta = readMeta()
    meta.isAnimated = !!isAnimated
    meta.updatedAt = Date.now()
    writeMeta(meta)
}

// settings sirf valid hai ke liye bot (number) ye
function getAuto(sock) {
    const meta = readMeta()
    return meta.settings?.[digits(sock?.user?.id)]?.autobadge !== false
}
function setAuto(sock, value) {
    const meta = readMeta()
    meta.settings = meta.settings || {}
    const k = digits(sock?.user?.id)
    meta.settings[k] = { ...(meta.settings[k] || {}), autobadge: !!value }
    writeMeta(meta)
}

// bhejein Sticker badge jo "paste kar raha hai" par paigham command (associationType 11)
async function sendBadge(sock, m) {
    try {
        const { prepareWAMessageMedia } = require('@whiskeysockets/baileys')
        if (m.key?.fromMe || !hasBadge() || !getAuto(sock)) return
        const media = await prepareWAMessageMedia({ sticker: fs.readFileSync(FILE_STICKER) }, { upload: sock.waUploadToServer })
        await sock.relayMessage(m.chat, {
            messageContextInfo: { messageAssociation: { associationType: 11, parentMessageKey: m.key } },
            stickerMessage: media.stickerMessage
        }, {})
    } catch (e) {
        console.error('[AUTOBADGE ERROR]', e.message)
    }
}

// list command jo maujood hai mein switch case.js (read kiya gaya bohot se sumbernya)
let caseCmds = null
function isCaseCommand(cmd) {
    if (!caseCmds) {
        try {
            const src = fs.readFileSync(path.join(dir, '..', '..', 'Abdul MD.js'), 'utf8')
            caseCmds = new Set([...src.matchAll(/^\s*case\s+["']([^"']+)["']\s*:/gm)].map((x) => x[1].toLowerCase()))
        } catch { caseCmds = new Set() }
    }
    return caseCmds.has(String(cmd).toLowerCase())
}

module.exports = { hasBadge, saveBadge, getAuto, setAuto, sendBadge, isCaseCommand }
