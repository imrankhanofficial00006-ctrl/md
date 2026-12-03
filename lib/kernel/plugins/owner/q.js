// cr: Abdul MD
import { getContentType, normalizeMessageContent, downloadContentFromMessage } from '@whiskeysockets/baileys'

const MEDIA_FIELD_MAP = {
    imageMessage: 'image',
    videoMessage: 'video',
    audioMessage: 'audio',
    stickerMessage: 'sticker',
    documentMessage: 'document'
}

// ───────── cache paigham Reply: id paigham → quotedMessage is ke andar ─────────
const TTL = 6 * 60 * 60 * 1000
const MAX = 3000

// state ditaruh mein global taake Fixed ek waqt plugin mein-reload (hot reload chokidar)
const S = (global.__qOfQ ||= { cache: new Map(), hooked: new WeakSet(), timer: null })

function remember(raw) {
    try {
        const id = raw?.key?.id
        const msg = normalizeMessageContent(raw?.message)
        if (!id || !msg) return
        const type = getContentType(msg)
        const nested = msg[type]?.contextInfo?.quotedMessage
        if (!nested) return
        S.cache.set(id, { nested, at: Date.now() })
        if (S.cache.size > MAX) {
            const now = Date.now()
            for (const [k, v] of S.cache) if (now - v.at > TTL) S.cache.delete(k)
            while (S.cache.size > MAX) S.cache.delete(S.cache.keys().next().value)
        }
    } catch {}
}

function hook(sock) {
    if (!sock?.ev || S.hooked.has(sock)) return
    S.hooked.add(sock)
    sock.ev.on('messages.upsert', ({ messages }) => { for (const raw of messages || []) remember(raw) })
}

// socket sakta hai change kiya ja sakta hai waqt reconnect → check karein berkala aur install karein repeat
hook(global.sock)
clearInterval(S.timer)
S.timer = setInterval(() => hook(global.sock), 5000)
S.timer.unref?.()

let handler = async (m, { sock, reply }) => {
    hook(sock)

    const q = m.quoted
    if (!q) return reply('Reply Message jo chahte hain taken "Message jo mein-reply"-.')

    // 1) cache buatan plugin ye, 2) Reserve: contextInfo default (kam hi Available)
    const nestedQuoted = S.cache.get(q.id)?.nested || q.contextInfo?.quotedMessage
    if (!nestedQuoted) {
        return reply(
            'Fill karein Message jo replied nahi mila.\n\n' +
            'Possibility: Message jo aap reply waqai nahi Reply, ya Message wo enter karein pehle bot/plugin ye Active ' +
            '(cache naya filled jab se plugin loaded).'
        )
    }

    const normalized = normalizeMessageContent(nestedQuoted)
    const type = getContentType(normalized)
    const field = MEDIA_FIELD_MAP[type]

    try {
        // text
        if (type === 'conversation' || type === 'extendedTextMessage') {
            const text = normalized.conversation || normalized.extendedTextMessage?.text
            if (!text) return reply('❌ Fill karein paigham khali / nahi terbaca.')
            return await sock.sendMessage(m.chat, { text }, { quoted: m })
        }

        // media → download karein phir bhejein repeat ke mutabiq Type
        if (field) {
            const content = normalized[type]
            const stream = await downloadContentFromMessage(content, field)
            const chunks = []
            for await (const chunk of stream) chunks.push(chunk)
            const buffer = Buffer.concat(chunks)

            const opts = { [field]: buffer }
            if (content?.mimetype) opts.mimetype = content.mimetype
            if (content?.caption) opts.caption = content.caption
            if (field === 'audio') opts.ptt = !!content?.ptt
            if (field === 'video') opts.gifPlayback = !!content?.gifPlayback
            if (field === 'document') opts.fileName = content?.fileName || `file-${Date.now()}`

            return await sock.sendMessage(m.chat, opts, { quoted: m })
        }

        // Type doosra (Contact / Location / poll, wagera) → relay kya maujoodgi
        return await sock.relayMessage(m.chat, normalized, { messageId: 'QQ' + Date.now() })
    } catch (e) {
        console.error('[Q ERROR]', e)
        return reply(`❌ Nakaam fetch kar raha hai paigham: ${e.message}`)
    }
}

handler.command = ['q']
handler.help = ['q (reply pesan yang membalas pesan lain)']
handler.tags = ['tools']
handler.owner = true

export default handler
