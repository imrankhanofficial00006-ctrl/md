// cr: Abdul MD
// Change karein LID WhatsApp toh Mobile Number (JID) automatic.

const PN = 's.whatsapp.net'
const LID = 'lid'

const serverOf = (jid) => String(jid || '').split('@')[1] || ''
export const isLid = (jid) => serverOf(jid) === LID
export const isPn = (jid) => serverOf(jid) === PN

// buang suffix device (":12") taake key cache konsisten
export function cleanJid(jid) {
    if (!jid || typeof jid !== 'string') return jid
    const [user, server] = jid.split('@')
    if (!server) return jid
    return `${user.split(':')[0]}@${server}`
}

export const lidEnabled = () => global.autoLidToJid !== false

// ───────── cache dua direction (dibatasi taake RAM nahi membengkak) ─────────
const MAX = 5000
const lidToPn = new Map()
const pnToLid = new Map()

function put(map, k, v) {
    if (map.size >= MAX) map.delete(map.keys().next().value)
    map.set(k, v)
}

export function rememberPair(lid, pn) {
    lid = cleanJid(lid)
    pn = cleanJid(pn)
    if (!isLid(lid) || !isPn(pn)) return false
    put(lidToPn, lid, pn)
    put(pnToLid, pn, lid)
    return true
}

export const clearLidCache = () => { lidToPn.clear(); pnToLid.clear() }

// ───────── Convert sinkron (cache + alt) ─────────
/** LID -> JID Number. Nahi LID -> returned kya maujoodgi. Failed -> returned kya maujoodgi. */
export function toJidSync(jid, alt) {
    if (!lidEnabled() || !jid) return jid
    jid = cleanJid(jid)
    if (!isLid(jid)) return jid
    if (alt && isPn(alt)) { rememberPair(jid, alt); return cleanJid(alt) }
    return lidToPn.get(jid) || jid
}

/** JID Number -> LID agar kabhi known (mufeed ke liye mention Group mein mode LID). */
export function toLidSync(jid) {
    jid = cleanJid(jid)
    if (!jid || isLid(jid)) return jid
    return pnToLid.get(jid) || jid
}

// ───────── Convert async (Ask Baileys) ─────────
export async function toJid(sock, jid, alt) {
    if (!lidEnabled() || !jid) return jid
    const quick = toJidSync(jid, alt)
    if (!isLid(quick)) return quick
    try {
        const pn = await sock?.signalRepository?.lidMapping?.getPNForLID(quick)
        if (pn) { rememberPair(quick, pn); return cleanJid(pn) }
    } catch { /* abaikan, use karein LID kya maujoodgi */ }
    return quick
}

export async function toLid(sock, jid) {
    jid = cleanJid(jid)
    if (!jid || isLid(jid)) return jid
    const hit = pnToLid.get(jid)
    if (hit) return hit
    try {
        const lid = await sock?.signalRepository?.lidMapping?.getLIDForPN(jid)
        if (lid) { rememberPair(lid, jid); return cleanJid(lid) }
    } catch { /* abaikan */ }
    return jid
}

// ───────── help karein: lein contextInfo se Message raw (Included jo dibungkus ephemeral/viewOnce) ─────────
function contextOf(message, depth = 0) {
    if (!message || typeof message !== 'object' || depth > 4) return null
    for (const v of Object.values(message)) {
        if (!v || typeof v !== 'object') continue
        if (v.contextInfo) return v.contextInfo
        if (v.message) {
            const c = contextOf(v.message, depth + 1)
            if (c) return c
        }
    }
    return null
}

/**
 * Panggil PEHLE serialize(): filling cache ke liye tamam LID mein is Message (Sender, chat,
 * mention, jo mein-reply) taake serialize() jo sinkron seedha sakta mengonversi.
 */
