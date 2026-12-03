// cr: Abdul MD
import axios from 'axios'
import FormData from 'form-data'
import { fileTypeFromBuffer } from 'file-type'
import { isType, mediaNode } from '../../lib/core/system.js'

const MEDIA_TYPES = ['imageMessage', 'videoMessage', 'audioMessage', 'stickerMessage', 'documentMessage']

// ───────── Upload ke https://cdn.zass.in (sama jaise bot nero) ─────────
const UPLOAD_URL = 'https://cdn.zass.in/upload'

async function zassUpload(buffer, fileName, knownMime) {
    const detected = await fileTypeFromBuffer(buffer).catch(() => null)
    const ext = detected?.ext || fileName?.split('.').pop()?.toLowerCase() || 'bin'
    const mime = knownMime || detected?.mime || 'application/octet-stream'
    const name = fileName || `file_${Date.now()}.${ext}`

    const form = new FormData()
    form.append('file', buffer, { filename: name, contentType: mime })

    const { data } = await axios.post(UPLOAD_URL, form, {
        headers: form.getHeaders(),
        maxBodyLength: Infinity,
        maxContentLength: Infinity
    })

    if (!data?.success || !data?.url) throw new Error(data?.message || 'Upload Failed')
    return { url: data.url, fileName: data.fileName || name, size: data.size }
}

// ───────── plugin ─────────
let handler = async (m, { sock, jid, reply, example }) => {
    const type = MEDIA_TYPES.find(t => isType(m, t))
    if (!type) return example('(send karein/reply Image, video, audio, sticker, ya Document)')

    const media = mediaNode(m, type)
    const loading = await reply(global.mess?.wait || 'Ho raha uploading...')

    let step = 'download'
    try {
        const buffer = await media.download()
        if (!buffer?.length) throw new Error('Media khali / nakaam downloaded')

        step = 'upload'
        const result = await zassUpload(buffer, undefined, media.node?.mimetype)
        const sizeKb = ((result.size || buffer.length) / 1024).toFixed(2)

        step = 'send karein'
        const info = `Kamyab UPLOAD\n\nURL: ${result.url}\nName File: ${result.fileName}\nUkuran: ${sizeKb} KB`

        try {
            // paigham Button nahi sakta hai mein-edit se paigham text, toh delete karein paigham load ho raha hai phir bhejein naya
            await sock.sendMessage(jid, { delete: loading.key }).catch(() => null)
            await sock.sendButtons(jid, {
                text: info,
                footer: 'Click karein Button neeche',
                buttons: [
                    { type: 'copy', text: 'Copy karein URL', code: result.url },
                    { type: 'url', text: 'Kholein URL', url: result.url }
                ]
            }, { quoted: m })
        } catch (btnErr) {
            console.error('[tourl] Button nakaam, bhejein text normal:', btnErr.stack || btnErr)
            await reply(info)
        }
    } catch (e) {
        console.error(`[tourl] nakaam mein step "${step}" (Type: ${type}):`, e.stack || e)
        await sock.sendMessage(jid, { text: `Nakaam (${step}): ${e.message}`, edit: loading.key })
    }
}

handler.command = ['tourl']
handler.tags = ['convert']

export default handler
