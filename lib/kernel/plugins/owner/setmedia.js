// cr: Abdul MD
// Tabdeel karein media menu ke zariye command, automatic Saved ke config.js aur seedha on (baghair restart).
//
//   .setmedia                         -> dekhein sab media waqt ye
//   .setaudiomenu <url>               -> global.audioMenu   (ya bhejein/reply audio)
//   .setthumb <bunyadi|menu|store> <url> -> global.kthumb.*    (ya bhejein/reply tasveer + caption)
//   .setthumbutama / .setthumbmenu / .setthumbstore <url>  (bhejein/reply tasveer)
//   .setvideomenu <url>               -> global.kthumb.videoMenu (ya bhejein/reply video)
//   .setdocmenu <url> -> global.kthumb.docMenu (ya bhejein/reply Document/PDF)
//
// Agar jo bheja gaya file (nahi hai link), file uploaded pehle ke cdn.zass.in phir link- save hota hai.
import axios from 'axios'
import FormData from 'form-data'
import { fileTypeFromBuffer } from 'file-type'
import { updateConfigValue, applyConfigChanges } from '../../lib/core/file.js'
import { isType, mediaNode } from '../../lib/core/system.js'

const UPLOAD_URL = 'https://cdn.zass.in/upload'

// command -> target config. kind = Type media jo received
const TARGETS = {
    setaudiomenu: { key: 'audioMenu', label: 'Audio menu', kind: 'audio' },
    setthumbutama: { key: 'thumb.utama', label: 'Thumbnail bunyadi', kind: 'image' },
    setthumbmenu: { key: 'thumb.menu', label: 'Thumbnail menu', kind: 'image' },
    setthumbstore: { key: 'thumb.store', label: 'Thumbnail store', kind: 'image' },
    setvideomenu: { key: 'thumb.videoMenu', label: 'Video menu', kind: 'video' },
    setdocmenu: { key: 'thumb.docMenu', label: 'Document menu', kind: 'document' }
}

const THUMB_ALIAS = { utama: 'setthumbutama', menu: 'setthumbmenu', store: 'setthumbstore', toko: 'setthumbstore' }

const MSG_TYPE = { audio: 'audioMessage', image: 'imageMessage', video: 'videoMessage', document: 'documentMessage' }
const KIND_LABEL = { audio: 'audio', image: 'Image', video: 'video', document: 'Document' }

const isUrl = (s) => /^https?:\/\/\S+$/i.test(String(s || '').trim())

const getPath = (path) => path.split('.').reduce((o, k) => o?.[k], global)

function setPath(path, value) {
    const parts = path.split('.')
    const last = parts.pop()
    let obj = global
    for (const p of parts) {
        if (!obj[p] || typeof obj[p] !== 'object') obj[p] = {}
        obj = obj[p]
    }
    obj[last] = value
}

// save karein ke config.js: key normal -> value, key bertingkat (thumb.menu) -> nested
function saveConfig(key, value) {
    if (!key.includes('.')) return updateConfigValue(key, value)
    return applyConfigChanges([{ op: 'nested', path: key, value }]).ok
}

async function zassUpload(buffer, mime) {
    const detected = await fileTypeFromBuffer(buffer).catch(() => null)
    const ext = detected?.ext || 'bin'
    const form = new FormData()
    form.append('file', buffer, { filename: `file_${Date.now()}.${ext}`, contentType: mime || detected?.mime || 'application/octet-stream' })
    const { data } = await axios.post(UPLOAD_URL, form, {
        headers: form.getHeaders(),
        maxBodyLength: Infinity,
        maxContentLength: Infinity
    })
    if (!data?.success || !data?.url) throw new Error(data?.message || 'Upload Failed')
    return data.url
}

function listCurrent() {
    const rows = Object.entries(TARGETS).map(([cmd, t]) => `• *${t.label}*\n  ${getPath(t.key) || '(kosong)'}`)
    return `🖼️ *MEDIA MENU Waqt Ye*\n\n${rows.join('\n\n')}`
}

