// cr: Abdul MD
import fs from 'fs'
import path from 'path'
import { isOwnerNumber } from '../../lib/core/system.js'

const SPAM_COUNT = 10 // Amount default agar nahi filled
const MAX_COUNT = 50 // limit Max per tembakan (hindari spam berlebihan / limit WhatsApp)
const SPAM_DELAY_MS = 700
const MAX_PER_PACK = 50 // limit Sticker mein ek Package
const MAX_NAME = 30
const DEFAULT_NAME = 'default'
const REACT_MAX_AGE_MS = 60 * 1000 // reaction purana (mis. Sent waqt bot offline) diabaikan

const KEY_PACKS = 'rstc' // { naam: [Sticker, ...] }
const KEY_REACT = 'rstcReact' // { on: true, map: { '🔥': { pack, count } } }
const LEGACY_FILES = ['./database/kernel/rstc.json', './data/rstc.json']

const sleep = (ms) => new Promise(r => setTimeout(r, ms))

// ───────── storage (global.kdb -> automatic Saved ke zariye proxy) ─────────

// data purana sakta hai berupa { naam: Sticker } (ek Sticker) -> jadikan Package
const normalize = (raw) => {
    const out = {}
    for (const [k, v] of Object.entries(raw || {})) out[k] = Array.isArray(v) ? v : (v ? [v] : [])
    return out
}

function packsDb() {
    if (global.kdb[KEY_PACKS] === undefined) {
        let raw = null
        for (const f of LEGACY_FILES) {
            try {
                if (!fs.existsSync(f)) continue
                raw = JSON.parse(fs.readFileSync(f, 'utf8'))
                try {
                    fs.mkdirSync('./database/kernel/backup-lama', { recursive: true })
                    fs.renameSync(f, path.join('./database/kernel/backup-lama', 'rstc.json'))
                } catch {}
                break
            } catch {}
        }
        global.kdb[KEY_PACKS] = normalize(raw)
    }
    return global.kdb[KEY_PACKS]
}

function reactDb() {
    const d = (global.kdb[KEY_REACT] ||= {})
    if (typeof d.on !== 'boolean') d.on = true
    d.map ||= {}
    return d
}

// assign ke proxy -> database shamil hon Saved
const save = () => {
    try {
        global.kdb[KEY_PACKS] = packsDb()
        global.kdb[KEY_REACT] = reactDb()
    } catch (e) { console.error('[RSTC]', e.message) }
}

const cleanName = (n) => String(n || '').toLowerCase().replace(/\s+/g, ' ').trim().slice(0, MAX_NAME) || DEFAULT_NAME

const packs = {
    names: () => Object.keys(packsDb()).filter(k => packsDb()[k]?.length),
    get: (name) => packsDb()[cleanName(name)] || null,
    add(name, entry) {
        const key = cleanName(name)
        const pack = (packsDb()[key] ||= [])
        if (pack.some(s => s.fileSha256 && s.fileSha256 === entry.fileSha256)) return { ok: false, key, msg: `Sticker wo ho chuka maujood hai mein Package *${key}*.` }
        if (pack.length >= MAX_PER_PACK) return { ok: false, key, msg: `Package *${key}* ho chuka bhara hua (Max ${MAX_PER_PACK} stiker).` }
        pack.push(entry)
        save()
        return { ok: true, key, msg: `Sticker ke-${pack.length} kamyab shamil kiya gaya ke *${key}*` }
    },
    removePack(name) {
        const key = cleanName(name)
        const db = packsDb()
        if (!db[key]) return `Package *${key}* nahi mila.`
        const n = db[key].length
        delete db[key]
        save()
        return `Package *${key}* (${n} Sticker) delete kiya gaya.`
    },
    removeAt(name, no) {
        const key = cleanName(name)
        const pack = packsDb()[key]
        if (!pack || no < 1 || no > pack.length) return null
        pack.splice(no - 1, 1)
        if (!pack.length) delete packsDb()[key]
        save()
        return `Sticker number ${no} delete kiya gaya se *${key}*${pack.length ? ` (sisa ${pack.length})` : ' (Package khali, shamil hon delete kiya gaya)'}.`
    },
    removeSticker(name, sha) {
        const key = cleanName(name)
        const pack = packsDb()[key]
        if (!pack) return `Package *${key}* nahi mila.`
        const i = pack.findIndex(s => s.fileSha256 === sha)
        if (i < 0) return `Sticker wo nahi maujood hai mein Package *${key}*.`
        pack.splice(i, 1)
        if (!pack.length) delete packsDb()[key]
        save()
        return `Sticker delete kiya gaya se *${key}*${pack.length ? ` (sisa ${pack.length})` : ' (Package khali, shamil hon delete kiya gaya)'}.`
    }
}