export async function warmLid(sock, raw) {
    if (!lidEnabled() || !raw?.key) return
    try {
        const k = raw.key
        // 1) Partner Free se Baileys v7
        if (k.remoteJidAlt) rememberPair(k.remoteJid, k.remoteJidAlt)
        if (k.participantAlt) rememberPair(k.participant, k.participantAlt)

        // 2) collect karein LID jo abhi bhi abhi nahi known
        const ctx = contextOf(raw.message)
        const todo = new Set()
        for (const j of [k.remoteJid, k.participant, ctx?.participant, ...(ctx?.mentionedJid || [])]) {
            const c = cleanJid(j)
            if (isLid(c) && !lidToPn.has(c)) todo.add(c)
        }
        if (!todo.size) return

        // 3) Ask lid-mapping Baileys (paralel, Max 20 per Message)
        await Promise.all([...todo].slice(0, 20).map(j => toJid(sock, j)))

        // 4) abhi bhi maujood hai jo empty aur ye Group -> lengkapi se metadata Group (ho chuka mein-cache Baileys/bot)
        const left = [...todo].filter(j => !lidToPn.has(j))
        if (left.length && String(k.remoteJid || '').endsWith('@g.us')) {
            const meta = await sock?.groupMetadata?.(k.remoteJid).catch(() => null)
            for (const p of meta?.participants || []) {
                const lid = p.lid || (isLid(p.id) ? p.id : null)
                const pn = p.phoneNumber || p.jid || (isPn(p.id) ? p.id : null)
                if (lid && pn) rememberPair(lid, pn)
            }
        }
    } catch { /* mat pahunch gaya Message Failed processed gara-gara Convert */ }
}

/** Install karein listener Baileys taake cache filled automatic. Safe dipanggil mein har socket naya. */
export function installLidListeners(sock) {
    try {
        sock.toJid = (jid, alt) => toJid(sock, jid, alt)
        sock.toLid = (jid) => toLid(sock, jid)
        sock.toJidSync = toJidSync
        sock.toLidSync = toLidSync

        // v7: pemetaan LID<->Number naya found
        sock.ev.on('lid-mapping.update', (u) => {
            const list = Array.isArray(u) ? u : [u]
            for (const x of list) rememberPair(x?.lid, x?.pn || x?.jid)
        })
        // user sharing Number ke hum
        sock.ev.on('chats.phoneNumberShare', ({ lid, jid } = {}) => rememberPair(lid, jid))
        // Contact: kuch hissa Version filling id (LID) aur phoneNumber sekaligus
        sock.ev.on('contacts.upsert', (list) => {
            for (const c of list || []) rememberPair(c?.lid || c?.id, c?.phoneNumber || c?.jid || c?.id)
        })
        // Group: member ke paas hai id + phoneNumber
        sock.ev.on('groups.upsert', (list) => {
            for (const g of list || []) for (const p of g?.participants || []) rememberPair(p?.lid || p?.id, p?.phoneNumber || p?.jid || p?.id)
        })
    } catch { /* event available nahi hai mein Version ye: cache Fixed filled ke zariye warmLid */ }
    return sock
}

/**
 * Mention Group mein mode LID: mention use karein JID Number kabhi kabhi nahi ter-highlight.
 * Pembungkus ye change mentions (aur Text "@Number") toh LID, sirf agar:
 * - Destination hai Group ke sath addressingMode 'lid', aur
 * - pemetaan Number -> LID ho chuka known.
 * Plugin zaroorat nahi hai changed. Agar maujood hai jo Failed, Message sent kya maujoodgi.
 * @param getMeta async (groupJid) => metadata Group (use karein cache bot taake nahi add kar raha hai query)
 */
export function installMentionFix(sock, getMeta) {
    if (!sock?.sendMessage || sock.__mentionFix) return sock
    sock.__mentionFix = true
    const rawSend = sock.sendMessage.bind(sock)
    const digits = (j) => String(j).split('@')[0]

    sock.sendMessage = async (jid, content, ...rest) => {
        try {
            const list = content?.mentions
            const ctxList = content?.contextInfo?.mentionedJid
            if (lidEnabled() && typeof jid === 'string' && jid.endsWith('@g.us') && (Array.isArray(list) || Array.isArray(ctxList))) {
                const meta = await getMeta?.(jid)
                if (meta?.addressingMode === 'lid') {
                    const swaps = new Map() // digit Number -> digit LID, ke liye Text "@Number"
                    const conv = (arr) => arr.map((j) => {
                        const lid = toLidSync(j)
                        if (lid !== cleanJid(j) && isLid(lid)) swaps.set(digits(j), digits(lid))
                        return lid
                    })
                    const next = { ...content }
                    if (Array.isArray(list)) next.mentions = conv(list)
                    if (Array.isArray(ctxList)) next.contextInfo = { ...content.contextInfo, mentionedJid: conv(ctxList) }
                    if (swaps.size) {
                        for (const key of ['text', 'caption']) {
                            if (typeof next[key] !== 'string') continue
                            for (const [pn, lid] of swaps) next[key] = next[key].split(`@${pn}`).join(`@${lid}`)
                        }
                    }
                    content = next
                }
            }
        } catch { /* send karein kya maujoodgi */ }
        return rawSend(jid, content, ...rest)
    }
    return sock
}
