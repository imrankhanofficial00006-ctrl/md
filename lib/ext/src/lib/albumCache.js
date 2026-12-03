// cr: Abdul MD
/**
‎✧ Name : albumCache
‎✧ Category: lib
‎✧ Description: Cache in-memory ke liye ngelacak album (multi-Photo/video) WhatsApp.
‎✧ Dipisah se img2sp.js taake sakta dipake plugin manapun (crm,
‎✧ relaymsg, img2sp, wagera) baghair zaroori aapas mein require ek doosre se.
**/

const { proto } = require("../../../baileys-compat.js") // sesuaikan agar naam package proto fork aap farq

const ALBUM_ASSOCIATION_TYPE = 1
const ALBUM_CACHE_TTL_MS = 15 * 60 * 1000 // 15 minute
const ALBUM_CACHE_MAX_PER_CHAT = 200

// IMPORTANT: istemal karein global, Nahi hai const module-scope normal. Har hot-reload
// (.ganticode) banayein instance module Naya ke sath closure naya — agar Map ye
// sirf module-scope const, plugin jo require() bohot pas boot aur nahi kabhi
// mein-reload (Example handler.js) bakal lagatar nunjuk ke Map Version Purana, temporary
// plugin jo abis mein-reload nunjuk ke Map Version Naya jo khali. Data jo
// likha gaya ghalat ek nahi hoga kabhi kebaca jo doosra. Istemal karein global taake
// sab instance module (purana ya naya, se file manapun) hamesha read karein/likhein
// Map jo sama exact.
if (!global.__albumMessageCache) global.__albumMessageCache = new Map()
const albumMessageCache = global.__albumMessageCache // chat -> Array<{ id, timestamp, normalized }>

function normalizeMessage(rmsg) {
    return proto.WebMessageInfo.toObject(
        proto.WebMessageInfo.fromObject(rmsg),
        {
            enums: Number,
            longs: Number,
            bytes: String,
            defaults: false,
        },
    )
}

function getSenderId(key) {
    if (!key) return null
    if (key.fromMe) return 'me'
    return key.participant || key.remoteJid || null
}

// Kholein bungkus associatedChildMessage (agar maujood hai) toh Shape paigham normal,
// taake Consumer (img2sp, crm, wagera) nahi zaroorat hai pata Question structure asosiasi album.
function unwrapAssociatedChild(msg) {
    const contextInfo = msg.message?.messageContextInfo
    const inner = msg.message?.associatedChildMessage?.message
    if (!inner) return msg

    return {
        ...msg,
        message: {
            ...inner,
            messageContextInfo: contextInfo,
        },
    }
}

function pruneAlbumCacheEntry(list) {
    const cutoff = Date.now() - ALBUM_CACHE_TTL_MS
    let start = 0
    while (start < list.length && list[start].timestamp < cutoff) start++
    if (start > 0) list.splice(0, start)
    if (list.length > ALBUM_CACHE_MAX_PER_CHAT) list.splice(0, list.length - ALBUM_CACHE_MAX_PER_CHAT)
}

// Dipanggil ke liye Har paigham dakhil hon (aam taur par se messageHandler mein handler.js,
// pehle ya baad serialize — freely, asal raw msg ala Baileys). Nahi hai sirf
// pas command dipanggil, kyunke agar gitu, album jo direply zaroor ho chuka ke zariye
// duluan aur nahi ketangkep. Konsekuensinya: talash album sirf nemu item jo
// received SELAGI bot dobara ON (album jo dakhil hon pehle bot restart nahi maujood hai).
function cacheAlbumCandidate(rawMsg) {
    if (!rawMsg) return

    const chat = rawMsg.key?.remoteJid
    if (!chat || !rawMsg.message) return

    let normalized
    try {
        normalized = normalizeMessage(rawMsg)
    } catch (e) {
        console.log('[albumCache] DEBUG cacheAlbumCandidate normalize nakaam:', e.message)
        return
    }

    const assoc = normalized?.message?.messageContextInfo?.messageAssociation
    const hasAssocChild = normalized?.message?.associatedChildMessage

    // Sirf zaroorat hai simpen paigham jo waqai part se asosiasi album (hemat Memory)
    if (!assoc?.parentMessageKey && !hasAssocChild) return

    if (!albumMessageCache.has(chat)) albumMessageCache.set(chat, [])
    const list = albumMessageCache.get(chat)

    list.push({
        id: normalized.key?.id,
        timestamp: Date.now(),
        normalized,
    })

    pruneAlbumCacheEntry(list)
}

function findAlbumChildren(chat, parentId, parentSender) {
    const list = albumMessageCache.get(chat)
    if (!list?.length) return []

    const children = []

    for (const entry of list) {
        if (entry.id === parentId) continue

        const normalized = entry.normalized
        const assoc = normalized?.message?.messageContextInfo?.messageAssociation
        if (!assoc?.parentMessageKey) continue
        if (assoc.parentMessageKey.id !== parentId) continue
        if (assoc.parentMessageKey.remoteJid && assoc.parentMessageKey.remoteJid !== chat) continue
        if (assoc.associationType !== ALBUM_ASSOCIATION_TYPE) continue

        if (getSenderId(normalized.key) !== parentSender) continue

        children.push(normalized)
    }

    return children
}

module.exports = {
    ALBUM_ASSOCIATION_TYPE,
    normalizeMessage,
    getSenderId,
    unwrapAssociatedChild,
    cacheAlbumCandidate,
    findAlbumChildren,
}