// ───────── emoji ─────────

// VS16 aur skin tone dibuang taake "❤" = "❤️" aur "👍🏽" = "👍"
const normEmoji = (t) => String(t || '')
    .replace(/[\uFE0E\uFE0F]/g, '')
    .replace(/[\u{1F3FB}-\u{1F3FF}]/gu, '')
    .trim()

const EMOJI_RE = /\p{Extended_Pictographic}|\p{Regional_Indicator}|[#*0-9]\u20E3/u
const segmenter = new Intl.Segmenter(undefined, { granularity: 'grapheme' })

// ke liye Display: simbol text (mis. ❤) diya gaya VS16 taake appeared ke taur par emoji colored
const showEmoji = (e) => (e.length === 1 && /[\u00A9\u00AE\u2190-\u21FF\u2300-\u27BF\u2B00-\u2BFF]/.test(e)) ? `${e}\uFE0F` : e

// ek emoji sirf (ek grapheme), is ke ilawa wo null
function parseEmoji(token) {
    const t = normEmoji(token)
    if (!t || !EMOJI_RE.test(t)) return null
    return [...segmenter.segment(t)].length === 1 ? t : null
}

// ───────── Convert field raw stickerMessage ↔ JSON ─────────
const toBase64 = (v) => {
    if (!v) return undefined
    return Buffer.isBuffer(v) ? v.toString('base64') : Buffer.from(v).toString('base64')
}
const toStrNum = (v) => {
    if (v === undefined || v === null) return undefined
    return typeof v?.toString === 'function' ? v.toString() : String(v)
}
// kebalikan toBase64, istemal hota hai waqt shooting Sticker
const fromB64 = (v) => (Buffer.isBuffer(v) || v instanceof Uint8Array) ? v : Buffer.from(v, 'base64')

const toEntry = (q) => ({
    url: q.url,
    fileSha256: toBase64(q.fileSha256),
    fileEncSha256: toBase64(q.fileEncSha256),
    mediaKey: toBase64(q.mediaKey),
    mimetype: q.mimetype,
    height: q.height,
    width: q.width,
    directPath: q.directPath,
    fileLength: toStrNum(q.fileLength),
    mediaKeyTimestamp: toStrNum(q.mediaKeyTimestamp),
    isAnimated: !!q.isAnimated,
    isAvatar: !!q.isAvatar,
    isAiSticker: !!q.isAiSticker,
    isLottie: !!q.isLottie,
    // izafi ke liye Sticker gerak (preview frame pehla)
    firstFrameLength: q.firstFrameLength || undefined,
    firstFrameSidecar: toBase64(q.firstFrameSidecar),
    pngThumbnail: toBase64(q.pngThumbnail),
    stickerSentTs: toStrNum(q.stickerSentTs)
})

const toContent = (s) => ({
    url: s.url,
    fileSha256: fromB64(s.fileSha256),
    fileEncSha256: fromB64(s.fileEncSha256),
    mediaKey: fromB64(s.mediaKey),
    mimetype: s.mimetype,
    height: s.height,
    width: s.width,
    directPath: s.directPath,
    fileLength: s.fileLength,
    mediaKeyTimestamp: s.mediaKeyTimestamp,
    isAnimated: s.isAnimated,
    isAvatar: s.isAvatar,
    isAiSticker: s.isAiSticker,
    isLottie: s.isLottie,
    ...(s.firstFrameLength ? { firstFrameLength: s.firstFrameLength } : {}),
    ...(s.firstFrameSidecar ? { firstFrameSidecar: fromB64(s.firstFrameSidecar) } : {}),
    ...(s.pngThumbnail ? { pngThumbnail: fromB64(s.pngThumbnail) } : {}),
    ...(s.stickerSentTs ? { stickerSentTs: s.stickerSentTs } : {})
})

// order Random baghair pengulangan pahunch gaya sab Sticker bahir niklein, phir diacak repeat
// (Sticker jo sama nahi appeared do baar berturut-turut)
function* shuffled(list) {
    let last = -1
    while (true) {
        const order = list.map((_, i) => i)
        for (let i = order.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [order[i], order[j]] = [order[j], order[i]]
        }
        if (order.length > 1 && order[0] === last) order.push(order.shift())
        for (const i of order) { last = i; yield list[i] }
    }
}

// ───────── shooting (istemal hota hai command aur reaction) ─────────

// chat jo ho raha shot, taake nahi tumpang tindih
const running = new Set()

const clampCount = (n) => Math.min(MAX_COUNT, Math.max(1, Math.floor(Number(n)) || SPAM_COUNT))

async function fire(sock, chat, target, pack, count) {
    const picker = shuffled(pack)
    running.add(chat)
    try {
        for (let i = 0; i < count; i++) {
            const sticker = picker.next().value
            await sock.relayMessage(chat, {
                messageContextInfo: { messageAssociation: { associationType: 11, parentMessageKey: target } },
                stickerMessage: toContent(sticker)
            }, {})
            if (i < count - 1) await sleep(SPAM_DELAY_MS)
        }
    } finally {
        running.delete(chat)
    }
}

// "ara 20" -> { name: 'ara', count: 20 }; token aakhri berupa number = Amount
function parsePackArgs(tokens) {
    const parts = [...tokens]
    let count = SPAM_COUNT
    let capped = false
    if (parts.length && /^\d+$/.test(parts[parts.length - 1])) count = parseInt(parts.pop(), 10)
    if (count > MAX_COUNT) { count = MAX_COUNT; capped = true }
    return { name: parts.join(' ') || DEFAULT_NAME, count, capped }
}

// ───────── shoot ke zariye reaction emoji ─────────

const numOf = (j) => String(j || '').split('@')[0].split(':')[0]

const isBotJid = (sock, j) => {
    const n = numOf(j)
    return !!n && [sock.user?.id, sock.user?.lid].filter(Boolean).map(numOf).includes(n)
}

// jo bereaksi zaroori hai owner: Account bot khud, ya number jo Registered ke taur par owner
async function reactorIsOwner(sock, key) {
    if (key.fromMe) return true
    const candidates = [key.participant, key.participantAlt, key.participantPn, key.remoteJid]
        .filter(j => j && !/@g\.us$/.test(j))
    for (const j of candidates) {
        const n = numOf(j)
        if (n && await isOwnerNumber(sock, n).catch(() => false)) return true
    }
    return false
}

// Key paigham target par event reaction calculated se Angle dekhein jo bereaksi.
// relayMessage zaroorat hai Angle dekhein Account bot, toh dikonversi agar jo bereaksi nahi hai Account bot.
function targetFor(sock, rkey, tgt, chat) {
    const isGroup = /@g\.us$/.test(chat)

    if (rkey.fromMe) {
        return { remoteJid: chat, fromMe: !!tgt.fromMe, id: tgt.id, participant: isGroup ? tgt.participant : undefined }
    }

    const reactor = rkey.participant || rkey.remoteJid
    if (tgt.fromMe) {
        // paigham ka jo bereaksi (owner), nahi hai ka bot
        return { remoteJid: chat, fromMe: false, id: tgt.id, participant: isGroup ? reactor : undefined }
    }

    // paigham ka shakhs doosra: chat mein Private berarti ka bot
    const author = isGroup ? tgt.participant : undefined
    return { remoteJid: chat, fromMe: isGroup ? isBotJid(sock, author) : true, id: tgt.id, participant: author }
}

const seenReactions = new Map()

async function onReaction(sock, ev) {
    const r = ev?.reaction
    const tgt = ev?.key
    if (!sock || !r?.key || !tgt?.id) return

    const emoji = normEmoji(r.text)
    if (!emoji) return // reaction delete kiya gaya

    const cfg = reactDb()
    if (cfg.on === false) return
    const rule = cfg.map[emoji]
    if (!rule) return

    // abaikan reaction purana (Sent waqt bot offline / sinkronisasi repeat)
    const ts = Number(String(r.senderTimestampMs ?? ''))
    if (ts && Date.now() - ts > REACT_MAX_AGE_MS) return

    // ek reaction mat processed do baar
    const dedupe = `${r.key.id}|${emoji}`
    if (seenReactions.has(dedupe)) return
    seenReactions.set(dedupe, Date.now())
    if (seenReactions.size > 200) seenReactions.delete(seenReactions.keys().next().value)

    if (!(await reactorIsOwner(sock, r.key))) return

    const chat = r.key.remoteJid || tgt.remoteJid
    if (!chat || chat === 'status@broadcast' || running.has(chat)) return

    const pack = packs.get(rule.pack)
    if (!pack?.length) return

    await fire(sock, chat, targetFor(sock, r.key, tgt, chat), pack, clampCount(rule.count))
}

// Plugin nahi received event reaction se handler, toh install karein Listener khud mein socket on.
// global.sock change kiya ja sakta hai har bot tersambung repeat, toh checked berkala aur installed repeat.
// Agar plugin mein-reload, Listener purana dibuang pehle taake nahi dobel.
const WATCHER = '__rstcReactWatcher'

function installWatcher() {
    const old = global[WATCHER]
    if (old) {
        clearInterval(old.timer)
        try { old.sock?.ev.off('messages.reaction', old.fn) } catch {}
    }

    const state = { sock: null, fn: null, timer: null }

    state.fn = (events) => {
        for (const ev of events || []) {
            onReaction(state.sock, ev).catch(e => console.error('[RSTC] reaction:', e?.message || e))
        }
    }

    const attach = () => {
        const sock = global.sock
        if (!sock?.ev || typeof sock.relayMessage !== 'function' || sock === state.sock) return
        try { state.sock?.ev.off('messages.reaction', state.fn) } catch {}
        sock.ev.on('messages.reaction', state.fn)
        state.sock = sock
    }

    attach()
    state.timer = setInterval(attach, 5000)
    state.timer.unref?.()
    global[WATCHER] = state
}

installWatcher()

// ───────── text ─────────

const listText = () => {
    const names = packs.names()
    return names.length ? `Sticker Available:\n${names.map(n => `• ${n} (${packsDb()[n].length})`).join('\n')}` : null
}

const emojiListText = (p) => {
    const cfg = reactDb()
    const rows = Object.entries(cfg.map)
    const head = `Shoot ke zariye reaction: *${cfg.on ? 'Active' : 'Dead'}*`
    if (!rows.length) return `${head}\n\nAbhi nahi maujood hai emoji. Set ke sath *${p}rstc emoji <emoji> [naam] [Amount]*`
    return `${head}\n\n${rows.map(([e, r]) => `${showEmoji(e)}  →  ${r.pack} × ${r.count}${packs.get(r.pack)?.length ? '' : ' (Package abhi maujood nahi hai)'}`).join('\n')}`
}

const helpText = (p) =>
    `*${p}rstc* [naam] [Amount] (reply paigham kya sirf)\n` +
    ` → shoot Sticker Random se Package "naam" (default: *${DEFAULT_NAME}*) sebanyak "Amount" (default ${SPAM_COUNT}, Max ${MAX_COUNT})\n` +
    `  → misaal: *${p}rstc ara 20*, *${p}rstc win 1*, *${p}rstc 5*\n\n` +
    `*${p}rstc add [naam]* (reply Sticker, tasveer ya gerak)\n` +
    ` → add karein Sticker ke Package "naam" (default: *${DEFAULT_NAME}*), ek Package ijazat bohot Sticker\n\n` +
    `*${p}rstc del <naam>*\n` +
    ` → delete karein tamam Package\n` +
    `*${p}rstc del <naam> <no>*\n` +
    ` → delete karein Sticker number <no> se Package\n` +
    `*${p}rstc del <naam>* (sath sath reply Sticker)\n` +
    ` → delete karein Sticker wo sirf se Package\n\n` +
    `*${p}rstc list*\n` +
    ` → dekhein sab Package aur Amount stikernya\n\n` +
    `*Shoot ke zariye reaction*\n` +
    `*${p}rstc emoji <emoji> [naam] [Amount]*\n` +
    ` → set emoji. Baad wo sirf dein reaction emoji wo ke paigham kya sirf\n` +
    `*${p}rstc emoji del <emoji>*  → delete karein emoji\n` +
    `*${p}rstc emoji on|off*  → on / band karein\n` +
    `*${p}rstc emoji*  → dekhein emoji jo ho chuka diset`

// ───────── command ─────────

let handler = async (m, { sock, text, prefix, reply, isOwner }) => {
    if (!isOwner) return
    const p = prefix || '.'
    const q = m.quoted
    const trimmed = String(text || '').trim()
    const sub = trimmed.split(/\s+/)[0]?.toLowerCase() || ''
    const arg = trimmed.slice(sub.length).trim()

    // ───── .rstc add [naam] ─────
    if (sub === 'add') {
        if (!q || q.mtype !== 'stickerMessage') return reply('Reply ke Sticker pehle ke liye mein-add.')
        const r = packs.add(arg, toEntry(q))
        return reply(`${r.msg}\n\n${listText() || ''}`.trim())
    }

    // ───── .rstc del <naam> [no] (ya reply Sticker) ─────
    if (['del', 'delete', 'remove'].includes(sub)) {
        if (!arg) return reply(`Dein naam paketnya, misaal: *${p}rstc del naam*`)

        // reply Sticker → delete karein Sticker wo sirf
        if (q?.mtype === 'stickerMessage') return reply(packs.removeSticker(arg, toBase64(q.fileSha256)))

        // number mein end → delete karein Sticker number wo (agar paketnya maujood hai)
        const parts = arg.split(/\s+/)
        if (parts.length > 1 && /^\d+$/.test(parts[parts.length - 1])) {
            const no = parseInt(parts[parts.length - 1], 10)
            const res = packs.removeAt(parts.slice(0, -1).join(' '), no)
            if (res) return reply(res)
        }
        return reply(packs.removePack(arg))
    }

    // ───── .rstc list ─────
    if (sub === 'list') {
        return reply(listText() || `Abhi nahi maujood hai Sticker. Add karein pehle istemal karein *${p}rstc add [naam]* (reply Sticker).`)
    }

    // ───── .rstc emoji ... ─────
    if (['emoji', 'react', 'reaksi'].includes(sub)) {
        const tokens = arg.split(/\s+/).filter(Boolean)
        const first = tokens[0]?.toLowerCase()
        const cfg = reactDb()

        if (!first || first === 'list') return reply(emojiListText(p))

        if (first === 'on' || first === 'off') {
            cfg.on = first === 'on'
            save()
            return reply(`Shoot ke zariye reaction abhi *${cfg.on ? 'Active' : 'Dead'}*.`)
        }

        if (['del', 'delete', 'delete karein', 'remove'].includes(first)) {
            const e = parseEmoji(tokens[1])
            if (!e) return reply(`Batayein emojinya, misaal: *${p}rstc emoji del 🔥*`)
            if (!cfg.map[e]) return reply(`Emoji ${showEmoji(e)} abhi nahi diset.`)
            delete cfg.map[e]
            save()
            return reply(`Emoji ${showEmoji(e)} delete kiya gaya.\n\n${emojiListText(p)}`)
        }

        const e = parseEmoji(tokens[0])
        if (!e) return reply(`Wo nahi hai emoji (sirf ek emoji).\nMisaal: *${p}rstc emoji 🔥 ara 20*`)

        const { name, count, capped } = parsePackArgs(tokens.slice(1))
        if (count < 1) return reply('Min limit 1.')
        const key = cleanName(name)
        cfg.map[e] = { pack: key, count }
        save()

        const notes = []
        if (capped) notes.push(`Amount dibatasi Max ${MAX_COUNT}.`)
        if (!packs.get(key)?.length) notes.push(`Package *${key}* abhi nahi maujood hai, add karein istemal karein *${p}rstc add ${key}* (reply Sticker).`)
        return reply([`Reaction ${showEmoji(e)} hoga shooting *${key}* sebanyak ${count}x.`, ...notes, '', emojiListText(p)].join('\n'))
    }

    // ───── .rstc [naam] [Amount] (reply paigham kya sirf) → shoot Sticker ─────
    if (!q) return reply(helpText(p))

    const { name, count, capped } = parsePackArgs(trimmed.split(/\s+/).filter(Boolean))
    if (count < 1) return reply('Min limit 1.')
    const pack = packs.get(name)
    if (!pack?.length) {
        return reply(
            `Sticker *${cleanName(name)}* abhi nahi maujood hai di list.\n` +
            (listText() || `Abhi nahi maujood hai Sticker bilkul, add karein pehle istemal karein *${p}rstc add [naam]* (reply Sticker).`)
        )
    }

    if (typeof sock.relayMessage !== 'function') return reply('Feature ye sirf Available mein WhatsApp.')
    if (running.has(m.chat)) return reply('Abhi bhi shooting chat mein ye, intezar karein khatam pehle.')

    // key paigham jo shot
    const target = {
        remoteJid: q.chat || m.chat,
        fromMe: !!q.fromMe,
        id: q.id,
        participant: m.isGroup ? q.senderRaw : undefined
    }

    if (capped) await reply(`Amount dibatasi Max ${MAX_COUNT}.`)

    try {
        await fire(sock, m.chat, target, pack, count)
    } catch (e) {
        console.error('[RSTC]', e)
        return reply(`❌ Nakaam shooting Sticker: ${e.message}`)
    }
}

handler.command = ['rstc']
handler.help = ['rstc [nama] [jumlah]', 'rstc add [Name]', 'rstc del <nama> [no]', 'rstc list', 'rstc emoji <emoji> [nama] [jumlah]']
handler.tags = ['owner']
handler.owner = true

export default handler
