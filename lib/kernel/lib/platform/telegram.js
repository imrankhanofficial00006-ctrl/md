// cr: Abdul MD
// Bot Telegram: accept Message, send karein Reply, aur sambungkan ke plugin.

import fs from 'fs'
import { cuteContent } from '../core/data.js'
import path from 'path'
import { addSubscriber, removeSubscriber, startPromo } from './tg-promo.js'

// Limit lamba Message Telegram
const MAX_TEXT = 4096
const SAFE_TEXT = 3800          // Limit Safe per part pehle changed ke HTML
const MAX_CAPTION = 1000        // Limit caption Telegram 1024
const THREAD_TTL = 30 * 60_000

// lein config global.telegram
const cfg = () => global.telegram || {}
// Address API Telegram (sakta change kiya ja sakta hai ke zariye apiUrl)
const apiBase = () => String(cfg().apiUrl || 'https://api.telegram.org').replace(/\/+$/, '')
const sleep = (ms) => new Promise(r => setTimeout(r, ms))

// ke liye JID user Telegram: <id>@telegram
export const userJid = (id) => `${id}@telegram`
// change karein chat Telegram toh JID (private/Group)
export const chatJidOf = (chat) => chat?.type === 'private' ? userJid(chat.id) : `${chat?.id}@g.us`
// lein ID Number se JID
export const chatIdOf = (jid) => String(jid || '').split('@')[0]
// check karein kya JID comes from se Telegram
export const isTelegramJid = (jid) => /@telegram$/.test(jid || '') || (/^-?\d+@g\.us$/.test(jid || '') && String(jid).startsWith('-'))

// ───────── error ─────────
export class TelegramError extends Error {
    constructor(message, { code, retryAfter, method } = {}) {
        super(message)
        this.name = 'TelegramError'
        this.code = code
        this.retryAfter = retryAfter
        this.method = method
    }
}

// ───────── pemanggil Bot API ─────────
async function request(token, method, params = {}, files = {}, { timeout = 60_000, signal } = {}) {
    const url = `${apiBase()}/bot${token}/${method}`
    const fileEntries = Object.entries(files).filter(([, f]) => f?.buffer)
    let init

    if (fileEntries.length) {
        const form = new FormData()
        for (const [k, v] of Object.entries(params)) {
            if (v === undefined || v === null) continue
            form.append(k, typeof v === 'object' ? JSON.stringify(v) : String(v))
        }
        for (const [k, f] of fileEntries) {
            form.append(k, new Blob([f.buffer], { type: f.mimetype || 'application/octet-stream' }), f.filename || 'file')
        }
        init = { method: 'POST', body: form }
        timeout = Math.max(timeout, 120_000)
    } else {
        init = { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(params) }
    }

    const timer = AbortSignal.timeout(timeout)
    init.signal = signal ? AbortSignal.any([signal, timer]) : timer

    let res
    try {
        res = await fetch(url, init)
    } catch (e) {
        if (e?.name === 'AbortError' && signal?.aborted) throw e
        // mat bocorkan token ke zariye Message error
        const msg = String(e?.cause?.message || e?.message || e).split(token).join('***')
        throw new TelegramError(`${method}: ${msg}`, { method })
    }

    const data = await res.json().catch(() => null)
    if (!data?.ok) {
        throw new TelegramError(data?.description || `HTTP ${res.status}`, {
            code: data?.error_code || res.status,
            retryAfter: data?.parameters?.retry_after,
            method
        })
    }
    return data.result
}

// panggil method Bot API + retry agar kena limit
async function call(token, method, params, files, opts) {
    try {
        return await request(token, method, params, files, opts)
    } catch (e) {
        // flood control: wait karein ke mutabiq Request Telegram phir try karein bohot dobara
        if (e.code === 429 && e.retryAfter && e.retryAfter <= 30 && method !== 'getUpdates') {
            await sleep((e.retryAfter + 1) * 1000)
            return request(token, method, params, files, opts)
        }
        throw e
    }
}

// ───────── format Text WhatsApp -> HTML Telegram ─────────
const escapeHtml = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

/**
 * *mota* _miring_ ~coret~ `code` ```blok``` se WhatsApp changed ke HTML Telegram.
 * mentionMap: { '<id>': 'Name' } -> "@<id>" mein Text toh mention jo sakta diklik.
 */