let handler = async (m, { sock, text = '', command, prefix, reply, example }) => {
    const p = prefix || '.'
    const raw = String(text).trim()

    if (command === 'setmedia' && !raw) {
        return reply(
            `${listCurrent()}\n\n*Method tabdeel karein:*\n` +
            `• ${p}setaudiomenu <url>\n` +
            `• ${p}setthumb <bunyadi|menu|store> <url>\n` +
            `• ${p}setvideomenu <url>\n` +
            `• ${p}setdocmenu <url>\n\n` +
            `Sakta hai bhi bhejein / reply filenya seedha ke sath command wo, baad mein uploaded automatic.`
        )
    }

    // .setthumb <jenis> <url>  /  .setmedia thumb <jenis> <url>  -> petakan ke command spesifik
    let cmd = command
    let arg = raw
    if (command === 'setmedia') {
        const [first, ...rest] = raw.split(/\s+/)
        const f = String(first || '').toLowerCase()
        const map = { audio: 'setaudiomenu', video: 'setvideomenu', doc: 'setdocmenu', dokumen: 'setdocmenu', thumb: 'setthumb' }
        cmd = map[f] || (THUMB_ALIAS[f] ? THUMB_ALIAS[f] : null)
        if (!cmd) return reply(`Type nahi known: *${first}*.\n\nSelect karein: audio, thumb, video, doc.`)
        arg = rest.join(' ')
    }
    if (cmd === 'setthumb') {
        const [jenis, ...rest] = arg.split(/\s+/)
        const target = THUMB_ALIAS[String(jenis || '').toLowerCase()]
        if (!target) return example('main https://link-gambar.jpg (Type: main | menu | store)')
        cmd = target
        arg = rest.join(' ')
    }

    const t = TARGETS[cmd]
    if (!t) return

    // Source: link mein text, ya media jo bheja gaya / mein-reply
    let url = ''
    if (isUrl(arg)) {
        url = arg
    } else {
        const type = MSG_TYPE[t.kind]
        // Document: accept bhi agar Sender use karta hai Type doosra jo valid (mis. PDF ke taur par Document)
        if (!isType(m, type)) {
            return reply(`Bhejein *link* ya ${KIND_LABEL[t.kind]} (bhejein / reply) ke sath command *${p}${cmd}*.\n\nWaqt ye:\n${getPath(t.key) || '(kosong)'}`)
        }
        const media = mediaNode(m, type)
        const loading = await reply(global.mess?.wait || 'Ho raha uploading...')
        try {
            const buffer = await media.download()
            if (!buffer?.length) throw new Error('Media khali / nakaam downloaded')
            url = await zassUpload(buffer, media.node?.mimetype)
        } catch (e) {
            console.error(`[${cmd}] upload nakaam:`, e.stack || e)
            return sock.sendMessage(m.chat, { text: `Nakaam uploading: ${e.message}`, edit: loading?.key }).catch(() => reply(`Nakaam uploading: ${e.message}`))
        }
    }

    const before = getPath(t.key)
    setPath(t.key, url)          // seedha on mein Memory
    const saved = saveConfig(t.key, url)   // permanen di config.js

    return reply(
        `✅ *${t.label}* tabdeel kiya gaya.\n\n` +
        `Naya : ${url}\n` +
        (before ? `Purana : ${before}\n` : '') +
        `\n${saved ? 'Saved ke config.js, seedha Active baghair restart.' : '⚠️ Active abhi, lekin Failed likh raha hai ke config.js (missing ke baad restart). Check karein format config.js.'}`
    )
}

handler.help = ['setmedia', 'setaudiomenu <url>', 'setthumb <utama|menu|store> <url>', 'setvideomenu <url>', 'setdocmenu <url>']
handler.tags = ['owner']
handler.command = ['setmedia', 'setaudiomenu', 'setthumb', 'setthumbutama', 'setthumbmenu', 'setthumbstore', 'setvideomenu', 'setdocmenu']
handler.owner = true

export default handler