export function waToTelegramHtml(input = '', mentionMap = {}) {
    let text = String(input)
    const slots = []
    const hold = (html) => { slots.push(html); return `\u0000${slots.length - 1}\u0000` }

    text = text.replace(/```([\s\S]*?)```/g, (_, c) => hold(`<pre>${escapeHtml(c.replace(/^\n/, '').replace(/\n$/, ''))}</pre>`))
    text = text.replace(/`([^`\n]+)`/g, (_, c) => hold(`<code>${escapeHtml(c)}</code>`))
    text = text.replace(/https?:\/\/[^\s<>]+/g, (u) => hold(escapeHtml(u)))
    for (const [id, name] of Object.entries(mentionMap)) {
        text = text.split(`@${id}`).join(hold(`<a href="tg://user?id=${id}">${escapeHtml(name)}</a>`))
    }

    text = escapeHtml(text)
    text = text.replace(/(^|[^\w*])\*(?!\s)([^*\n]+?)(?<!\s)\*(?![\w*])/g, '$1<b>$2</b>')
    text = text.replace(/(^|[^\w_])_(?!\s)([^_\n]+?)(?<!\s)_(?![\w_])/g, '$1<i>$2</i>')
    text = text.replace(/(^|[^\w~])~(?!\s)([^~\n]+?)(?<!\s)~(?![\w~])/g, '$1<s>$2</s>')

    return text.replace(/\u0000(\d+)\u0000/g, (_, i) => slots[i])
}

// broken Text lamba toh kuch Message
export function splitText(text, max = SAFE_TEXT) {
    const s = String(text)
    if (s.length <= max) return [s]
    const parts = []
    let rest = s
    while (rest.length > max) {
        let cut = rest.lastIndexOf('\n', max)
        if (cut < max * 0.5) cut = rest.lastIndexOf(' ', max)
        if (cut < max * 0.5) cut = max
        parts.push(rest.slice(0, cut))
        rest = rest.slice(cut).replace(/^\n/, '')
    }
    if (rest) parts.push(rest)
    return parts
}

// ───────── Source media ─────────
const EXT = {
    'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'image/gif': 'gif',
    'video/mp4': 'mp4', 'video/webm': 'webm', 'audio/mpeg': 'mp3', 'audio/mp4': 'm4a',
    'audio/ogg': 'ogg', 'audio/ogg; codecs=opus': 'ogg', 'application/pdf': 'pdf'
}
const extOf = (mime) => EXT[String(mime || '').toLowerCase()] || 'bin'

// siapkan Source file (buffer/URL/path) ke liye sent
async function resolveSource(src, fallbackName = 'file', mimetype) {
    if (Buffer.isBuffer(src)) return { kind: 'buffer', buffer: src, filename: fallbackName }
    if (src instanceof Uint8Array) return { kind: 'buffer', buffer: Buffer.from(src), filename: fallbackName }
    const ref = typeof src === 'string' ? src : src?.url
    if (typeof ref === 'string') {
        if (/^https?:\/\//i.test(ref)) return { kind: 'url', url: ref, filename: fallbackName }
        if (/^data:/i.test(ref)) {
            const b64 = ref.slice(ref.indexOf(',') + 1)
            return { kind: 'buffer', buffer: Buffer.from(b64, 'base64'), filename: fallbackName }
        }
        if (fs.existsSync(ref)) return { kind: 'buffer', buffer: fs.readFileSync(ref), filename: path.basename(ref) }
    }
    throw new Error(`Source media valid nahi hai ke liye Telegram${mimetype ? ` (${mimetype})` : ''}`)
}

const isUrlFetchError = (e) => e?.code === 400 &&
    /wrong file identifier|failed to get http url content|wrong type of the web page content|http url specified|wrong remote file/i.test(e.message)

// download karein file se URL
async function downloadUrl(url) {
    const res = await fetch(url, { signal: AbortSignal.timeout(60_000) })
    if (!res.ok) throw new Error(`Failed! Download nahi ho saka media (${res.status})`)
    return Buffer.from(await res.arrayBuffer())
}

// ───────── Button / rich -> Text normal (Telegram ke paas nahi hai Button native WA) ─────────
function parseJson(s) { try { return JSON.parse(s) } catch { return {} } }

// change karein Button toh Text normal (Reserve)
export function buttonsToPlain(buttons = []) {
    const lines = []
    for (const b of buttons || []) {
        if (!b) continue
        if (b.name && b.buttonParamsJson) {
            const p = parseJson(b.buttonParamsJson)
            if (b.name === 'single_select') {
                for (const sec of p.sections || []) for (const row of sec.rows || []) {
                    lines.push(`▢ ${String(row.id || row.title).trim()}${row.description ? ` (${row.description})` : ''}`)
                }
            } else if (b.name === 'quick_reply') lines.push(`▢ ${String(p.id || p.display_text).trim()}`)
            else if (b.name === 'cta_url') lines.push(`${p.display_text}: ${p.url}`)
            else if (b.name === 'cta_copy') lines.push(`${p.display_text}: ${p.copy_code}`)
            else if (b.name === 'cta_call') lines.push(`${p.display_text}: ${p.phone_number}`)
            continue
        }
        const label = b.buttonText?.displayText || b.displayText || b.text || b.title || b.buttonId || b.id
        if (b.url) lines.push(`${label}: ${b.url}`)
        else if (label) lines.push(`▢ ${label}`)
    }
    return lines.join('\n')
}

// ───────── Button WhatsApp -> inline keyboard Telegram ─────────
// callback_data Telegram Max 64 byte; id jo zyada lamba save hota hai yahan aur dipulihkan waqt pressed
const cbStore = new Map()
let cbSeq = 0
// save karein data callback Button (Limit 64 byte Telegram)
const cbData = (id) => {
    const s = String(id ?? '')
    if (!s) return null
    if (Buffer.byteLength(s) <= 64) return s
    const key = `~${(++cbSeq).toString(36)}`
    cbStore.set(key, s)
    while (cbStore.size > 2000) cbStore.delete(cbStore.keys().next().value)
    return key
}

/**
 * List Button gaya WhatsApp (shorthand { type, text, id } ya native { name, buttonParamsJson })
 * -> { inline_keyboard } Telegram. Returning null agar maujood nahi hai ek pun Button jo use ho sakta hai.
 * reply / list -> Button callback (pressed = bot received id- jaise Message Text), url -> Button link,
 * copy -> Button copy karein. Button list dibentang toh ek Button per Row-Options.
 */
export function buttonsToInline(buttons = []) {
    const clip = (t) => String(t ?? '').replace(/\s+/g, ' ').trim().slice(0, 56) || '•'
    const rows = []
    let pair = []
    const push = (btn, wide = false) => {
        if (wide) { if (pair.length) { rows.push(pair); pair = [] } rows.push([btn]); return }
        pair.push(btn)
        if (pair.length === 2) { rows.push(pair); pair = [] }
    }
    const callback = (label, id) => {
        const data = cbData(id ?? label)
        if (data) push({ text: clip(label), callback_data: data })
    }

    for (const b of buttons || []) {
        if (!b || typeof b !== 'object') continue

        if (b.name && b.buttonParamsJson) {
            const p = typeof b.buttonParamsJson === 'string' ? parseJson(b.buttonParamsJson) : b.buttonParamsJson
            if (b.name === 'single_select') {
                for (const sec of p.sections || []) for (const r of sec.rows || []) {
                    callback(r.description && String(r.description).length <= 14 ? `${r.title} (${r.description})` : r.title, r.id || r.title)
                }
            } else if (b.name === 'quick_reply') callback(p.display_text, p.id)
            else if (b.name === 'cta_url' && p.url) push({ text: clip(p.display_text), url: p.url }, true)
            else if (b.name === 'cta_copy' && p.copy_code) push({ text: clip(p.display_text), copy_text: { text: String(p.copy_code).slice(0, 256) } }, true)
            continue
        }

        const type = String(b.type || '').toLowerCase().replace(/^cta_/, '')
        const label = b.text ?? b.display_text ?? b.title ?? b.buttonText?.displayText ?? b.displayText

        if (type === 'list' || type === 'select' || type === 'single_select') {
            const sections = b.sections || [{ rows: b.rows || [] }]
            for (const sec of sections) for (const r of sec.rows || []) {
                const t = String(r.title ?? r.text ?? r.id ?? '')
                const d = r.description || r.desc
                callback(d && String(d).length <= 14 ? `${t} (${d})` : t, r.id ?? t)
            }
        } else if (type === 'url' || (!type && b.url)) {
            if (b.url) push({ text: clip(label), url: b.url }, true)
        } else if (type === 'copy') {
            const code = b.code ?? b.copy_code
            if (code) push({ text: clip(label), copy_text: { text: String(code).slice(0, 256) } }, true)
        } else if (type === 'reply' || type === 'quick_reply' || b.id || b.buttonId) {
            callback(label, b.id ?? b.buttonId)
        }
    }
    if (pair.length) rows.push(pair)
    return rows.length ? { inline_keyboard: rows.slice(0, 50) } : null
}

// ═══════════════ sock Telegram (tiruan Baileys) ═══════════════
const REACTION_MAP = {
    '⏳': '👀', '⌛': '👀', '🕒': '👀', '🔍': '👀', '✅': '👌', '☑️': '👌', '✔️': '👌',
    '❌': '👎', '⚠️': '🤔', '😂': '🤣', '😅': '😁', '': '🔥', '🎉': '🎉'
}

// Permission full ke liye Group Member (open karein Group / not_announcement)
const FULL_PERMS = {
    can_send_messages: true, can_send_audios: true, can_send_documents: true, can_send_photos: true,
    can_send_videos: true, can_send_video_notes: true, can_send_voice_notes: true, can_send_polls: true,
    can_send_other_messages: true, can_add_web_page_previews: true, can_invite_users: true,
    can_change_info: false, can_pin_messages: false
}
// tamam Permission turned OFF (close karein Group / announcement)
const NO_PERMS = Object.fromEntries(Object.keys(FULL_PERMS).map(k => [k, false]))

const capMap = (map, max) => { while (map.size > max) map.delete(map.keys().next().value) }

// ke liye object sock milta julta Baileys: sendMessage, group, kick, wagera. ke zariye Bot API
export function createTelegramSock(token, helpers = {}) {
    const names = new Map()       // user id -> Name Display
    const usernames = new Map()   // username (lowercase) -> user id
    const seen = new Map()        // jid Group -> Set id Member jo kabhi nazar aa raha hai
    const threads = new Map()     // jid Group -> { id, at } (topik forum aakhri)

    const api = (method, params, files, opts) => call(token, method, params, files, opts)

    const noteUser = (user, groupJid) => {
        if (!user?.id) return
        const name = [user.first_name, user.last_name].filter(Boolean).join(' ') || user.username || String(user.id)
        names.set(String(user.id), name)
        if (user.username) usernames.set(user.username.toLowerCase(), String(user.id))
        if (groupJid) {
            if (!seen.has(groupJid)) seen.set(groupJid, new Set())
            const set = seen.get(groupJid)
            set.add(String(user.id))
            if (set.size > 500) set.delete(set.values().next().value)
        }
        capMap(names, 5000); capMap(usernames, 5000); capMap(seen, 300)
    }

    const targetParams = (jid, options = {}) => {
        const params = { chat_id: chatIdOf(jid) }
        const q = options?.quoted
        const qid = q?.key?.id ?? q?.id
        const qchat = q?.chat || q?.key?.remoteJid
        if (qid && /^\d+$/.test(String(qid)) && qchat === jid) {
            params.reply_parameters = { message_id: Number(qid), allow_sending_without_reply: true }
        }
        const t = threads.get(jid)
        const thread = q?.threadId || (t && Date.now() - t.at < THREAD_TTL ? t.id : null)
        if (thread) params.message_thread_id = thread
        return params
    }

    const wrap = (jid, r, message) => ({
        key: { remoteJid: jid, id: String(r?.message_id ?? ''), fromMe: true },
        message, messageTimestamp: r?.date, status: 1
    })

    const mentionMapOf = (content) => {
        const jids = [...(content.mentions || []), ...(content.contextInfo?.mentionedJid || [])]
        const map = {}
        for (const j of jids) {
            if (!/@telegram$/.test(j)) continue
            const id = chatIdOf(j)
            map[id] = names.get(id) || 'user'
        }
        return map
    }

    // ── send karein Text (dipecah agar lamba, fallback ke Text polos agar HTML rejected) ──
    async function sendText(jid, text, options, content = {}) {
        const mentionMap = mentionMapOf(content)
        let last = null
        const parts = splitText(text).filter(x => x.trim())
        for (const [i, part] of parts.entries()) {
            const base = {
                ...targetParams(jid, options),
                link_preview_options: { is_disabled: content.linkPreview ? false : true },
                // keyboard sirf paste kar raha hai mein piece aakhri
                ...(content._markup && i === parts.length - 1 ? { reply_markup: content._markup } : {})
            }
            try {
                last = await api('sendMessage', { ...base, text: waToTelegramHtml(part, mentionMap).slice(0, MAX_TEXT), parse_mode: 'HTML' })
            } catch (e) {
                if (!/can't parse entities|unsupported start tag|can't find end/i.test(e.message)) throw e
                last = await api('sendMessage', { ...base, text: part.slice(0, MAX_TEXT) })
            }
        }
        return last ? wrap(jid, last, { conversation: text }) : null
    }

    // ── send karein media (URL pehle, agar Telegram Failed! Fetch nahi ho saka URL -> download karein & upload) ──
    async function sendFile(jid, method, field, src, options, extra = {}, { mimetype, fileName, caption } = {}) {
        const fallbackName = fileName || `${field}.${extOf(mimetype)}`
        const s = await resolveSource(src, fallbackName, mimetype)
        const params = { ...targetParams(jid, options), ...extra }

        let captionHtml
        let captionTail = null
        if (caption) {
            const text = String(caption)
            if (text.length > MAX_CAPTION) captionTail = text
            else captionHtml = waToTelegramHtml(text, mentionMapOf(extra._content || {}))
        }
        delete params._content
        if (extra._content?._markup && !captionTail) params.reply_markup = extra._content._markup
        if (captionHtml) { params.caption = captionHtml; params.parse_mode = 'HTML' }

        const upload = (buffer) => api(method, params, { [field]: { buffer, filename: s.filename || fallbackName, mimetype } })
        let r
        try {
            if (s.kind === 'url') {
                try { r = await api(method, { ...params, [field]: s.url }) }
                catch (e) { if (!isUrlFetchError(e)) throw e; r = await upload(await downloadUrl(s.url)) }
            } else {
                r = await upload(s.buffer)
            }
        } catch (e) {
            if (captionHtml && /can't parse entities/i.test(e.message)) {
                delete params.parse_mode
                params.caption = String(caption).slice(0, MAX_CAPTION)
                r = s.kind === 'url' ? await api(method, { ...params, [field]: s.url }) : await upload(s.buffer)
            } else throw e
        }

        // caption bohot lamba hai: send karein ke taur par Text Separate ke baad medianya
        if (captionTail) await sendText(jid, captionTail, options, extra._content || {}).catch(() => null)
        return r
    }

    const sock = {
        platform: 'telegram',
        user: { id: userJid('0'), name: 'Telegram Bot', username: '' },
        ev: { on() { return this }, off() { return this }, once() { return this }, removeAllListeners() { return this } },
        signalRepository: { lidMapping: { getLIDForPN: async () => null, getPNForLID: async () => null } },
        tg: { api, names, usernames, seen, threads, noteUser },

        decodeJid: (jid) => jid,
        getName: (jid) => names.get(chatIdOf(jid)) || chatIdOf(jid),
        end() {},
        logout: async () => {},

        // ───────── send karein Message ─────────
        // Message ke sath Button: sent ke taur par inline keyboard; agar Telegram rejected, fall ke list Text
        async sendMessage(jid, content = {}, options = {}) {
            cuteContent(content)
            if (Array.isArray(content.buttons) && content.buttons.length) {
                const markup = buttonsToInline(content.buttons)
                if (markup) {
                    try {
                        return await sock._send(jid, { ...content, _markup: markup }, options)
                    } catch (e) {
                        if (!/button|reply markup|keyboard|callback/i.test(e.message)) throw e
                        console.log('[ TELEGRAM ] keyboard rejected, use karein list Text:', e.message)
                    }
                }
            }
            return sock._send(jid, content, options)
        },

        async _send(jid, content = {}, options = {}) {
            if (!jid) throw new Error('JID Destination empty')

            // Reaction
            if (content.react) {
                const key = content.react.key
                const emoji = content.react.text
                const target = key?.remoteJid || jid
                const mapped = emoji ? (REACTION_MAP[emoji] || emoji) : null
                try {
                    await api('setMessageReaction', {
                        chat_id: chatIdOf(target), message_id: Number(key?.id),
                        reaction: mapped ? [{ type: 'emoji', emoji: mapped }] : []
                    })
                } catch { /* emoji bahar list Reaction Telegram: abaikan */ }
                return null
            }

            // Message delete karein
            if (content.delete) {
                const key = content.delete
                await api('deleteMessage', { chat_id: chatIdOf(key.remoteJid || jid), message_id: Number(key.id) }).catch(() => null)
                return null
            }

            // edit Message
            if (content.edit) {
                const key = content.edit
                const text = content.text ?? content.caption ?? ''
                const params = {
                    chat_id: chatIdOf(key.remoteJid || jid), message_id: Number(key.id),
                    text: waToTelegramHtml(text, mentionMapOf(content)).slice(0, MAX_TEXT), parse_mode: 'HTML',
                    link_preview_options: { is_disabled: true }
                }
                try {
                    await api('editMessageText', params)
                } catch (e) {
                    if (/not modified/i.test(e.message)) return { key }
                    if (/no text in the message/i.test(e.message)) {
                        const { text: _t, link_preview_options: _l, ...rest } = params
                        await api('editMessageCaption', { ...rest, caption: params.text.slice(0, MAX_CAPTION) }).catch(() => null)
                    } else if (/can't parse entities/i.test(e.message)) {
                        await api('editMessageText', { chat_id: params.chat_id, message_id: params.message_id, text: String(text).slice(0, MAX_TEXT) }).catch(() => null)
                    } else throw e
                }
                return { key }
            }

            // Button -> list Text
            let caption = content.caption
            let text = content.text
            if (Array.isArray(content.buttons) && content.buttons.length) {
                const extra = content._markup ? '' : buttonsToPlain(content.buttons)
                if (content.image || content.video) caption = [caption || text, extra, content.footer].filter(Boolean).join('\n\n')
                else text = [text, extra, content.footer].filter(Boolean).join('\n\n')
            }

            const mimetype = content.mimetype
            const meta = { mimetype, fileName: content.fileName, caption }
            const ctx = { _content: content }

            if (content.image) {
                try {
                    return wrap(jid, await sendFile(jid, 'sendPhoto', 'photo', content.image, options, ctx, { ...meta, mimetype: mimetype || 'image/jpeg' }), content)
                } catch (e) {
                    if (!/PHOTO_|IMAGE_PROCESS|wrong file|dimensions/i.test(e.message)) throw e
                    return wrap(jid, await sendFile(jid, 'sendDocument', 'document', content.image, options, ctx, { ...meta, mimetype: mimetype || 'image/jpeg' }), content)
                }
            }
            if (content.video) {
                const gif = !!content.gifPlayback
                return wrap(jid, await sendFile(jid, gif ? 'sendAnimation' : 'sendVideo', gif ? 'animation' : 'video', content.video, options, { ...ctx, supports_streaming: true }, { ...meta, mimetype: mimetype || 'video/mp4' }), content)
            }
            if (content.audio) {
                if (content.ptt) {
                    try {
                        return wrap(jid, await sendFile(jid, 'sendVoice', 'voice', content.audio, options, ctx, { ...meta, mimetype: mimetype || 'audio/ogg' }), content)
                    } catch (e) { if (e?.code !== 400) throw e }
                }
                return wrap(jid, await sendFile(jid, 'sendAudio', 'audio', content.audio, options, ctx, { ...meta, mimetype: mimetype || 'audio/mpeg' }), content)
            }
            if (content.sticker) {
                try {
                    return wrap(jid, await sendFile(jid, 'sendSticker', 'sticker', content.sticker, options, ctx, { mimetype: 'image/webp', fileName: 'sticker.webp' }), content)
                } catch (e) {
                    if (e?.code !== 400) throw e
                    // sticker Animation WhatsApp nahi received Telegram: send karein ke taur par file
                    return wrap(jid, await sendFile(jid, 'sendDocument', 'document', content.sticker, options, ctx, { mimetype: 'image/webp', fileName: 'sticker.webp' }), content)
                }
            }
            if (content.document) {
                return wrap(jid, await sendFile(jid, 'sendDocument', 'document', content.document, options, ctx, {
                    ...meta, mimetype: mimetype || 'application/octet-stream', fileName: content.fileName || 'file'
                }), content)
            }
            if (content.location) {
                const loc = content.location
                const r = await api('sendLocation', {
                    ...targetParams(jid, options),
                    latitude: loc.degreesLatitude ?? loc.latitude, longitude: loc.degreesLongitude ?? loc.longitude
                })
                return wrap(jid, r, content)
            }

            if (text === undefined || text === null) text = caption
            if (text === undefined || text === null || text === '') {
                console.log('[ TELEGRAM ] payload nahi supported, dilewati:', Object.keys(content).join(','))
                return null
            }
            return sendText(jid, String(text), options, content)
        },

        // ───────── fallback Feature sirf WhatsApp ─────────
        async relayMessage() { throw new Error('relayMessage nahi supported mein Telegram') },
        async waUploadToServer() { throw new Error('waUploadToServer nahi supported mein Telegram') },
        async newsletterMetadata() { throw new Error('Channel WhatsApp maujood nahi hai mein Telegram') },
        async onWhatsApp() { return [] },
        async profilePictureUrl() {
            // URL file Telegram loading token bot, toh sengaja nahi shared ke plugin (sakta bocor ke API pihak teesra)
            throw new Error('not-authorized')
        },
        async updateProfilePicture() { throw new Error('Nahi supported mein Telegram') },
        async presenceSubscribe() {},
        async readMessages() {},
        async sendPresenceUpdate(type, jid) {
            const action = type === 'composing' ? 'typing' : type === 'recording' ? 'record_voice' : null
            if (action && jid) await api('sendChatAction', { chat_id: chatIdOf(jid), action }).catch(() => null)
        },

        async sendButtons(jid, o = {}, relay = {}) {
            const body = [o.title, o.text || o.caption].filter(Boolean).join('\n\n') || ' '
            const media = o.image ? { image: o.image } : o.video ? { video: o.video } : null
            const rest = { buttons: o.buttons, footer: o.footer }
            return sock.sendMessage(jid, media ? { ...media, caption: body, ...rest } : { text: body, ...rest }, relay)
        },
        async sendButton(jid, source, text, quoted, options = {}) {
            return sock.sendButtons(jid, { text, footer: options.footer, title: options.title, buttons: options.buttons, ...(source ? { image: source } : {}) }, { quoted })
        },
        async sendButtonImage(jid, image, buttons = [], text = '', footer = '', mentions = [], quoted) {
            return sock.sendButtons(jid, { image, buttons, text, footer, mentions }, { quoted })
        },
        async sendRichResponse(jid, data = {}, options = {}) {
            const body = helpers.richToText ? helpers.richToText(data) : String(data?.text || data?.body || '')
            return sock.sendMessage(jid, { text: body || ' ' }, options)
        },
        async sendAIRich(jid, data = {}, options = {}) { return sock.sendRichResponse(jid, data, options) },
        async sendTable(jid, data = {}, options = {}) { return sock.sendRichResponse(jid, data, options) },
        async sendFomo(jid, o = {}, options = {}) { return sock.sendRichResponse(jid, o, options) },

        // ───────── Group ─────────
        async groupMetadata(jid) {
            const chat_id = chatIdOf(jid)
            const [chat, admins, count] = await Promise.all([
                api('getChat', { chat_id }),
                api('getChatAdministrators', { chat_id }),
                api('getChatMemberCount', { chat_id }).catch(() => null)
            ])
            const adminIds = new Set()
            const participants = []
            let owner
            for (const a of admins) {
                noteUser(a.user)
                adminIds.add(String(a.user.id))
                if (a.status === 'creator') owner = userJid(a.user.id)
                participants.push({ id: userJid(a.user.id), admin: a.status === 'creator' ? 'superadmin' : 'admin' })
            }
            // Telegram ke paas nahi hai list Member full: use karein Member jo kabhi nazar aa raha hai Group mein
            for (const id of seen.get(jid) || []) {
                if (!adminIds.has(id)) participants.push({ id: userJid(id), admin: null })
            }
            return { id: jid, subject: chat.title || '', desc: chat.description || '', owner, size: count ?? participants.length, participants }
        },

        async groupParticipantsUpdate(jid, ids = [], action) {
            const chat_id = chatIdOf(jid)
            const out = []
            for (const target of ids) {
                const user_id = Number(chatIdOf(target))
                try {
                    if (action === 'remove') {
                        await api('banChatMember', { chat_id, user_id })
                        await api('unbanChatMember', { chat_id, user_id, only_if_banned: true }).catch(() => null)
                    } else if (action === 'promote') {
                        await api('promoteChatMember', {
                            chat_id, user_id, can_manage_chat: true, can_delete_messages: true,
                            can_restrict_members: true, can_invite_users: true, can_pin_messages: true
                        })
                    } else if (action === 'demote') {
                        await api('promoteChatMember', {
                            chat_id, user_id, can_manage_chat: false, can_delete_messages: false,
                            can_restrict_members: false, can_invite_users: false, can_pin_messages: false,
                            can_change_info: false, can_promote_members: false
                        })
                    } else {
                        out.push({ status: '403', jid: target })
                        continue
                    }
                    out.push({ status: '200', jid: target })
                } catch (e) {
                    out.push({ status: String(e.code || 500), jid: target, error: e.message })
                }
            }
            return out
        },

        async groupSettingUpdate(jid, setting) {
            const chat_id = chatIdOf(jid)
            if (setting === 'announcement') return api('setChatPermissions', { chat_id, permissions: NO_PERMS })
            if (setting === 'not_announcement') return api('setChatPermissions', { chat_id, permissions: FULL_PERMS })
            throw new Error(`Group Settings "${setting}" nahi supported mein Telegram`)
        },
        groupUpdateSubject: (jid, title) => api('setChatTitle', { chat_id: chatIdOf(jid), title }),
        groupUpdateDescription: (jid, description) => api('setChatDescription', { chat_id: chatIdOf(jid), description }),
        groupLeave: (jid) => api('leaveChat', { chat_id: chatIdOf(jid) }),
        async groupInviteCode() { throw new Error('Code Invitation gaya WhatsApp maujood nahi hai mein Telegram') },
        async groupRevokeInvite() { throw new Error('Nahi supported mein Telegram') },
        async groupGetInviteInfo() { throw new Error('Nahi supported mein Telegram') },
        async groupToggleEphemeral() { throw new Error('Nahi supported mein Telegram') }
    }

    return sock
}

// ═══════════════ update enter karein -> object `m` ═══════════════
const hasText = (msg) => typeof msg.text === 'string' || typeof msg.caption === 'string'

// lein info media (Photo, video, audio, Document) se Message Telegram
function extractMedia(msg) {
    if (msg.photo?.length) {
        const p = msg.photo[msg.photo.length - 1]
        return { mtype: 'imageMessage', node: { mimetype: 'image/jpeg', fileLength: p.file_size, file_id: p.file_id, width: p.width, height: p.height } }
    }
    if (msg.animation) {
        const a = msg.animation
        return { mtype: 'videoMessage', node: { mimetype: a.mime_type || 'video/mp4', fileLength: a.file_size, file_id: a.file_id, seconds: a.duration, gifPlayback: true, fileName: a.file_name } }
    }
    if (msg.video) {
        const v = msg.video
        return { mtype: 'videoMessage', node: { mimetype: v.mime_type || 'video/mp4', fileLength: v.file_size, file_id: v.file_id, seconds: v.duration, fileName: v.file_name } }
    }
    if (msg.video_note) {
        const v = msg.video_note
        return { mtype: 'videoMessage', node: { mimetype: 'video/mp4', fileLength: v.file_size, file_id: v.file_id, seconds: v.duration, ptv: true } }
    }
    if (msg.voice) {
        const v = msg.voice
        return { mtype: 'audioMessage', node: { mimetype: v.mime_type || 'audio/ogg', fileLength: v.file_size, file_id: v.file_id, seconds: v.duration, ptt: true } }
    }
    if (msg.audio) {
        const a = msg.audio
        return { mtype: 'audioMessage', node: { mimetype: a.mime_type || 'audio/mpeg', fileLength: a.file_size, file_id: a.file_id, seconds: a.duration, fileName: a.file_name } }
    }
    if (msg.sticker) {
        const s = msg.sticker
        const mimetype = s.is_animated ? 'application/x-tgsticker' : s.is_video ? 'video/webm' : 'image/webp'
        return { mtype: 'stickerMessage', node: { mimetype, fileLength: s.file_size, file_id: s.file_id, isAnimated: !!(s.is_animated || s.is_video) } }
    }
    if (msg.document) {
        const d = msg.document
        return { mtype: 'documentMessage', node: { mimetype: d.mime_type || 'application/octet-stream', fileLength: d.file_size, file_id: d.file_id, fileName: d.file_name } }
    }
    return null
}

// ke liye Function download karein media se file_id
function makeDownloader(token, fileId) {
    return async () => {
        const info = await call(token, 'getFile', { file_id: fileId })
        const res = await fetch(`${apiBase()}/file/bot${token}/${info.file_path}`, { signal: AbortSignal.timeout(120_000) })
        if (!res.ok) throw new Error(`Failed! Download nahi ho saka file Telegram (${res.status})`)
        return Buffer.from(await res.arrayBuffer())
    }
}

// lein Sender Message
function senderOf(msg) {
    // Message upar Group Name/channel (admin anonim, wagera) ke paas hai sender_chat
    return msg.from || (msg.sender_chat ? { id: msg.sender_chat.id, first_name: msg.sender_chat.title } : null)
}

// wake up object Message jo mein-reply
function buildQuoted(sock, token, reply, chat) {
    if (!reply || reply.forum_topic_created) return null
    const from = senderOf(reply)
    const media = extractMedia(reply)
    const mtype = media?.mtype || (reply.location ? 'locationMessage' : 'extendedTextMessage')
    const text = reply.text || reply.caption || ''
    const node = media?.node || (reply.location
        ? { degreesLatitude: reply.location.latitude, degreesLongitude: reply.location.longitude }
        : { text })
    const sender = from ? userJid(from.id) : chat
    const id = String(reply.message_id)
    const q = {
        id, chat, sender, mtype, msg: node, text, body: text,
        fromMe: !!from?.is_bot && String(from.id) === chatIdOf(sock.user?.id),
        pushName: from ? sock.getName(userJid(from.id)) : 'Unknown',
        mimetype: node.mimetype, fileName: node.fileName,
        isMedia: !!node.mimetype,
        download: node.file_id ? makeDownloader(token, node.file_id) : null,
        key: { remoteJid: chat, id, participant: sender, fromMe: false },
        message: { [mtype]: node }
    }
    q.forwardable = { key: q.key, message: q.message }
    return q
}

// Klien Telegram change Text bergaya markdown toh format aur DELETE KAR RAHA HAI penandanya se message.text:
// `code`, ```blok```, ||spoiler||, **mota**, __miring__, ~~coret~~
// Akibatnya code jo ditempel (mis. ke zariye .addplugin / .eval) damaged: "a || b || c" kehilangan "||",
// backtick template literal missing. Function ye organize karein repeat penanda wo se list entity.
const MD_MARK = {
    bold: ['**', '**'], italic: ['__', '__'], strikethrough: ['~~', '~~'],
    spoiler: ['||', '||'], code: ['`', '`']
}

// return karein format mota/tilted se entity Telegram toh markdown WhatsApp
export function restoreMarkdown(text = '', entities = []) {
    text = String(text)
    const list = (entities || []).filter(e => e && e.length > 0 && (MD_MARK[e.type] || e.type === 'pre'))
    if (!list.length) return text

    const opens = new Map()
    const closes = new Map()
    const add = (map, pos, item) => { if (!map.has(pos)) map.set(pos, []); map.get(pos).push(item) }

    list.forEach((e, idx) => {
        let open, close
        if (e.type === 'pre') {
            const body = text.substr(e.offset, e.length)
            if (e.language) { open = '```' + e.language + '\n'; close = '\n```' }
            else if (body.includes('\n')) { open = '```\n'; close = '\n```' }
            else { open = '```'; close = '```' }      // ek Row: mat add kar raha hai newline andar string code
        } else {
            [open, close] = MD_MARK[e.type]
        }
        add(opens, e.offset, { open, len: e.length, idx })
        add(closes, e.offset + e.length, { close, start: e.offset, len: e.length, idx })
    })

    let out = ''
    for (let i = 0; i <= text.length; i++) {
        // close karein jo sab se mein pehle, phir open karein jo sab se external pehle
        if (closes.has(i)) out += closes.get(i).sort((a, b) => b.start - a.start || a.len - b.len || b.idx - a.idx).map(x => x.close).join('')
        if (opens.has(i)) out += opens.get(i).sort((a, b) => b.len - a.len || a.idx - b.idx).map(x => x.open).join('')
        if (i < text.length) out += text[i]
    }
    return out
}

/**
 * Update Telegram -> `m` (bentuknya following serialize() WhatsApp). Returning null ke liye
 * Message jo zaroorat nahi hai processed (se bot doosra, Message servis, command ke liye bot doosra).
 */
export function buildMessage(sock, token, msg, { prefix = () => '.' } = {}) {
    if (!msg || msg.from?.is_bot) return null
    const from = senderOf(msg)
    if (!from) return null

    const chat = chatJidOf(msg.chat)
    const sender = userJid(from.id)
    const isGroup = msg.chat.type !== 'private'
    sock.tg.noteUser(from, isGroup ? chat : null)
    if (msg.reply_to_message?.from) sock.tg.noteUser(msg.reply_to_message.from, isGroup ? chat : null)
    if (isGroup && msg.is_topic_message && msg.message_thread_id) {
        sock.tg.threads.set(chat, { id: msg.message_thread_id, at: Date.now() })
    }

    const media = extractMedia(msg)
    const rawText = msg.text ?? msg.caption ?? ''
    const original = restoreMarkdown(rawText, msg.entities || msg.caption_entities)

    if (!media && !msg.location && !(typeof msg.text === 'string')) return null

    // mention (text_mention le kar ja raha hai id, @username searched se user jo kabhi nazar aa raha hai)
    const mentionedJid = []
    for (const e of [...(msg.entities || []), ...(msg.caption_entities || [])]) {
        if (e.type === 'text_mention' && e.user?.id) mentionedJid.push(userJid(e.user.id))
        else if (e.type === 'mention') {
            const uname = rawText.substr(e.offset + 1, e.length - 1).toLowerCase()
            const id = sock.tg.usernames.get(uname)
            if (id) mentionedJid.push(userJid(id))
        }
    }

    // "/menu@NamaBot arg" -> "<prefix>menu arg"; command ke liye bot doosra diabaikan
    let body = original
    const cmd = /^\/([A-Za-z0-9_]+)(?:@([A-Za-z0-9_]+))?(?=\s|$)/.exec(body)
    if (cmd) {
        const botName = String(sock.user?.username || '').toLowerCase()
        if (cmd[2] && botName && cmd[2].toLowerCase() !== botName) return null
        body = `${prefix()}${cmd[1].toLowerCase()}${body.slice(cmd[0].length)}`
    }

    const mtype = media?.mtype || (msg.location ? 'locationMessage' : 'extendedTextMessage')
    const node = media
        ? { ...media.node, caption: msg.caption || '' }
        : msg.location
            ? { degreesLatitude: msg.location.latitude, degreesLongitude: msg.location.longitude }
            : { text: body }

    const id = String(msg.message_id)
    const m = {
        key: { remoteJid: chat, id, fromMe: false, participant: isGroup ? sender : undefined },
        id: msg._cbId || id, chat, sender, fromMe: false, isGroup, isNewsletter: false, isBaileys: false,
        pushName: sock.getName(sender), messageTimestamp: msg.date,
        platform: 'telegram', username: from.username || '', threadId: msg.is_topic_message ? msg.message_thread_id : undefined,
        message: { [mtype]: node },
        mtype, msg: node, body, text: body, mentionedJid,
        isMedia: !!node.mimetype,
        download: node.file_id ? makeDownloader(token, node.file_id) : null,
        quoted: buildQuoted(sock, token, msg.reply_to_message, chat)
    }

    m.reply = (text, options = {}) => {
        const { thumbnail, title, description, sourceUrl, largerThumbnail, forward, ...content } = options
        if (Buffer.isBuffer(text)) return sock.sendMessage(m.chat, { document: text, ...content }, { quoted: m })
        return sock.sendMessage(m.chat, { text, ...content }, { quoted: m })
    }
    return m
}

// ═══════════════ start / stop ═══════════════
// Text likha gaya ke sath format WhatsApp (*mota*, `code`); sendMessage jo mengubahnya ke HTML Telegram
const infoText = (m, ownersEmpty, pfx) => {
    const lines = [
        `Salam ${m.pushName}! Bot *${global.namebot || 'Bot'}* Active mein Telegram.`,
        '',
        `ID Telegram aap: \`${chatIdOf(m.sender)}\``,
        `ID chat ye: \`${chatIdOf(m.chat)}\``,
        '',
        `Type karein ${pfx || '/'}menu dekhne ke liye Feature.`
    ]
    if (ownersEmpty) {
        lines.push('', 'Owner Telegram abhi set nahi hua. Fill karein ID aap mein `global.telegram.owners` par config.js taake command owner use ho sakta hai.')
    }
    return lines.join('\n')
}

/**
 * Menyambung bot Telegram aur start karein polling.
 * token : token se @BotFather
 * handler : handler(sock, m) ka bot (handler.js)
 * schedule : (kunciChat, fn) => ... ke liye membatasi paralelisme per chat (opsional)
 * prefix : () => prefix main, used change "/menu" toh "<prefix>menu"
 * helpers : { richToText } se lib/platform/wa.js (opsional)
 * log : (level, Message) => void (level: info | ok | warn | error)
 * Returning { sock, me, stop }.
 */
export async function startTelegram({ token, handler, schedule, prefix = () => '.', helpers = {}, log } = {}) {
    if (!token) throw new Error('Token Telegram empty')
    const say = log || ((level, msg) => console.log(`[ TELEGRAM ] ${msg}`))
    const sock = createTelegramSock(token, helpers)
    const run = schedule || ((key, fn) => fn())

    const ctrl = { stopped: false, offset: 0, abort: new AbortController(), fatal: false }

    // validasi token (wait karein lagatar agar sirf network jo bermasalah)
    let me = null
    for (let wait = 2000; !ctrl.stopped;) {
        try { me = await call(token, 'getMe'); break } catch (e) {
            if (e.code === 401 || e.code === 404) throw new Error('Token Telegram valid nahi hai. Check karein dobara token se @BotFather.')
            say('warn', `Abhi nahi sakta contacting Telegram (${e.message}), dobara try karein ${Math.round(wait / 1000)} detik...`)
            await sleep(wait); wait = Math.min(wait * 2, 30_000)
        }
    }
    if (!me) throw new Error('Stopped pehle tersambung')

    sock.user = { id: userJid(me.id), name: me.first_name, username: me.username || '' }

    // polling & webhook nahi kar sakte Road bersamaan
    await call(token, 'deleteWebhook', { drop_pending_updates: cfg().dropPending !== false }).catch(() => null)

    if (cfg().registerCommands !== false) {
        await call(token, 'setMyCommands', {
            commands: [
                { command: 'menu', description: 'Daftar fitur bot' },
                { command: 'myid', description: 'Dekhein ID Telegram aap' },
                { command: 'ping', description: 'Check karein bot Alive' },
                { command: 'stop', description: 'OFF karein Notification se bot' }
            ]
        }).catch(() => null)
    }

    const ownersEmpty = () => !([].concat(cfg().owners || []).filter(Boolean).length)

    // Button inline pressed -> diperlakukan jaise user typing kar rahe hain fill karein tombolnya (mis. ".menj rpg")
    async function dispatchCallback(cq) {
        call(token, 'answerCallbackQuery', { callback_query_id: cq.id }).catch(() => null)
        const base = cq.message
        const data = cbStore.get(cq.data) ?? cq.data
        if (!base?.chat || !cq.from || !data) return
        return dispatch({
            message: {
                message_id: base.message_id, date: Math.floor(Date.now() / 1000), chat: base.chat, from: cq.from,
                text: String(data), is_topic_message: base.is_topic_message, message_thread_id: base.message_thread_id,
                // id unique per penekanan Button: message_id ka Bot Messages wohi used tamam tombolnya,
                // is liye baghair ye penekanan ke-2 dianggap duplikat/Bot Messages khud ki taraf se handler aur diabaikan
                _cbId: `cb${cq.id}`
            }
        })
    }

    async function dispatch(update) {
        if (update.callback_query) return dispatchCallback(update.callback_query)
        const msg = update.message
        if (!msg) return
        const maxAge = Number(cfg().maxAgeSec || 0)
        if (maxAge && Math.floor(Date.now() / 1000) - msg.date > maxAge) return

        // /start dan /myid dijawab langsung (juga di mode self & sebelum owner diatur)
        const first = (msg.text || '').trim()
        const sys = /^\/(start|myid|id|stop|berhenti)(?:@([A-Za-z0-9_]+))?(?=\s|$)/i.exec(first)
        if (sys && !msg.from?.is_bot && (!sys[2] || sys[2].toLowerCase() === String(me.username).toLowerCase())) {
            const word = sys[1].toLowerCase()
            // /start = daftar penerima notifikasi berkala, /stop = berhenti
            if (word === 'start') addSubscriber(msg.from, msg.chat)
            if (word === 'stop' || word === 'berhenti') {
                const was = removeSubscriber(msg.chat?.id)
                await sock.sendMessage(chatJidOf(msg.chat), { text: was ? '🔕 Notification turned OFF. Type karein /start kab sirf agar chahte hain menyalakannya dobara.' : 'Notification ho chuka Inactive. Type karein /start ke liye menyalakannya.' }).catch(() => null)
                return
            }
            const probe = buildMessage(sock, token, { ...msg, text: '/x' }, { prefix })
            if (probe) {
                const pfx = prefix()
                await sock.sendMessage(probe.chat, { text: infoText(probe, ownersEmpty(), pfx) }, { quoted: probe }).catch(() => null)
            }
            return
        }

        const m = buildMessage(sock, token, msg, { prefix })
        if (!m) return
        await run(m.chat, async () => {
            try { await handler(sock, m) } catch (e) { say('error', `handler: ${e.message}`) }
        })
    }

    async function loop() {
        let backoff = 1000
        while (!ctrl.stopped) {
            try {
                const updates = await call(token, 'getUpdates', {
                    offset: ctrl.offset, timeout: 50, allowed_updates: ['message', 'callback_query']
                }, {}, { timeout: 65_000, signal: ctrl.abort.signal })
                backoff = 1000
                for (const u of updates) {
                    ctrl.offset = u.update_id + 1
                    dispatch(u).catch(e => say('error', `dispatch: ${e.message}`))
                }
            } catch (e) {
                if (ctrl.stopped) break
                if (e.code === 401) { say('error', 'Token Telegram rejected, polling stopped.'); ctrl.fatal = true; break }
                if (e.code === 409) {
                    say('warn', 'Maujood hai instance doosra jo use karta hai bot Telegram ye (409). OFF karein doosra pehle.')
                    await sleep(5000); continue
                }
                say('warn', `Polling Failed (${e.message}), trying dobara ${Math.round(backoff / 1000)} detik...`)
                await sleep(backoff); backoff = Math.min(backoff * 2, 30_000)
            }
        }
    }

    say('ok', `Bot @${me.username} Connected`)
    loop()
    const promo = startPromo({ call: (method, params) => call(token, method, params), prefix, cfg: cfg().promo || {}, say })

    return {
        sock, me,
        stop() { ctrl.stopped = true; promo.stop(); try { ctrl.abort.abort() } catch {} },
        get fatal() { return ctrl.fatal }
    }
}
