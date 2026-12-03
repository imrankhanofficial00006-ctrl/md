// cr: Abdul MD
// Penghubung game RPG (koboy, Chess, uno, gaple, wagera) ke engine bot aur data user.

import fs from 'fs'
import path from 'path'
import { saveDB, DB_DIR } from '../core/system.js'
import { getOwners } from '../core/system.js'
import { getMeta } from '../platform/wa.js'
import {
    rpgStore, makeDefaultUser, ensureUser, wrapMessage, toPN, wrapPlugin, promptRegister,
    xpRange, findLevel, notifyLevelUp, saluranCtx, config as engineConfig
} from '../engine/plugins.js'

export { xpRange, findLevel }

const SELF = Symbol('flat')
const cleanId = (jid) => String(jid || '').replace(/@.+/g, '').replace(/:\d+$/, '')
const isBadJid = (jid) => /@(g\.us|broadcast|newsletter)$/.test(String(jid || ''))
const keyFor = (id) => `${id}@s.whatsapp.net`

// ───────── config ala backup (built upar config Abdul MD) ─────────
export const config = Object.create(engineConfig, {
    owner: { get: () => ({ number: getOwners().map(n => String(n).replace(/\D/g, '')), name: global.ownername || 'Owner' }) },
    energi: { value: { enabled: true, default: 20, premium: -1, owner: -1 } },
    command: { get: () => ({ prefix: (Array.isArray(global.prefix) ? global.prefix[0] : global.prefix) || '.' }) }
})
config.isOwner = (jid) => {
    const n = cleanId(jid)
    return !!n && getOwners().some(o => String(o).replace(/\D/g, '') === n)
}
config.isPremium = (jid) => {
    const n = cleanId(jid)
    if (!n) return false
    if (config.isOwner(n)) return true
    const u = rpgStore().users[keyFor(n)]
    return !!(u && (u.premium === true || Number(u.premiumTime) > Date.now()))
}
const MSG = {
    groupOnly: '⚠️ Ye Feature sirf use ho sakta hai Group mein.',
    privateOnly: '⚠️ Ye Feature sirf use ho sakta hai chat mein Private.',
    adminOnly: '⚠️ Ye Feature sirf Admin ke liye hai Group.',
    botAdminOnly: '⚠️ Jadikan bot Group Admin pehle.',
    energiExceeded: '⚡ *Limit khatam ho gayi hai!* Limit Aap pehle hi habis, Buy karein ke zariye *.buy limit* ya wait karein reset.',
    cooldown: '🕕 *Wait karein pehle!* Aap abhi bhi mein cooldown. Wait karein %time% second dobara ya.'
}
Object.defineProperty(config, 'messages', {
    get: () => ({ ...engineConfig.messages, ...MSG }),
    configurable: true
})
export default config

// ───────── storage ─────────
let saveTimer = null
function saveSoon() {
    if (saveTimer) return
    saveTimer = setTimeout(() => {
        saveTimer = null
        try { saveDB(global.kdb) } catch { }
    }, 3000)
    saveTimer.unref?.()
}

// data is ke ilawa user (Group, setting, stat, guild, simulator, ...) shamil hon Saved mein rpgData
function ext() {
    const s = rpgStore()
    const e = (s.bridge ||= {})
    e.groups ||= {}
    e.settings ||= {}
    e.stats ||= {}
    e.sewa ||= { enabled: false, groups: {} }
    e.legacy ||= { clans: {}, sider: {}, antipm: {}, autopost: {}, activeWars: {}, pendingWars: {}, warHistory: [] }
    e.guilds ||= {}
    e.simulator ||= {}
    e.bots ||= { stock: {} }
    e.game ||= {}
    return e
}

// ───────── Display user ─────────
const FLAT_ALIAS = { koin: 'money', energi: 'limit', isPremium: 'premium', isRegistered: 'registered', isBanned: 'banned', maxHealth: 'maxhealth' }
const RPG_ALIAS = { health: 'health', maxHealth: 'maxhealth', mana: 'kahan', stamina: 'Stamina' }
// field flat jo nahi item (nahi shamil hon calculated ke taur par inventory)
const NOT_ITEM = new Set(['exp', 'money', 'level', 'limit', 'age', 'regTime', 'afk', 'warn', 'premiumTime', 'health', 'maxhealth', 'Stamina', 'kahan', 'energy', 'gold', 'bank', 'atm', 'fullatm', 'horseexp'])
const isItemKey = (k, v) => typeof v === 'number' && !NOT_ITEM.has(k) && !/^(last|cd|cooldown)/i.test(k)

function rpgView(u) {
    const store = (u.rpgx ||= {})
    return new Proxy(store, {
        get(t, p) {
            if (typeof p === 'symbol') return Reflect.get(t, p)
            if (p === 'level') return u.level
            if (RPG_ALIAS[p]) return u[RPG_ALIAS[p]]
            return t[p]
        },
        set(t, p, v) {
            if (p === 'level') return true // level dikelola System level Abdul MD
            if (RPG_ALIAS[p]) u[RPG_ALIAS[p]] = v
            else t[p] = v
            saveSoon()
            return true
        },
        has(t, p) { return p === 'level' || !!RPG_ALIAS[p] || p in t },
        ownKeys(t) { return [...new Set([...Reflect.ownKeys(t), 'level', ...Object.keys(RPG_ALIAS)])] },
        getOwnPropertyDescriptor(t, p) {
            if (p === 'level' || RPG_ALIAS[p]) return { value: this.get(t, p), writable: true, enumerable: true, configurable: true }
            return Reflect.getOwnPropertyDescriptor(t, p)
        },
        deleteProperty(t, p) { delete t[p]; saveSoon(); return true }
    })
}

function inventoryView(u) {
    const store = (u.inventoryx ||= {})
    const flatItem = (p) => typeof p === 'string' && Object.prototype.hasOwnProperty.call(u, p) && typeof u[p] === 'number'
    return new Proxy(store, {
        get(t, p) {
            if (typeof p === 'symbol') return Reflect.get(t, p)
            if (p in t) return t[p]
            if (flatItem(p) && !NOT_ITEM.has(p)) return u[p]
            return undefined
        },
        set(t, p, v) {
            if (flatItem(p) && !NOT_ITEM.has(p) && !(p in t)) u[p] = v
            else t[p] = v
            saveSoon()
            return true
        },
        has(t, p) { return p in t || (flatItem(p) && !NOT_ITEM.has(p)) },
        ownKeys(t) {
            const flat = Object.keys(u).filter(k => isItemKey(k, u[k]) && !(k in t))
            return [...Reflect.ownKeys(t), ...flat]
        },
        getOwnPropertyDescriptor(t, p) {
            if (p in t) return Reflect.getOwnPropertyDescriptor(t, p)
            if (flatItem(p) && !NOT_ITEM.has(p)) return { value: u[p], writable: true, enumerable: true, configurable: true }
            return undefined
        },
        deleteProperty(t, p) { delete t[p]; if (flatItem(p) && !NOT_ITEM.has(p)) u[p] = 0; saveSoon(); return true }
    })
}

const views = new WeakMap()
function userView(u, id) {
    if (views.has(u)) return views.get(u)
    const view = new Proxy(u, {
        get(t, p) {
            if (p === SELF) return t
            if (typeof p === 'symbol') return Reflect.get(t, p)
            if (p === 'rpg') return rpgView(t)
            if (p === 'inventory') return inventoryView(t)
            if (p === 'jid' || p === 'number') return id
            if (p === 'cooldowns') return (t.cooldowns ||= {})
            if (p === 'saldo') return t.saldo ?? 0
            if (FLAT_ALIAS[p]) return t[FLAT_ALIAS[p]]
            return t[p]
        },
        set(t, p, v) {
            if (p === 'rpg') { Object.assign(rpgView(t), v); return true }
            if (p === 'inventory') { Object.assign(inventoryView(t), v); return true }
            if (FLAT_ALIAS[p]) t[FLAT_ALIAS[p]] = v
            else t[p] = v
            saveSoon()
            return true
        },
        has(t, p) { return p === 'rpg' || p === 'inventory' || !!FLAT_ALIAS[p] || p in t },
        ownKeys(t) { return [...new Set([...Reflect.ownKeys(t), 'rpg', 'inventory', ...Object.keys(FLAT_ALIAS)])] },
        getOwnPropertyDescriptor(t, p) {
            if (p === 'rpg' || p === 'inventory' || FLAT_ALIAS[p]) return { value: this.get(t, p), writable: true, enumerable: true, configurable: true }
            return Reflect.getOwnPropertyDescriptor(t, p)
        },
        deleteProperty(t, p) { delete t[FLAT_ALIAS[p] || p]; saveSoon(); return true }
    })
    views.set(u, view)
    return view
}

/** record user Abdul MD (flat) mein back Display */
export const flatOf = (user) => (user && user[SELF]) || user

// db.db.data.users: Map Number -> Display user (sakta mein-loop aur changed)
const usersMap = new Proxy({}, {
    get(_, p) {
        if (typeof p === 'symbol') return undefined
        const u = rpgStore().users[keyFor(cleanId(p))]
        return u ? userView(u, cleanId(p)) : undefined
    },
    set(_, p, v) {
        const id = cleanId(p)
        const users = rpgStore().users
        const u = users[keyFor(id)] || (users[keyFor(id)] = makeDefaultUser(v?.name || id))
        if (v && typeof v === 'object') Object.assign(userView(u, id), v)
        saveSoon()
        return true
    },
    has(_, p) { return typeof p === 'string' && !!rpgStore().users[keyFor(cleanId(p))] },
    deleteProperty(_, p) { delete rpgStore().users[keyFor(cleanId(p))]; saveSoon(); return true },
    ownKeys() { return Object.keys(rpgStore().users).filter(k => k.endsWith('@s.whatsapp.net')).map(cleanId) },
    getOwnPropertyDescriptor(_, p) {
        const v = typeof p === 'string' ? this.get(_, p) : undefined
        return v ? { value: v, writable: true, enumerable: true, configurable: true } : undefined
    }
})

// ───────── database ala backup ─────────
const data = {
    users: usersMap,
    get groups() { return ext().groups },
    get settings() { return ext().settings },
    get stats() { return ext().stats },
    get sewa() { return ext().sewa },
    get legacy() { return ext().legacy },
    get guilds() { return ext().guilds },
    get simulator() { return ext().simulator },
    get bots() { return ext().bots },
    get clans() { return ext().legacy.clans },
    get activeWars() { return ext().legacy.activeWars },
    get pendingWars() { return ext().legacy.pendingWars },
    get warHistory() { return ext().legacy.warHistory },
    premium: [], owner: [], partner: []
}

const database = {
    db: { data, write: () => { saveSoon() }, read: () => { } },
    get data() { return data },
    get users() { return data.users },
    get groups() { return data.groups },
    get settings() { return data.settings },
    get stats() { return data.stats },
    get sewa() { return data.sewa },
    get legacy() { return data.legacy },

    markDirty() { saveSoon() },
    async save() { try { saveDB(global.kdb); return true } catch { return false } },
    flushAll() { try { saveDB(global.kdb) } catch { } },

    getUser(jid) {
        if (!jid || isBadJid(jid)) return null
        const id = cleanId(jid)
        if (!id) return null
        const u = rpgStore().users[keyFor(id)]
        return u ? userView(u, id) : null
    },
    setUser(jid, patch = {}) {
        if (!jid || isBadJid(jid)) return null
        const id = cleanId(jid)
        if (!id) return null
        const users = rpgStore().users
        const u = users[keyFor(id)] || (users[keyFor(id)] = makeDefaultUser(patch.name || id))
        const view = userView(u, id)
        for (const key of Object.keys(patch)) view[key] = patch[key]
        saveSoon()
        return view
    },
    deleteUser(jid) {
        const key = keyFor(cleanId(jid))
        if (!rpgStore().users[key]) return false
        delete rpgStore().users[key]
        saveSoon()
        return true
    },
    getAllUsers() { return data.users },
    getUserCount() { return Object.keys(data.users).length },

    updateEnergi(jid, amount) {
        const user = this.getUser(jid) || this.setUser(jid)
        if (!user) return 0
        if (user.energi === -1) return -1
        if (config.isOwner(jid) || config.isPremium(jid)) return -1
        user.energi = Math.max(0, (Number(user.energi) || 0) + amount)
        saveSoon()
        return user.energi
    },
    updateKoin(jid, amount) {
        const user = this.getUser(jid) || this.setUser(jid)
        if (!user) return 0
        user.koin = Math.max(0, Math.min(9e12, (Number(user.koin) || 0) + amount))
        saveSoon()
        return user.koin
    },
    updateSaldo(jid, amount) {
        const user = this.getUser(jid) || this.setUser(jid)
        if (!user) return 0
        user.saldo = Math.max(0, (Number(user.saldo) || 0) + amount)
        saveSoon()
        return user.saldo
    },
    updateExp(jid, amount) {
        const user = this.getUser(jid) || this.setUser(jid)
        if (!user) return 0
        user.exp = Math.max(0, Math.min(9e9, (Number(user.exp) || 0) + amount))
        saveSoon()
        return user.exp
    },
    getTopUsers(field, limit = 10) {
        return Object.values(data.users)
            .filter(u => (u[field] || 0) > 0)
            .sort((a, b) => (b[field] || 0) - (a[field] || 0))
            .slice(0, limit)
    },
    checkCooldown(jid, command) {
        const user = this.getUser(jid) || this.setUser(jid)
        if (!user) return false
        const end = user.cooldowns[command] || 0
        const now = Date.now()
        return now < end ? Math.ceil((end - now) / 1000) : false
    },
    setCooldown(jid, command, seconds) {
        const user = this.getUser(jid) || this.setUser(jid)
        if (!user) return
        user.cooldowns[command] = Date.now() + seconds * 1000
        saveSoon()
    },

    getGroup(jid) { return jid ? (data.groups[jid] || null) : null },
    setGroup(jid, patch = {}) {
        if (!jid) return null
        const old = data.groups[jid] || {}
        data.groups[jid] = {
            ...old, ...patch, jid,
            name: patch.name || old.name || 'Unknown Group',
            game: patch.game ?? old.game ?? true,
            rpg: patch.rpg ?? old.rpg ?? true,
            warnings: patch.warnings ?? old.warnings ?? [],
            chat: old.chat ?? {}
        }
        saveSoon()
        return data.groups[jid]
    },
    getAllGroups() { return data.groups },

    setting(key, value = undefined) {
        if (value !== undefined) { data.settings[key] = value; saveSoon() }
        return data.settings[key]
    },
    getSettings() { return data.settings },
    incrementStat(key, inc = 1) {
        data.stats[key] = (data.stats[key] || 0) + inc
        saveSoon()
        return data.stats[key]
    },
    getStats(key) { return key ? (data.stats[key] || 0) : data.stats },
    resetAllEnergi(defaultEnergi = 20) {
        let count = 0
        for (const user of Object.values(data.users)) { if (!user.isPremium) user.energi = defaultEnergi; count++ }
        saveSoon()
        return count
    }
}

export function getDatabase() { return database }
export const initDatabase = async () => database

// ───────── level (Formula Abdul MD) ─────────
export const calculateLevel = (exp) => findLevel(Number(exp) || 0)
export const expForLevel = (level) => xpRange(Math.max(0, level)).min

export function getRole(level) {
    if (level >= 100) return '🐉 Mythic'
    if (level >= 80) return '⚔️ Legend'
    if (level >= 60) return '💜 Epic'
    if (level >= 40) return '💪 Grandmaster'
    if (level >= 20) return '🎖️ Master'
    if (level >= 10) return '⭐ Elite'
    return '🛡️ Warrior'
}

export async function checkAndNotifyLevelUp(sock, m, _db, user) {
    const flat = flatOf(user)
    const oldLevel = Number(flat.level) || 0
    let notified = false
    try { notified = await notifyLevelUp(sock, m, flat, m.chat) } catch { }
    const newLevel = Number(flat.level) || oldLevel
    return { leveledUp: newLevel > oldLevel, notified: !!notified, oldLevel, newLevel }
}

export async function addExpWithLevelCheck(sock, m, db, user, expAmount) {
    if (!user) return { leveledUp: false, notified: false, oldLevel: 1, newLevel: 1 }
    db.updateExp(m.sender, expAmount)
    const result = await checkAndNotifyLevelUp(sock, m, db, user)
    saveSoon()
    return result
}

// ───────── pengiriman Message (ala src/context.js) ─────────
async function sendPreview(sock, jid, text, _title, options = {}) {
    const { mentions, quoted, contextInfo, ...rest } = options || {}
    const body = String(text ?? '')
    const auto = [...body.matchAll(/@(\d{5,20})/g)].map(x => `${x[1]}@s.whatsapp.net`)
    const all = [...new Set([...(Array.isArray(mentions) ? mentions : []), ...auto])]
    const content = { text: body }
    if (all.length) content.mentions = all
    const ctx = { ...saluranCtx(), ...(contextInfo || {}) }
    if (Object.keys(ctx).length) content.contextInfo = ctx
    const sent = await sock.sendMessage(jid, content, { quoted: quoted || undefined, ...rest })
    return { key: sent?.key || { id: sent?.key?.id, remoteJid: jid, fromMe: true } }
}
export const sendGamePreview = (sock, jid, text, title, _body, options) => sendPreview(sock, jid, text, title, options)
export const sendWinnerPreview = (sock, jid, text, title, _body, options) => sendPreview(sock, jid, text, title, options)
export const sendRpgPreview = (sock, jid, text, title, _body, options) => sendPreview(sock, jid, text, title, options)
export const sendToolsPreview = (sock, jid, text, title, _body, options) => sendPreview(sock, jid, text, title, options)
export const getGameContextInfo = () => saluranCtx()
export const getWinnerContextInfo = () => saluranCtx()
export const getRpgContextInfo = () => saluranCtx()
export { saluranCtx }

// ───────── pembungkus plugin RPG gaya config + handler ─────────
// Meniru Gate adapter backup: mandatory list (use karein status list Abdul MD), check karein Group/privat,
// Fee Energy (= limit Abdul MD), phir running handler ke sath sender Phone Number.
export function rpgPlugin(pluginConfig, handler, opts = {}) {
    const cfg = { ...pluginConfig, cooldown: pluginConfig.cooldown ?? 0 }
    // data Group sirf taken agar handler memintanya
    const wantsGroup = /\b(groupMetadata|participants)\b/.test(Function.prototype.toString.call(handler))
    const run = async (m, ctx) => {
        const sock = ctx.sock
        const pm0 = await wrapMessage(sock, m)
        const sender = pm0.sender
        const mentioned = pm0.mentionedJid
        const quotedSender = pm0.quoted?.sender
        let groupMetadata
        if (wantsGroup && m.isGroup) {
            const meta = await getMeta(sock, ctx.jid || m.chat).catch(() => null)
            groupMetadata = meta
                ? { ...meta, participants: (meta.participants || []).map(x => ({ ...x, id: x.phoneNumber || x.id })) }
                : { id: ctx.jid || m.chat, participants: [] }
        }
        const pm = new Proxy(m, {
            get(t, p) {
                if (p === 'sender') return sender
                if (p === 'groupMetadata' && groupMetadata) return groupMetadata
                if (p === 'isAdmin') return !!ctx.isAdmin
                if (p === 'isBotAdmin') return !!ctx.isBotAdmin
                if (p === 'isOwner') return !!ctx.isOwner
                if (p === 'isPremium') return !!ctx.isPremium
                if (p === 'mentionedJid') return mentioned
                if (p === 'quoted' && t.quoted) {
                    return new Proxy(t.quoted, { get(q, k) { if (k === 'sender') return quotedSender; const v = Reflect.get(q, k); return typeof v === 'function' ? v.bind(q) : v } })
                }
                const v = Reflect.get(t, p)
                return typeof v === 'function' ? v.bind(t) : v
            }
        })

        const db = getDatabase()
        const flat = ensureUser({ sender, pushName: m.pushName })
        const user = userView(flat, cleanId(sender))
        const owner = !!ctx.isOwner
        const premium = !!ctx.isPremium || owner

        if (cfg.isEnabled === false) return ctx.reply('⚠️ Ye Feature ho raha disabled.')
        if (!cfg.noRegister && !owner && !flat.registered) {
            const p = ctx.prefix || '.'
            return promptRegister(sock, m, ctx, p)
        }
        const cost = Number(cfg.energi) || 0
        if (cost > 0 && !owner && !premium) {
            if ((Number(flat.limit) || 0) < cost) return ctx.reply(MSG.energiExceeded)
        }

        try {
            await handler(pm, { ...ctx, db, config, user, groupMetadata, participants: groupMetadata?.participants })
            if (cost > 0 && !owner && !premium) flat.limit = Math.max(0, (Number(flat.limit) || 0) - cost)
            db.incrementStat('rpgCommands')
        } catch (e) {
            // konvensi plugin purana: throw 'Text' = send karein Text wo, throw false = chup
            if (typeof e === 'string') return ctx.reply(e)
            if (e === false || e == null) return
            console.error(`[RPG] error par command "${ctx.command}":`, e)
            return ctx.reply('⚠️ Error aa gaya jab running ye Command, thori der baad dobara try karein.')
        } finally {
            saveSoon()
        }
    }
    const plugin = wrapPlugin(cfg, run)
    plugin.tags = [opts.tag || 'rpg'] // Category menu (default rpg)
    return plugin
}


// ═══════════════════════════════════════════════════════════
// GAME RPG EXTRA (storage, Economy, Adventure, tempur, Character, Story,
// bertahan, uno, gaple, genshin, Reward, patroli, wagera)
// Tamam data save hota hai database mein: global.kdb.rpgData.bridge.game -> database/rpg.json
// (shamil hon Saved ke zariye saveDB saath data RPG doosra, maujood nahi hai file json Separate).
// ═══════════════════════════════════════════════════════════

const GAME_DEFAULT = () => ({ rpg: {}, guild: {}, uno: {}, gaple: {}, koboy: {}, catur: {}, arcade: {}, crypto: {}, clangame: {}, judibola: {}, bankCentral: 0, market: [], partyList: {}, mailbox: {} })
let gameFallback = null

function game() {
    let g
    try { g = ext().game } catch { g = (gameFallback ||= {}) } // database abhi ready nahi hai
    const def = GAME_DEFAULT()
    for (const k of Object.keys(def)) if (g[k] === undefined || typeof g[k] !== typeof def[k]) g[k] = def[k]
    return g
}

// Object jo hamesha menunjuk ke data database Latest (Fixed Safe agarche database loaded repeat / direstore).
function live(getter) {
    return new Proxy({}, {
        get: (_, p) => { const o = getter(); const v = Reflect.get(o, p); return typeof v === 'function' ? v.bind(o) : v },
        set: (_, p, v) => Reflect.set(getter(), p, v),
        has: (_, p) => p in getter(),
        deleteProperty: (_, p) => Reflect.deleteProperty(getter(), p),
        ownKeys: () => Reflect.ownKeys(getter()),
        getOwnPropertyDescriptor: (_, p) => {
            const d = Reflect.getOwnPropertyDescriptor(getter(), p)
            return d ? { ...d, configurable: true } : undefined
        },
        defineProperty: (_, p, d) => Reflect.defineProperty(getter(), p, d)
    })
}

// state global jo used plugin (global.bankCentral, global.market, ...) -> Saved database mein
for (const key of ['bankCentral', 'market', 'partyList', 'mailbox']) {
    Object.defineProperty(global, key, {
        get: () => game()[key],
        set: (v) => { game()[key] = v; saveSoon() },
        configurable: true,
        enumerable: true
    })
}

// ───────── data RPG ─────────
// Object ye used saath ki taraf se tamam plugin (referensinya nahi kabhi change kiya ja sakta hai).
// ───────── data RPG tersambung Account mein user Abdul MD ─────────
// Data RPG gaya Abdul MD (rpgDb[jid]) pehle Separate se Account Abdul MD. Abhi field intinya
// dihubungkan seedha Account mein user (database.rpgData.users), toh tamam command (.work, .bank,
// .rpg-*, .clan*, wagera.) read karta hai & change Number wohi:
//   coin -> money | bank -> bank | exp -> exp | level -> level | hp -> health | maxHp -> maxhealth
// Field doosra (inv, weapon, armor, skill, cooldown, wagera.) Fixed mein rpgDb[jid].
const RPG_LINK = { coin: 'money', bank: 'bank', exp: 'exp', level: 'level', hp: 'health', maxHp: 'maxhealth' }
const RPG_LINK_DEFAULT = { coin: 0, bank: 0, exp: 0, level: 1, hp: 100, maxHp: 100 }
const rpgViews = new WeakMap()
const rpgViewRaw = new WeakMap()
const pnKey = (id) => keyFor(cleanId(id))
const numOr0 = (v) => (Number.isFinite(Number(v)) ? Number(v) : 0)

function flatPeek(id) {
    try { return rpgStore().users[pnKey(id)] } catch { return undefined }
}

// lein / Account banayein user Abdul MD; bohot Road moving score purana rpgDb Account mein user
function flatEnsure(id, rec) {
    const users = rpgStore().users
    const key = pnKey(id)
    let flat = users[key]
    let created = false
    if (!flat) {
        flat = users[key] = makeDefaultUser(rec?.name || cleanId(id))
        created = true
    }
    if (rec && !rec._linked) {
        // Reserve score purana taake sakta dipulihkan manual agar zaroorat
        rec._pre = { coin: rec.coin, bank: rec.bank, exp: rec.exp, level: rec.level, hp: rec.hp, maxHp: rec.maxHp }
        // Coins start 100 se System purana nahi digandakan ke liye user jo ke paas pehle se hai Account
        flat.money = numOr0(flat.money) + (created ? numOr0(rec.coin) : Math.max(0, numOr0(rec.coin) - 100))
        flat.bank = numOr0(flat.bank) + numOr0(rec.bank)
        flat.exp = numOr0(flat.exp) + numOr0(rec.exp)
        if (created && Number(rec.level) > 1) flat.level = Number(rec.level)
        for (const k of Object.keys(RPG_LINK)) delete rec[k]
        rec._linked = true
        saveSoon()
    }
    return flat
}

function rpgLinked(id, rec) {
    if (!rec || typeof rec !== 'object' || Array.isArray(rec) || isBadJid(id)) return rec
    if (rpgViews.has(rec)) return rpgViews.get(rec)
    const view = new Proxy(rec, {
        get(t, p) {
            if (typeof p === 'symbol') return Reflect.get(t, p)
            const k = RPG_LINK[p]
            if (!k) return t[p]
            let flat = flatPeek(id)
            if (!flat) return t[p] ?? RPG_LINK_DEFAULT[p] // ke paas abhi nahi hai Account: score purana (nahi create kar raha hai Account waqt sirf read karta hai)
            if (!t._linked) flatEnsure(id, t)
            const v = flat[k]
            return v === undefined || v === null ? RPG_LINK_DEFAULT[p] : v
        },
        set(t, p, v) {
            const k = RPG_LINK[p]
            if (!k) { t[p] = v; saveSoon(); return true }
            flatEnsure(id, t)[k] = v
            saveSoon()
            return true
        },
        has(t, p) { return p in RPG_LINK || p in t },
        ownKeys(t) { return [...new Set([...Reflect.ownKeys(t), ...Object.keys(RPG_LINK)])] },
        getOwnPropertyDescriptor(t, p) {
            if (p in RPG_LINK) return { value: this.get(t, p), writable: true, enumerable: true, configurable: true }
            return Reflect.getOwnPropertyDescriptor(t, p)
        },
        deleteProperty(t, p) { delete t[p]; saveSoon(); return true }
    })
    rpgViews.set(rec, view)
    rpgViewRaw.set(view, rec)
    return view
}

const rpgRoot = () => game().rpg
// rpgDb[jid] hamesha returning Display jo tersambung Account mein user (dekhein RPG_LINK)
export const rpgDb = new Proxy({}, {
    get: (_, p) => {
        const o = rpgRoot()
        const v = Reflect.get(o, p)
        if (typeof p === 'string' && v && typeof v === 'object' && !Array.isArray(v)) return rpgLinked(p, v)
        return typeof v === 'function' ? v.bind(o) : v
    },
    set: (_, p, v) => Reflect.set(rpgRoot(), p, (v && rpgViewRaw.get(v)) || v),
    has: (_, p) => p in rpgRoot(),
    deleteProperty: (_, p) => Reflect.deleteProperty(rpgRoot(), p),
    ownKeys: () => Reflect.ownKeys(rpgRoot()),
    getOwnPropertyDescriptor: (_, p) => {
        const d = Reflect.getOwnPropertyDescriptor(rpgRoot(), p)
        return d ? { ...d, configurable: true } : undefined
    },
    defineProperty: (_, p, d) => Reflect.defineProperty(rpgRoot(), p, d)
})
export const saveRpg = () => saveSoon()

export const rpgGuildDb = live(() => game().guild)
export const saveGuild = () => saveSoon()

export function initRpgUser(id, name = 'Petualang') {
    const db = game().rpg
    if (!db[id]) {
        db[id] = {
            name,
            coin: 100,
            exp: 0,
            maxExp: 100,
            level: 1,
            inv: [],
            weapon: '',
            armor: '',
            bank: 0,
            dailyCooldown: 0,
            workCooldown: 0,
            huntCooldown: 0,
            quest: { dailyDone: false }
        }
        saveSoon()
    }
    const u = db[id]
    if (!Array.isArray(u.inv)) u.inv = []
    if (!u._linked) {
        if (!Number.isFinite(Number(u.coin))) u.coin = 0
        if (!Number.isFinite(Number(u.maxExp))) u.maxExp = 100
    }
    u.quest ||= { dailyDone: false }
    if (name && name !== 'No Name' && (!u.name || u.name === 'Petualang')) u.name = name
    if (isBadJid(id)) return u
    flatEnsure(id, u) // sambungkan Account mein user Abdul MD (Account banayein agar abhi maujood nahi hai)
    return rpgLinked(id, u)
}

export const bankCfg = {
    minAmount: 10,                   // Min Transaction
    dailyTransferCap: 100000,        // Limit transfer Daily (calculated se AMOUNT pehle fee)
    interestRate: 0.02,              // Flower tabungan / Day (klaim manual)
    loanInterest: 0.20,              // Flower Loan flat waqt lein
    heistSuccess: 0.5,               // chance heist 50%
    heistCut: 0.20,                  // lein 20% Balance Victim agar Success
    heistCooldownMs: 60 * 60 * 1000, // cooldown heist 1 jam
    insurancePremium: 250,           // Fee Buy karein polis
    insuranceCoverage: 0.5,          // kam karein 50% loss waqt kena heist
    feeRate: 0.01                    // 1% fee ke liye withdraw karein/transfer (enter karein bankCentral)
}

export function ensureBankFields(u) {
    u.bank ??= 0
    u.loan ??= 0
    u.lastInterest ??= 0
    u.lastHeist ??= 0
    u.transferDay ??= 0
    u.transferUsed ??= 0
    u.insurance ??= false
    u.bankLog ??= []
    u.deposit ??= { amount: 0, until: 0 }
    u.escrow ??= null
}

export function todayKey() {
    const d = new Date()
    return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate()
}

export function pushLog(u, msg) {
    ensureBankFields(u)
    u.bankLog.unshift(`[${new Date().toLocaleString('id-ID')}] ${msg}`)
    if (u.bankLog.length > 20) u.bankLog.length = 20
}

export function isGuildLeaderOrOfficer(userId) {
    const u = game().rpg[userId]
    if (!u) return false
    if (u.isGuildLeader || u.isGuildOfficer) return true
    const gid = u.guild
    if (!gid) return false
    const g = game().guild[gid]
    if (!g) return false
    if (g.leader && g.leader === userId) return true
    if (Array.isArray(g.officers) && g.officers.includes(userId)) return true
    return false
}

// ───────── uno & gaple ─────────
const unoLive = live(() => game().uno)
const gapleLive = live(() => game().gaple)
const gameSlot = (key, view) => (data) => {
    const cur = game()[key]
    // data jo returned plugin aam taur par object wohi ke sath Result read*, mat dikosongkan pehle
    if (data && data !== cur && data !== view) {
        for (const k of Object.keys(cur)) delete cur[k]
        Object.assign(cur, data)
    }
    saveSoon()
}
// data game folder naya (dam, othello, ludo, mafia, bajaklaut, wagera) -> game().arcade[Name game]
export const arcadeDb = live(() => game().arcade)
export const readUnoGameData = () => unoLive
export const writeUnoGameData = gameSlot('uno', unoLive)
export const readGapleGameData = () => gapleLive
export const writeGapleGameData = gameSlot('gaple', gapleLive)

// ───────── helper General ─────────
export const fmt = (n) => Number(n || 0).toLocaleString('id-ID')

export function hms(ms) {
    const s = Math.max(0, Math.ceil(Number(ms) / 1000) || 0)
    const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), d = s % 60
    return [h && `${h} jam`, m && `${m} minute`, `${d} second`].filter(Boolean).join(' ')
}
export const msToTime = hms

export const pickRandom = (list) => list[Math.floor(list.length * Math.random())]
export const randomNumber = (min, max = null) => {
    if (max === null) { max = min; min = 0 }
    return Math.floor(Math.random() * (max - min + 1)) + min
}
export function shuffle(arr) {
    for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1))
        ;[arr[i], arr[j]] = [arr[j], arr[i]]
    }
    return arr
}
export const delay = (ms) => new Promise(r => setTimeout(r, ms))

// genshin-db loaded waqt needed sirf, taake bot Fixed Road agarche paketnya abhi nahi installed
let genshinMod = null
export async function loadGenshin() {
    if (genshinMod) return genshinMod
    const mod = await import('genshin-db')
    genshinMod = mod.default && typeof mod.default.characters === 'function' ? mod.default : mod
    return genshinMod
}

// Tamam data Player Saved database mein: game().koboy -> database/rpg.json (ke zariye saveDB).
export const koboyDb = live(() => game().koboy)

const KOBOY_SHOP = { 'pistol kayu': 0, 'pistol besi': 500, shotgun: 1500, armor: 1000, peluru: 100, 'tas besar': 800, medkit: 300, kuda: 1000 }
const KOBOY_CORE = ['pistol kayu', 'pistol Iron', 'shotgun', 'peluru', 'armor']
const KOBOY_EXTRA = ['tas besar', 'medkit', 'kuda']
const KOBOY_MISI = [
    { jenis: 'Work', teks: 'Work 1 baar', target: 1 },
    { jenis: 'shoot', teks: 'Win duel 1 baar', target: 1 },
    { jenis: 'Buy karein', teks: 'Buy karein item Shop mein', target: 1 },
    { jenis: 'send karein', teks: 'Send karein item ke Player doosra', target: 1 }
]
const koboyDay = (t = Date.now()) => new Date(t + 7 * 36e5).toISOString().slice(0, 10)
const koboyRoll = (n) => Math.floor(Math.random() * n)

// Stock Shop Daily: item inti hamesha maujood hai + 1 item Extra jo change ho gaya har roz
function koboyStok() {
    const d = Number(koboyDay().replace(/-/g, ''))
    return [...KOBOY_CORE, KOBOY_EXTRA[d % KOBOY_EXTRA.length]]
}

function koboyUser(id, name) {
    const db = game().koboy
    const isNew = !db[id]
    if (isNew) db[id] = { nama: name, role: 'Koboy', uang: 500, bank: 0, exp: 0, level: 1, senjata: 'Pistol Wood', wanted: false }
    const u = db[id]
    if (name && name !== 'No Name') u.nama = name
    u.nama ||= 'Koboy'
    u.role ||= 'Koboy'
    for (const k of ['uang', 'bank', 'exp', 'kills']) if (!Number.isFinite(Number(u[k]))) u[k] = 0
    if (!Number.isFinite(Number(u.level)) || u.level < 1) u.level = 1
    if (!Array.isArray(u.inventori)) u.inventori = []
    if (!Number.isFinite(Number(u.kapasitas))) u.kapasitas = 10
    u.senjata ||= 'Pistol Wood'
    u.wanted = !!u.wanted
    u.daily ??= null
    if (!u.investasi || typeof u.investasi !== 'object') u.investasi = { jumlah: 0, waktu: null }
    if (!u.statistik || typeof u.statistik !== 'object') u.statistik = { kerja: 0, duelMenang: 0, misiSelesai: 0 }
    if (!u.misi || typeof u.misi !== 'object') u.misi = { terakhir: null, status: 'abhi nahi', jenis: null, progress: 0, target: 1 }
    return { u, isNew }
}

function koboyLevelUp(u) {
    const notes = []
    let need = u.level * 100
    while (u.exp >= need) {
        u.exp -= need
        u.level += 1
        let t = `🎉 *Level Up!* Abhi level ${u.level}`
        if (u.level === 15) { u.uang += 1000; t += '\n🎁 Bonus: 💰 1000!' }
        if (u.level === 10 && u.role === 'Koboy') { u.role = 'Bandit'; t += '\n🎯 Role changed toh *Bandit*!' }
        if (u.level === 20 && u.role === 'Bandit') { u.role = 'Sheriff'; t += '\n👑 Aap abhi toh *Sheriff*!' }
        notes.push(t)
        need = u.level * 100
    }
    return notes
}

const koboyMisiTick = (u, jenis) => { if (u.misi?.jenis === jenis && u.misi.status === 'proses') u.misi.progress += 1 }

function koboyHelp(P, sub, role) {
        if (sub === 'help-role') {
        const umum = [
            `📜 ${P}koboy-status`, `💼 ${P}koboy-kerja`, `💼 ${P}koboy-kerja_berani`, `🎯 ${P}koboy-misi`, `🎁 ${P}koboy-daily`,
            `🛒 ${P}koboy-Buy karein [item]`, `💸 ${P}koboy-Sell karein [item]`, `📦 ${P}koboy-send karein [item] @user`, `🏦 ${P}koboy-deposit karein [Amount]`,
            `🏦 ${P}koboy-withdraw karein [Amount]`, `🏙️ ${P}koboy-kota`, `🛠️ ${P}koboy-equip [item]`, `📘 ${P}koboy-level`, `📈 ${P}koboy-rank`,
            `🏆 ${P}koboy-top`, `🎲 ${P}koboy-Guess karein [1-5]`, `🍺 ${P}koboy-minum`, `📈 ${P}koboy-invest [Amount]`, `📈 ${P}koboy-cair`,
            `🛒 ${P}koboy-cekstok`, `🔎 ${P}koboy-skill`, `🔫 ${P}koboy-shoot @user`
        ]
        let khusus = []
        if (role === 'bandit') khusus = [`💣 ${P}koboy-rob @user — Rob Player`, `🚨 ${P}koboy-wanted — Toh buronan`]
        else if (role === 'sheriff') khusus = [`🪤 ${P}koboy-catch @user — Catch bandit`, `⚖️ ${P}koboy-Law @user — Law bandit`, `🔓 ${P}koboy-lepas @user — Bebaskan Player se wanted`]
        return `🎭 *Menu Per Role: ${role.toUpperCase()}*\n\n📌 *General:*\n${umum.map(i => '• ' + i).join('\n')}` +
            (khusus.length ? `\n\n🧬 *Sirf ${role}:*\n${khusus.map(i => '• ' + i).join('\n')}` : '')
    }
    if (sub === 'help-ekonomi') return `💰 *Help Economy & Inventori:*\n\n🛒 *Shop & Inventori:*\n• ${P}koboy-Buy karein [item] — Buy karein item\n• ${P}koboy-Sell karein [item] — Sell karein item\n• ${P}koboy-equip [item] — Install karein Weapon\n• ${P}koboy-send karein [item] @user — Send karein item ke Player doosra\n• ${P}koboy-cekstok — Check karein Stock Shop\n\n🏦 *Bank & Money:*\n• ${P}koboy-deposit karein [Amount] — Save karein Money Bank mein\n• ${P}koboy-withdraw karein [Amount] — Lein Money se bank\n• ${P}koboy-invest [Amount] — Investasi Daily\n• ${P}koboy-liquid — Lein Result investasi\n\n💼 *Job & Mission:*\n• ${P}koboy-Work — Work Daily\n• ${P}koboy-kerja_berani — Reward bada, risk ooncha\n• ${P}koboy-Mission — Daily Quest (Reward)\n• ${P}koboy-daily — Daily Bonus`
    if (sub === 'help-perang') return `🔫 *Help War, Duel & Crime:*\n\n🎯 *Duel & PVP:*\n• ${P}koboy-shoot @user — Duel pistol\n\n☠️ *Bandit (sirf role Bandit):*\n• ${P}koboy-wanted — Toh buronan\n• ${P}koboy-rob @user — Rob Player\n\n👮 *Sheriff (sirf role Sheriff):*\n• ${P}koboy-catch @user — Catch bandit\n• ${P}koboy-Law @user — Law bandit\n• ${P}koboy-lepas @user — Bebaskan se wanted`
    if (sub === 'help-tempat') return `🏙️ *Help Location & City:*\n\n• ${P}koboy-City — Dekhein Location Available\n• ${P}koboy-City bank — Info deposit karein & withdraw karein Money\n• ${P}koboy-City Shop — Belanja item Weapon\n• ${P}koboy-City saloon — Drink & sakta EXP\n• ${P}koboy-City Prison — List dekhein bandit wanted\n• ${P}koboy-City sheriff — Info Feature Sheriff\n\n🎲 *Mini Game:*\n• ${P}koboy-Guess karein [1-5] — Guess karein Number, sakta Reward\n• ${P}koboy-drink — Drink mein saloon (EXP +)`
    if (sub === 'help-ranking') return `🏆 *Help Ranking & Stats:*\n\n• ${P}koboy-top — Top 5 Player terkaya\n• ${P}koboy-rank — Ranking EXP & Kill\n• ${P}koboy-leveltop — Ranking Level Highest`
    return `🤠 *Koboy Game Help Menu*

📦 Help
• ${P}koboy-helprole — Menu ke mutabiq role aap\n\n📜 *Basic Pemula:*\n• ${P}koboy-list — List ke taur par koboy\n• ${P}koboy-status — Dekhein status Player\n• ${P}koboy-level — Check karein EXP & Level\n• ${P}koboy-skill — Dekhein skill ki bunyad par role\n• ${P}koboy-Role — Dekhein role aap\n• ${P}koboy-City — Enter karein ke Location City\n• ${P}koboy-cekstok — Check karein Stock Shop aaj\n\n📈 *Ranking & Stats:*\n• ${P}koboy-top — Top 5 Player terkaya\n• ${P}koboy-rank — Top EXP & Kill\n• ${P}koboy-leveltop — Top Level Player\n\n💼 *Job & Mission:*\n• ${P}koboy-Work — Work normal (💰 +EXP)\n• ${P}koboy-kerja_berani — Risk ooncha, Reward bada\n• ${P}koboy-Mission — Lein/check karein Daily Quest\n• ${P}koboy-daily — Klaim Daily Bonus\n\n🛍️ *Shop & Item:*\n• ${P}koboy-Buy karein [item] — Buy karein item Shop mein\n• ${P}koboy-Sell karein [item] — Sell karein item se inventori\n• ${P}koboy-equip [item] — Install karein Weapon\n• ${P}koboy-send karein [item] @user — Send karein item ke Player doosra\n\n🔫 *Battle & Crime:*\n• ${P}koboy-shoot @user — Duel ke sath Player doosra\n• ${P}koboy-wanted — Toh buronan (sirf Bandit)\n• ${P}koboy-rob @user — Rob Player (sirf Bandit)\n\n👮 *Command Sirf Sheriff:*\n• ${P}koboy-catch @user — Catch bandit wanted\n• ${P}koboy-Law @user — Law bandit (Money & EXP kam ho gaya)\n• ${P}koboy-lepas @user — Bebaskan Player se wanted\n\n🏦 *Bank & Investasi:*\n• ${P}koboy-deposit karein [Amount] — Deposit karein Money Bank mein\n• ${P}koboy-withdraw karein [Amount] — Withdraw karein Money se bank\n• ${P}koboy-invest [Amount] — Investasi 24 jam\n• ${P}koboy-liquid — Lein Result investasi\n\n🍻 *Jagah & Mini Game:*\n• ${P}koboy-drink — Drink mein saloon (EXP +)\n• ${P}koboy-Guess karein [1-5] — Guess karein Number & Win Reward\n• ${P}koboy-City [Location] — bank, Shop, sheriff, saloon, Prison\n\n📝 *Tips:*\n• EXP mila se Work, shoot, drink, aur Mission\n• Up level = bonus Money aur Change role\n• Use karein ${P}koboy-helprole ke liye dekhein skill sirf Role\n\nExample:\n${P}koboy-kerja\n${P}koboy-Buy karein peluru\n${P}koboy-shoot @user\n${P}koboy-City Shop`
}

export async function koboyRun(A, forcedSub) {
    const { m, reply, sender, prefix } = A
    const args = forcedSub ? [forcedSub, ...A.args] : A.args
    const P = prefix || '.'
        const db = game().koboy
    const { u, isNew } = koboyUser(sender, A.pushname)
    const say = (t) => reply(t)
    const num = (v) => { const n = parseInt(String(v ?? '').replace(/[^\d]/g, ''), 10); return Number.isFinite(n) && n > 0 ? n : 0 }

    let sub = String(args[0] || 'status').toLowerCase()
    const alias = { helprole: 'help-role', 'help-role': 'help-role', helpekonomi: 'help-ekonomi', helpperang: 'help-perang', helptempat: 'help-tempat', helpranking: 'help-ranking', toplevel: 'leveltop', kerjaberani: 'kerja_berani', 'kerja-berani': 'kerja_berani' }
    sub = alias[sub] || sub
    const rest = args.slice(1)
    // Name item = tamam Word ke baad sub-command, baghair tag @ (mis. "send karein pistol Iron @628xx")
    const itemText = rest.filter(w => !w.startsWith('@')).join(' ').toLowerCase().trim()
    const target = m.mentionedJid?.[0] || m.quoted?.sender || null
    const role = () => String(u.role).toLowerCase()
    const needTarget = (aksi) => {
        if (!target) { say(`🚨 Tag Player jo chahte hain ${aksi}!`); return null }
        if (target === sender) { say('❌ Nahi kar sakte menarget diri khud.'); return null }
        const t = db[target]
        if (!t) { say('❌ Target abhi registered nahi hai ke taur par koboy.'); return null }
        koboyUser(target)
        return t
    }

    const exec = async () => {
        switch (sub) {
            case 'daftar':
                return say(isNew ? `🤠 Khush Aamdeed, *${u.nama}*! Aap Registered ke taur par koboy ke sath 💰 ${u.uang}.\nType karein *${P}koboy-help* dekhne ke liye tamam Command.` : '🤠 Aap pehle hi Registered ke taur par koboy!')

            case 'status': {
                const need = u.level * 100
                return say(`🤠 *STATUS KOBOY*\nName: ${u.nama}\nPeran: ${u.role}\nLevel: ${u.level} (EXP: ${u.exp}/${need})\nMoney: 💰 ${u.uang}\nBank: 🏦 ${u.bank}\nSenjata: ${u.senjata}\nWanted: ${u.wanted ? '🚨 IYA' : '❌ NAHI'}\nKills: ${u.kills}\nInventori (${u.inventori.length}/${u.kapasitas}): ${u.inventori.join(', ') || 'Empty'}`)
            }

            case 'kerja': {
                const hasil = koboyRoll(100) + 50
                u.uang += hasil; u.exp += 5; u.statistik.kerja += 1
                koboyMisiTick(u, 'Work')
                return say(`💼 Aap working aur hasil kar raha hai 💰 ${hasil}`)
            }

            case 'tembak': {
                const t = needTarget('shot'); if (!t) return
                if (!u.inventori.includes('peluru')) return say('🔫 Aap kehabisan peluru!')
                const senjata = String(u.senjata).toLowerCase()
                let damage = 10
                if (senjata.includes('besi')) damage = 25
                else if (senjata.includes('shotgun')) damage = 40
                u.inventori.splice(u.inventori.indexOf('peluru'), 1)
                const finalDamage = t.inventori.includes('armor') ? Math.floor(damage / 2) : damage
                let chance = 0.5
                if (role() === 'koboy') chance += 0.1
                if (role() === 'bandit' && String(t.role).toLowerCase() === 'sheriff') chance -= 0.2
                if (senjata.includes('besi')) chance += 0.1
                if (senjata.includes('shotgun')) chance += 0.15
                if (Math.random() < chance) {
                    let curian = Math.min(100, t.uang)
                    if (role() === 'bandit') curian = Math.min(t.uang, Math.floor(curian * 1.15))
                    u.exp += finalDamage; u.uang += curian; t.uang -= curian
                    u.kills += 1; u.statistik.duelMenang += 1
                    koboyMisiTick(u, 'shoot')
                    return say(`🔫 Aap Win kar gaye duel melawan ${t.nama}!\n- Damage: ${finalDamage}\n- Lein 💰 ${curian}\n- EXP +${finalDamage}`)
                }
                u.uang = Math.max(0, u.uang - 100)
                return say(`💥 Aap Lose kar gaye duel se ${t.nama}! Kehilangan 💰 100 aur 1 peluru.`)
            }

            case 'beli': {
                const stok = koboyStok()
                if (!itemText || KOBOY_SHOP[itemText] === undefined || !stok.includes(itemText)) return say(`❌ Item available nahi hai Shop mein.\nAvailable: ${stok.join(', ')}`)
                const harga = KOBOY_SHOP[itemText]
                if (u.uang < harga) return say('💸 Money Aap nahi sirf!')
                if (itemText !== 'tas besar' && u.inventori.length >= u.kapasitas) return say('🎒 Bag aap full! Upgrade karein capacity ya Sell karein item.')
                u.uang -= harga
                koboyMisiTick(u, 'Buy karein')
                if (itemText === 'tas besar') {
                    u.kapasitas += 5
                    return say(`🎒 Aap buying *Bag bada*! Capacity inventori badh gaya toh ${u.kapasitas} slot.`)
                }
                u.inventori.push(itemText)
                return say(`🛒 Aap buying *${itemText}* seharga 💰 ${harga}`)
            }

            case 'jual': {
                if (!itemText) return say(`💵 Format: ${P}koboy-Sell karein [item]`)
                const idx = u.inventori.indexOf(itemText)
                if (idx < 0) return say('❌ Aap nahi ke paas hai item wo.')
                const harga = Math.floor((KOBOY_SHOP[itemText] || 0) / 2)
                u.inventori.splice(idx, 1)
                u.uang += harga
                if (String(u.senjata).toLowerCase() === itemText && !u.inventori.includes(itemText)) u.senjata = 'Pistol Wood'
                return say(`💵 Aap selling *${itemText}* seharga 💰 ${harga}`)
            }

            case 'skill': {
                let s = '⚡ *Skill Role:*\n'
                if (role() === 'koboy') s += '- +10% chance Win duel\n- Sakta Work search karein Money\n'
                else if (role() === 'bandit') s += '- Sakta robbing\n- +15% advantage shoot\n'
                else if (role() === 'sheriff') s += '- Sakta catch bandit\n- Sakta bonus Money se tangkapan\n'
                else s += 'Abhi maujood nahi hai skill.'
                return say(s)
            }

            case 'wanted':
                if (role() !== 'bandit') return say('❌ Sirf Bandit ho sakta hai Wanted.')
                u.wanted = true
                return say('🚨 Aap abhi WANTED! Dhyaan se agar bertemu Sheriff!')

            case 'top':
            case 'topkoboy': {
                const list = Object.values(db).sort((a, b) => b.uang - a.uang).slice(0, 5)
                    .map((d, i) => `*${i + 1}. ${d.nama}* - 💰${d.uang}`).join('\n') || 'Abhi maujood nahi hai data'
                return say(`🏆 Top 5 Koboy Rich:\n\n${list}`)
            }

            case 'level': {
                const need = u.level * 100
                return say(`📘 *Level Aap: ${u.level}*\nEXP: ${u.exp}/${need} (${Math.floor((u.exp / need) * 100)}%)\nKetik ${P}koboy-kerja, ${P}koboy-shoot, ya ${P}koboy-Mission add karne ke liye EXP!`)
            }

            case 'leveltop': {
                const list = Object.values(db).sort((a, b) => b.level - a.level || b.exp - a.exp).slice(0, 5)
                    .map((d, i) => `*${i + 1}. ${d.nama}* - Level ${d.level} (EXP: ${d.exp})`).join('\n') || 'Abhi maujood nahi hai data.'
                return say(`🏆 *Top Level Koboy*\n\n${list}`)
            }

            case 'peran':
                return say('👤 Role aap is waqt: ' + u.role)

            case 'tangkap': {
                if (role() !== 'sheriff') return say('❌ Sirf Sheriff jo sakta catching!')
                const t = needTarget('caught'); if (!t) return
                if (!t.wanted) return say('✅ Target nahi bandit jo searched.')
                u.uang += 300; t.wanted = false
                return say(`🪤 Aap catching ${t.nama}! Sakta 💰 300`)
            }

            case 'lepas': {
                if (role() !== 'sheriff') return say('❌ Sirf Sheriff jo sakta melepas tahanan!')
                const t = needTarget('dilepas'); if (!t) return
                t.wanted = false
                return say(`🔓 Aap melepaskan ${t.nama} se status wanted.`)
            }

            case 'hukum': {
                if (role() !== 'sheriff') return say('❌ Sirf Sheriff jo sakta menghukum!')
                const t = needTarget('dihukum'); if (!t) return
                if (!t.wanted) return say('✅ Target nahi bandit jo searched.')
                t.uang = Math.max(0, t.uang - 200)
                t.exp = Math.max(0, t.exp - 20)
                t.wanted = false
                return say(`⚖️ ${t.nama} dihukum! Kehilangan 💰200 aur EXP 20`)
            }

            case 'misi': {
                const today = koboyDay()
                if (!u.misi || u.misi.terakhir !== today) {
                    const ms = KOBOY_MISI[koboyRoll(KOBOY_MISI.length)]
                    u.misi = { terakhir: today, status: 'Process', jenis: ms.jenis, teks: ms.teks, progress: 0, target: ms.target }
                    return say(`🎯 Daily Quest aap:\n${ms.teks}\n\nUse karein wapas *${P}koboy-Mission* ke liye check karein progres.`)
                }
                if (u.misi.status === 'selesai') return say('✅ Aap pehle hi complete kar raha hai Mission aaj.')
                if (u.misi.progress >= u.misi.target) {
                    u.uang += 200; u.exp += 25; u.misi.status = 'complete'; u.statistik.misiSelesai += 1
                    return say('📜 Mission complete!\n+💰 200\n+📘 EXP 25')
                }
                return say(`📊 Progres Mission:\n${u.misi.teks}\n${u.misi.progress}/${u.misi.target}`)
            }

            case 'kirim': {
                const item = rest.filter(w => !w.startsWith('@')).join(' ').toLowerCase().trim()
                if (!item || !target) return say(`🔁 Format: ${P}koboy-send karein [item] @user`)
                const t = needTarget('dikirimi item'); if (!t) return
                const idx = u.inventori.indexOf(item)
                if (idx < 0) return say('❌ Aap nahi ke paas hai item wo!')
                if (t.inventori.length >= t.kapasitas) return say(`🎒 Bag ${t.nama} full, item nahi kar sakte sent.`)
                u.inventori.splice(idx, 1)
                t.inventori.push(item)
                if (String(u.senjata).toLowerCase() === item && !u.inventori.includes(item)) u.senjata = 'Pistol Wood'
                koboyMisiTick(u, 'send karein')
                return say(`📦 Item *${item}* Success! Send ho gaya ke ${t.nama}`)
            }

            case 'rank': {
                const list = Object.values(db).sort((a, b) => b.exp - a.exp).slice(0, 5)
                    .map((d, i) => `*${i + 1}. ${d.nama}* - EXP: ${d.exp}, Kill: ${d.kills || 0}`).join('\n') || 'Data empty.'
                return say(`🎖️ *Top EXP & Kill*\n\n${list}`)
            }

            case 'kota': {
                const tempat = String(args[1] || '').toLowerCase()
                if (!tempat) return say(`🏙️ Khush Aamdeed City Koboy!\nType karein: ${P}koboy-City [jagah]\n\nJagah jo available hai:\n🏦 bank - Save karein/lein Money\n🍺 saloon - Drink & sakta EXP\n🛒 Shop - Belanja Weapon & item\n🧾 Prison - List dekhein bandit\n👮 sheriff - Info Office sheriff`)
                if (tempat === 'bank') return say(`🏦 *BANK KOBOY*\nUse karein: ${P}koboy-deposit karein [Amount] ya ${P}koboy-withdraw karein [Amount]\nBalance bank aap: 💰 ${u.bank}`)
                if (tempat === 'saloon') return say(`🍺 *SALOON KOBOY*\nDrink 💰 50 aur sakta EXP.\nUse karein: ${P}koboy-minum`)
                if (tempat === 'toko') return say(`🛒 *SHOP DINAMIS*\nUse karein: ${P}koboy-Buy karein [item]\n\nStock aaj:\n` + koboyStok().map(i => `- ${i} (💰 ${KOBOY_SHOP[i]})`).join('\n'))
                if (tempat === 'penjara') {
                    const list = Object.values(db).filter(d => d.wanted).map(d => `👤 ${d.nama} - 💰 ${d.uang}`).join('\n') || 'Maujood nahi hai bandit wanted.'
                    return say(`🧾 *LIST BURONAN*\n\n${list}`)
                }
                if (tempat === 'sheriff') return say(`👮 *OFFICE SHERIFF*\nSheriff sakta use karta hai ${P}koboy-tangkap, ${P}koboy-Law, ya ${P}koboy-lepas ke liye menangani bandit!`)
                return say(`❌ Jagah nahi mila. Use karein: ${P}koboy-kota`)
            }

            case 'setor': {
                const jml = num(args[1])
                if (!jml) return say(`💰 Meherbani kar ke amount likhein Money jo chahte hain deposited!\nExample: ${P}koboy-deposit karein 100`)
                if (jml > u.uang) return say('💸 Money Aap nahi sirf!')
                u.uang -= jml; u.bank += jml
                return say(`🏦 Aap depositing 💰 ${jml} Bank mein.`)
            }

            case 'tarik': {
                const jml = num(args[1])
                if (!jml) return say(`💰 Meherbani kar ke amount likhein Money jo chahte hain withdrawn!\nExample: ${P}koboy-withdraw karein 100`)
                if (jml > u.bank) return say('🏦 Money Bank mein kaafi nahi hai!')
                u.bank -= jml; u.uang += jml
                return say(`💸 Aap interesting 💰 ${jml} se bank.`)
            }

            case 'cekstok':
                return say('🛒 Stock Shop aaj:\n' + koboyStok().join(', '))

            case 'rampok': {
                if (role() !== 'bandit') return say('❌ Sirf Bandit jo sakta robbing!')
                const t = needTarget('robbed'); if (!t) return
                if (t.uang < 100) return say('💸 Target bohot zyada Poor, nahi kar sakte robbed.')
                if (Math.random() < 0.5) {
                    const hasil = Math.min(200, t.uang)
                    t.uang -= hasil; u.uang += hasil; u.exp += 10
                    return say(`🏴‍☠️ Aap Success robbing ${t.nama} aur hasil kar raha hai 💰 ${hasil}!`)
                }
                u.uang = Math.max(0, u.uang - 150)
                u.wanted = true
                return say('💥 Rampokan Failed! Aap ketahuan aur kehilangan 💰150.\n🚨 Abhi aap toh *WANTED*!')
            }

            case 'equip': {
                if (!itemText) return say(`⚙️ Format: ${P}koboy-equip [item]`)
                if (!u.inventori.includes(itemText)) return say('❌ Aap nahi rakhta hai item wo!')
                if (itemText.includes('pistol') || itemText.includes('shotgun')) {
                    u.senjata = itemText
                    return say(`🔫 Weapon aap abhi: *${itemText}*`)
                }
                if (itemText === 'armor') return say('🛡️ Armor zaroorat nahi hai mein-equip, automatic Active agar aap memilikinya.')
                return say('❌ Item nahi kar sakte installed/equip.')
            }

            case 'daily': {
                const today = koboyDay()
                if (u.daily === today) return say('📆 Aap pehle hi klaim bonus aaj!')
                u.daily = today; u.uang += 150; u.exp += 15
                return say('🎁 Daily Bonus diklaim!\n+💰 150 Money\n+📘 15 EXP')
            }

            case 'minum': {
                if (u.uang < 50) return say('🍺 Money aap kam! Drink harganya 💰 50')
                u.uang -= 50
                const bonus = koboyRoll(10) + 5
                u.exp += bonus
                return say(`🍻 Aap enjoying Drink mein saloon.\n+📘 ${bonus} EXP, -💰 50`)
            }

            case 'kerja_berani': {
                if (Math.random() < 0.6) {
                    const hasil = koboyRoll(200) + 100
                    u.uang += hasil; u.exp += 10
                    return say(`💼 Work brave Success! Aapko mila 💰 ${hasil} aur 📘 10 EXP`)
                }
                const rugi = koboyRoll(100) + 50
                u.uang = Math.max(0, u.uang - rugi)
                return say(`💥 Work Failed total! Aap Loss 💰 ${rugi}`)
            }

            case 'invest': {
                if (u.investasi.jumlah > 0) return say(`💼 Aap abhi bhi ke paas hai investasi Active 💰 ${u.investasi.jumlah}. Type karein *${P}koboy-liquid* pehle.`)
                const jml = num(args[1])
                if (!jml) return say(`💼 Meherbani kar ke amount likhein Money ke liye investasi!\nExample: ${P}koboy-invest 100`)
                if (jml > u.uang) return say('💸 Money Aap nahi sirf!')
                u.uang -= jml
                u.investasi = { jumlah: jml, waktu: Date.now() }
                return say(`🏦 Aap menginvestasikan 💰 ${jml}.\nUse karein *${P}koboy-liquid* ke baad 24 jam ke liye lein Result.`)
            }

            case 'cair': {
                if (!u.investasi || u.investasi.jumlah <= 0) return say('❌ Aap nahi ke paas hai investasi Active.')
                const durasi = Date.now() - u.investasi.waktu
                const hari = 24 * 60 * 60 * 1000
                if (durasi < hari) return say(`⏳ Investasi abhi nahi ripe. Wait karein taqreeban ${Math.ceil((hari - durasi) / 36e5)} jam dobara.`)
                const hasil = Math.floor(u.investasi.jumlah * 1.5)
                u.uang += hasil
                u.investasi = { jumlah: 0, waktu: null }
                return say(`💰 Investasi liquid! Aapko mila ${hasil}`)
            }

            case 'tebak': {
                const tebakan = parseInt(args[1], 10)
                if (!tebakan || tebakan < 1 || tebakan > 5) return say(`🎲 Enter karein Number darmiyan 1 pahunch gaya 5\nExample: ${P}koboy-Guess karein 3`)
                const benar = koboyRoll(5) + 1
                if (tebakan === benar) {
                    u.uang += 200; u.exp += 10
                    return say(`🎯 Sahi! Number: ${benar}\n+💰 200 Money\n+📘 10 EXP`)
                }
                u.uang = Math.max(0, u.uang - 50)
                return say(`❌ Galat! Number sahi wala: ${benar}\n-💰 50`)
            }

            case 'roll': {
                const t = needTarget('invited muqabla Dice'); if (!t) return
                const a = koboyRoll(6) + 1, b = koboyRoll(6) + 1
                let pesan = `🎲 PVP Roll!\n${u.nama}: ${a}\n${t.nama}: ${b}\n`
                if (a > b) { u.kills += 1; u.exp += 10; pesan += `🎉 ${u.nama} Win! +10 EXP` }
                else if (b > a) { t.kills += 1; t.exp += 10; pesan += `🎉 ${t.nama} Win! +10 EXP` }
                else pesan += '🤝 Seri! Maujood nahi hai jo Win.'
                return say(pesan)
            }

            case 'help':
            case 'menu':
            case 'help-role':
            case 'help-ekonomi':
            case 'help-perang':
            case 'help-tempat':
            case 'help-ranking':
                return say(koboyHelp(P, sub === 'menu' ? 'help' : sub, role()))

            default:
                return say(`⚠️ Sub-command nahi mila.\nExample: ${P}koboy-kerja, ${P}koboy-Buy karein pistol Iron, ${P}koboy-wanted\nType karein *${P}koboy-help* ke liye list Complete.`)
        }
    }

    await exec()
    const notes = koboyLevelUp(u)
    if (notes.length) await say(notes.join('\n\n'))
    saveSoon()
}

// Data Saved database mein game: game().catur = { games: {chat: game}, Score: {jid: {Win, Lose, seri}} }
const CT_WHITE = '♙♖♘♗♕♔'
const CT_BLACK = '♟♜♞♝♛♚'
const CT_VAL = { '♙': 1, '♟': 1, '♘': 3, '♞': 3, '♗': 3, '♝': 3, '♖': 5, '♜': 5, '♕': 9, '♛': 9 }
const CT_WAIT = 3 * 60 * 1000
const ctTimers = new Map()

const ctSide = (p) => (p && CT_WHITE.includes(p) ? 'white' : p && CT_BLACK.includes(p) ? 'black' : null)
const ctStore = () => { const c = game().catur; c.games ||= {}; c.skor ||= {}; return c }
const ctNum = (jid) => String(jid || '').split('@')[0]
const ctPoin = (s) => (s.menang || 0) * 3 + (s.seri || 0)

function ctBoard() {
    return [
        ['♜', '♞', '♝', '♛', '♚', '♝', '♞', '♜'],
        ['♟', '♟', '♟', '♟', '♟', '♟', '♟', '♟'],
        ['', '', '', '', '', '', '', ''], ['', '', '', '', '', '', '', ''],
        ['', '', '', '', '', '', '', ''], ['', '', '', '', '', '', '', ''],
        ['♙', '♙', '♙', '♙', '♙', '♙', '♙', '♙'],
        ['♖', '♘', '♗', '♕', '♔', '♗', '♘', '♖']
    ]
}

export function caturPapan(board) {
    let s = ''
    for (let r = 0; r < 8; r++) {
        s += (8 - r) + ' '
        for (let c = 0; c < 8; c++) s += board[r][c] || '⬛'
        s += '\n'
    }
    return s + '  A B C D E F G H'
}

// Rules gerak Piece (baghair rokade, en passant, aur deteksi skak; King jo eaten = Lose)
function ctCheckMove(board, fx, fy, tx, ty) {
    const piece = board[fx][fy], dest = board[tx][ty], side = ctSide(piece)
    if (fx === tx && fy === ty) return 'Piece zaroori moved jagah.'
    if (dest && ctSide(dest) === side) return 'Box Destination contains bidakmu khud.'
    const dx = tx - fx, dy = ty - fy, adx = Math.abs(dx), ady = Math.abs(dy)
    const clear = () => {
        const sx = Math.sign(dx), sy = Math.sign(dy)
        for (let x = fx + sx, y = fy + sy; x !== tx || y !== ty; x += sx, y += sy) if (board[x][y]) return false
        return true
    }
    const kind = '♙♟'.includes(piece) ? 'p' : '♖♜'.includes(piece) ? 'r' : '♘♞'.includes(piece) ? 'n' : '♗♝'.includes(piece) ? 'b' : '♕♛'.includes(piece) ? 'q' : 'k'
    if (kind === 'p') {
        const dir = side === 'white' ? -1 : 1, start = side === 'white' ? 6 : 1
        if (dy === 0 && dx === dir && !dest) return null
        if (dy === 0 && dx === 2 * dir && fx === start && !dest && !board[fx + dir][fy]) return null
        if (ady === 1 && dx === dir && dest) return null
        return 'Step pion valid nahi hai.'
    }
    if (kind === 'n') return (adx === 2 && ady === 1) || (adx === 1 && ady === 2) ? null : 'Step Horse valid nahi hai.'
    if (kind === 'k') return adx <= 1 && ady <= 1 ? null : 'King sirf ijazat melangkah 1 Box.'
    const straight = dx === 0 || dy === 0, diag = adx === ady
    if ((kind === 'r' && !straight) || (kind === 'b' && !diag) || (kind === 'q' && !straight && !diag)) return 'Step Piece valid nahi hai.'
    return clear() ? null : 'Path terhalang Piece doosra.'
}

function ctMaterial(board) {
    let w = 0, b = 0
    for (const row of board) for (const p of row) { if (CT_VAL[p]) (ctSide(p) === 'white' ? (w += CT_VAL[p]) : (b += CT_VAL[p])) }
    return { w, b }
}

function ctClear(chat) {
    const t = ctTimers.get(chat)
    if (t) { clearTimeout(t.timer); clearTimeout(t.notif); ctTimers.delete(chat) }
}

function ctScore(jid) { const s = ctStore().skor; return (s[jid] ||= { menang: 0, kalah: 0, seri: 0 }) }

function ctFinish(chat, winner, loser) {
    const c = ctStore()
    if (winner && loser) { ctScore(winner).menang++; ctScore(loser).kalah++ }
    delete c.games[chat]
    ctClear(chat)
    saveSoon()
}

// timer Turn (3 minute) & Notification chup; installed repeat har maujood hai step
function ctArm(sock, chat) {
    ctClear(chat)
    const g = ctStore().games[chat]
    if (!g || g.status !== 'ongoing' || (!g.timer && !g.notif)) return
    const slot = {}
    const turnId = g.hist.length + (g.skips || 0)
    const cur = () => (g.turn === 'white' ? g.p1 : g.p2)
    const still = () => ctStore().games[chat] === g && g.hist.length + (g.skips || 0) === turnId
    if (g.notif) slot.notif = setTimeout(() => {
        if (!still()) return
        sock.sendMessage(chat, { text: `⏳ @${ctNum(cur())}, giliranmu abhi nahi played dauran 3 minute.`, mentions: [cur()] }).catch(() => {})
    }, CT_WAIT)
    if (g.timer) slot.timer = setTimeout(() => {
        if (!still()) return
        const kalah = cur(), menang = kalah === g.p1 ? g.p2 : g.p1
        ctFinish(chat, menang, kalah)
        sock.sendMessage(chat, { text: `⏰ Time khatam ho gaya! @${ctNum(kalah)} dianggap Lose.\n🏆 Winner: @${ctNum(menang)}`, mentions: [menang, kalah] }).catch(() => {})
    }, CT_WAIT)
    ctTimers.set(chat, slot)
}

function ctHelp(P) {
    const c = `${P}Chess`
    return `┌───⌈ *📖 GUIDE CHESS MULTIPLAYER* ⌋
│
│ ♟️ Playing Chess seedha Group mein saath temanmu!
│
│ 🎮 *Method Start kar raha hai:*
│ ➤ ${c} @tag — Tantang Player doosra
│ ➤ ${c}-accept / ${c}-reject karein — Jawab challenge
│ ➤ ${c}-step e2 e4 — Run karein Piece
│
│ ⚙️ *Kontrol Game:*
│ ➤ ${c}-status — Status Game
│ ➤ ${c}-skip — Lewati Turn
│ ➤ ${c}-draw — Ajukan / accept seri
│ ➤ ${c}-Surrender — Surrender
│ ➤ ${c}-delete karein — (Admin) Delete karein Match
│
│ 📊 *Score & Ranking:*
│ ➤ ${c}-score — Stats Win, Lose, seri aap
│ ➤ ${c}-rank — Position aap mein Rank
│ ➤ ${c}-top10 — Top 10 Player Best
│ ➤ ${c}-skorreset — (Owner) Reset Score Player
│
│ ♟️ *Board & Analisa:*
│ ➤ ${c}-next — Kaun Turn abhi?
│ ➤ ${c}-board — Dekhein Board
│ ➤ ${c}-history — History step
│ ➤ ${c}-analisa — Step aakhri & material
│
│ ⏱️ *Timer & Notification:*
│ ➤ ${c}-timer — (Admin) Timer Turn 3 minute
│ ➤ ${c}-notif — (Admin) Notif agar Player chup > 3 minute
│
│ ℹ️ King jo eaten = Lose. Rokade, en passant, aur
│ deteksi skak abhi nahi supported. Pion Promo toh Queen.
└─────⌈ ♟️ Jadilah legend Chess grupmu! ⌋`
}

export async function caturRun(A, sub) {
    const { m, reply, sender, prefix, isOwner, isAdmins, text } = A
    const P = prefix || '.'
    const chat = m.chat
    const c = ctStore()
    const g = c.games[chat]
    const say = (t) => reply(t)
    const noGame = () => say('❌ Maujood nahi hai Match chat mein ye.')
    const ongoing = () => g && g.status === 'ongoing'
    const nameOf = (side) => `@${ctNum(side === 'white' ? g.p1 : g.p2)} (${side === 'white' ? 'White' : 'Black'})`
    const target = m.mentionedJid?.[0] || m.quoted?.sender || null

    switch (sub) {
        case 'challenge': {
            if (!target) return say(`❌ Tag User ke liye ditantang!\nExample: *${P}Chess @user*`)
            if (target === sender) return say('Aap nahi sakta menantang khud khud.')
            if (g) return say('❌ Abhi bhi maujood hai game chat mein ye.')
            c.games[chat] = { p1: sender, p2: target, turn: 'white', board: ctBoard(), status: 'pending', hist: [], skips: 0, draw: null, timer: false, notif: false, at: Date.now() }
            return say(`♟️ Challenge sent ke @${ctNum(target)}!\n\nReply karein ke sath *${P}Chess-accept* ke liye main ya *${P}Chess-reject karein* ke liye rejected.\nUse karein *${P}Chess-help* ke liye Guide Complete.`)
        }
        case 'terima': {
            if (!g || g.status !== 'pending') return say('❌ Maujood nahi hai challenge Active.')
            if (g.p2 !== sender) return say('Aap nahi jo ditantang.')
            g.status = 'ongoing'
            ctArm(A.Bot, chat)
            return say(`♟️ Game started!\nWhite: @${ctNum(g.p1)}\nBlack: @${ctNum(g.p2)}\nTurn: *White*\n\n${caturPapan(g.board)}\n\nRun karein Piece: *${P}Chess-step e2 e4*`)
        }
        case 'tolak': {
            if (!g || g.status !== 'pending') return say('❌ Maujood nahi hai challenge Active.')
            if (g.p2 !== sender && g.p1 !== sender) return say('Aap nahi part se challenge ye.')
            delete c.games[chat]
            return say('❌ Challenge rejected/cancelled.')
        }
        case 'langkah': {
            if (!ongoing()) return say('❌ Maujood nahi hai game walking.')
            const mv = String(text || '').toLowerCase().replace(/[\s\-→x]/g, '')
            const mm = /^([a-h])([1-8])([a-h])([1-8])$/.exec(mv)
            if (!mm) return say(`Use karein: *${P}Chess-step e2 e4*`)
            const cur = g.turn === 'white' ? g.p1 : g.p2
            if (sender !== cur) return say(sender === g.p1 || sender === g.p2 ? '⏳ Nahi giliranmu.' : 'Aap nahi Player mein game ye.')
            const col = 'abcdefgh'
            const fx = 8 - Number(mm[2]), fy = col.indexOf(mm[1]), tx = 8 - Number(mm[4]), ty = col.indexOf(mm[3])
            const piece = g.board[fx][fy]
            if (!piece) return say('❌ Maujood nahi hai Piece mein Position wo.')
            if (ctSide(piece) !== g.turn) return say('Wo nahi bidakmu.')
            const bad = ctCheckMove(g.board, fx, fy, tx, ty)
            if (bad) return say(`❌ ${bad}`)
            const taken = g.board[tx][ty]
            let placed = piece
            if (piece === '♙' && tx === 0) placed = '♕'
            if (piece === '♟' && tx === 7) placed = '♛'
            g.board[tx][ty] = placed
            g.board[fx][fy] = ''
            g.hist.push(`${piece} ${mm[1]}${mm[2]}${taken ? '✕' : '→'}${mm[3]}${mm[4]}${placed !== piece ? ' (Promo ♛)' : ''}`)
            g.draw = null
            if (taken === '♚' || taken === '♔') {
                const kalah = g.turn === 'white' ? g.p2 : g.p1
                const board = caturPapan(g.board)
                ctFinish(chat, sender, kalah)
                return say(`🏁 *SKAKMAT!* King eaten.\n🏆 Winner: @${ctNum(sender)}\n\n${board}`)
            }
            g.turn = g.turn === 'white' ? 'black' : 'white'
            ctArm(A.Bot, chat)
            return say(`✅ Step Success!${taken ? ` (memakan ${taken})` : ''}\n\n${caturPapan(g.board)}\nGiliran: ${nameOf(g.turn)}`)
        }
        case 'status': {
            if (!g) return noGame()
            const st = g.status === 'pending' ? '🕐 Waiting Opponent received...' : '♟️ Chal raha hai'
            return say(`♟️ *Status Game Chess:*\n• White: @${ctNum(g.p1)}\n• Black: @${ctNum(g.p2)}\n• Status: ${st}\n• Step: ${g.hist.length}\n• Timer: ${g.timer ? 'Active' : 'Dead'} | Notif: ${g.notif ? 'Active' : 'Dead'}`)
        }
        case 'skip': {
            if (!ongoing()) return noGame()
            const cur = g.turn === 'white' ? g.p1 : g.p2
            if (sender !== cur) return say('❌ Nahi giliranmu.')
            g.turn = g.turn === 'white' ? 'black' : 'white'
            g.skips = (g.skips || 0) + 1
            g.draw = null
            ctArm(A.Bot, chat)
            return say(`⏩ @${ctNum(sender)} melewatkan Turn.\n🔁 Turn agla / Next: ${nameOf(g.turn)}`)
        }
        case 'draw': {
            if (!ongoing()) return noGame()
            if (sender !== g.p1 && sender !== g.p2) return say('Aap nahi Player mein game ye.')
            if (!g.draw) {
                g.draw = sender
                return say(`🤝 @${ctNum(sender)} mengajukan Result seri.\nAgar Opponent setuju, type karein *${P}Chess-draw* bhi.`)
            }
            if (g.draw === sender) return say('❌ Aap pehle hi mengajukan seri, wait karein respon Opponent.')
            ctScore(g.p1).seri++; ctScore(g.p2).seri++
            const [a, b] = [g.p1, g.p2]
            ctFinish(chat)
            return say(`🤝 Match diakhiri ke sath Result *Seri* darmiyan @${ctNum(a)} aur @${ctNum(b)}.`)
        }
        case 'menyerah': {
            if (!ongoing()) return noGame()
            if (sender !== g.p1 && sender !== g.p2) return say('Aap nahi Player mein game ye.')
            const menang = sender === g.p1 ? g.p2 : g.p1
            ctFinish(chat, menang, sender)
            return say(`🏳️ @${ctNum(sender)} Surrender.\n🏆 Winner: @${ctNum(menang)}`)
        }
        case 'hapus': {
            if (!isOwner && !isAdmins) return say('❌ Sirf admin ya owner jo sakta delete kar raha hai Match.')
            if (!g) return say('❌ Maujood nahi hai Match ke liye deleted.')
            ctFinish(chat)
            return say('✅ Match Chess deleted.')
        }
        case 'nilai': {
            const s = c.skor[sender] || { menang: 0, kalah: 0, seri: 0 }
            return say(`📊 *Score Chess Aap*\n\n🏆 Win : ${s.menang || 0}\n💀 Lose : ${s.kalah || 0}\n🤝 Seri : ${s.seri || 0}\n⭐ Points : ${ctPoin(s)}`)
        }
        case 'rank': {
            const list = Object.entries(c.skor).sort((a, b) => ctPoin(b[1]) - ctPoin(a[1]))
            if (!list.length) return say('❌ Abhi maujood nahi hai Player jo rakhta hai Score.')
            const i = list.findIndex(([id]) => id === sender)
            if (i < 0) return say('❌ Aapne abhi nahi ke paas hai Score. Main pehle: ' + `${P}Chess @user`)
            return say(`🏁 *Rank Chess Aap*\n\nPosition: *#${i + 1}* se ${list.length} Player\n⭐ Points: ${ctPoin(list[i][1])} (W:${list[i][1].menang || 0}, D:${list[i][1].seri || 0}, L:${list[i][1].kalah || 0})`)
        }
        case 'top10': {
            const top = Object.entries(c.skor).map(([jid, s]) => ({ jid, ...s, poin: ctPoin(s) })).sort((a, b) => b.poin - a.poin).slice(0, 10)
            if (!top.length) return say('❌ Abhi maujood nahi hai Score.')
            return say('🏆 *Top 10 Player Chess*\n\n' + top.map((p, i) => `${i + 1}. @${ctNum(p.jid)} | ${p.poin} pts (W:${p.menang || 0}, D:${p.seri || 0}, L:${p.kalah || 0})`).join('\n'))
        }
        case 'skorreset': {
            if (!isOwner) return say('❌ Sirf owner jo sakta reset Score.')
            const t = target || sender
            if (!c.skor[t]) return say('❌ User ke paas abhi nahi hai Score.')
            delete c.skor[t]
            return say(`✅ Score Chess @${ctNum(t)} ho chuka mein-reset.`)
        }
        case 'next': {
            if (!ongoing()) return noGame()
            return say(`🔁 Abhi Turn: ${nameOf(g.turn)}`)
        }
        case 'board': {
            if (!g || !g.board) return noGame()
            return say(`♟️ Board Chess Is waqt:\n\n${caturPapan(g.board)}${g.status === 'ongoing' ? `\nGiliran: ${nameOf(g.turn)}` : ''}`)
        }
        case 'history': {
            if (!g) return noGame()
            if (!g.hist.length) return say('📜 Abhi maujood nahi hai step jo kiya jata hai.')
            return say('📜 History Step:\n' + g.hist.map((h, i) => `${i + 1}. ${h}`).join('\n'))
        }
        case 'analisa': {
            if (!g) return noGame()
            if (!g.hist.length) return say('📜 Abhi maujood nahi hai step jo kiya jata hai.')
            const { w, b } = ctMaterial(g.board)
            const lead = w === b ? 'Seimbang' : w > b ? `White unggul +${w - b}` : `Black unggul +${b - w}`
            return say(`📊 *Analisa*\nStep aakhri: *${g.hist[g.hist.length - 1]}*\nTotal step: ${g.hist.length}\nMaterial: White ${w} vs Black ${b} (${lead})`)
        }
        case 'timer':
        case 'notif': {
            if (!isOwner && !isAdmins) return say(`❌ Sirf owner/admin jo sakta menyalakan ${sub}.`)
            if (!g) return noGame()
            const key = sub === 'timer' ? 'timer' : 'notif'
            g[key] = !g[key]
            ctArm(A.Bot, chat)
            return say(key === 'timer'
                ? (g.timer ? '⏱️ Timer Turn *ON kiya gaya* (3 minute per Turn, habis = Lose).' : '⏱️ Timer Turn *turned OFF*.')
                : (g.notif ? '🔔 Notification chup *ON kiya gaya* (Turn nahi played >3 minute).' : '🔕 Notification chup *turned OFF*.'))
        }
        case 'help':
            return say(ctHelp(P))
        default:
            return say(`⚠️ Command Chess nahi known. Type karein *${P}catur-help*.`)
    }
}

// Data Saved database mein game: game().crypto = { portfolio, alert, watchlist }
// Price se CoinGecko (USD). Portofolio bersifat simulasi (baghair Balance).
const CR_IDS = {
    btc: 'bitcoin', eth: 'ethereum', bnb: 'binancecoin', sol: 'solana', xrp: 'ripple', ada: 'cardano', doge: 'dogecoin',
    ton: 'the-open-network', trx: 'tron', dot: 'polkadot', matic: 'matic-network', pol: 'polygon-ecosystem-token', ltc: 'litecoin',
    usdt: 'tether', usdc: 'usd-coin', shib: 'shiba-inu', avax: 'avalanche-2', link: 'chainlink', xlm: 'stellar', atom: 'cosmos',
    bch: 'bitcoin-cash', near: 'near', etc: 'ethereum-classic', pepe: 'pepe', sui: 'sui', apt: 'aptos', arb: 'arbitrum', op: 'optimism'
}
const CR_SYM = Object.fromEntries(Object.entries(CR_IDS).map(([s, id]) => [id, s.toUpperCase()]))
const crId = (s) => { const k = String(s || '').toLowerCase().trim(); return CR_IDS[k] || k }
const crName = (id) => CR_SYM[id] || String(id).toUpperCase()
const crStore = () => { const s = game().crypto; s.portfolio ||= {}; s.alert ||= {}; s.watchlist ||= {}; return s }
const crUSD = (n) => {
    const v = Number(n) || 0
    return '$' + v.toLocaleString('en-US', { maximumFractionDigits: Math.abs(v) < 1 ? 6 : 2 })
}

async function crPrices(ids) {
    const list = [...new Set(ids.filter(Boolean))]
    if (!list.length) return {}
    try {
        const res = await fetch(`https://api.coingecko.com/api/v3/simple/price?ids=${encodeURIComponent(list.join(','))}&vs_currencies=usd`, { signal: AbortSignal.timeout(15000), headers: { accept: 'application/json' } })
        if (!res.ok) return null
        const j = await res.json()
        return Object.fromEntries(list.map(id => [id, j?.[id]?.usd ?? null]))
    } catch { return null }
}

// pengecek alert Price (Road har 2 minute ke baad maujood hai command crypto; alert jo kena sent ke DM Owner)
let crWatcher = null
function crWatch(sock) {
    if (crWatcher) return
    crWatcher = setInterval(async () => {
        try {
            const al = crStore().alert
            const ids = Object.values(al).flat().map(a => a.coin)
            if (!ids.length) return
            const prices = await crPrices(ids)
            if (!prices) return
            let changed = false
            for (const [jid, arr] of Object.entries(al)) {
                const keep = []
                for (const a of arr) {
                    const p = prices[a.coin]
                    const hit = p != null && (a.dir === 'below' ? p <= a.price : p >= a.price)
                    if (!hit) { keep.push(a); continue }
                    changed = true
                    sock.sendMessage(jid, { text: `⏰ *ALERT CRYPTO*\n${crName(a.coin)} abhi ${crUSD(p)} (target ${crUSD(a.price)}).` }).catch(() => {})
                }
                if (keep.length) al[jid] = keep; else delete al[jid]
            }
            if (changed) saveSoon()
        } catch (e) { console.error('[CRYPTO] alert:', e.message) }
    }, 2 * 60 * 1000)
    crWatcher.unref?.()
}

export async function cryptoRun(A, sub) {
    const { reply, sender, args, prefix } = A
    const P = prefix || '.'
    const s = crStore()
    const say = (t) => reply(t)
    const raw = String(args[0] || '').toLowerCase()
    const coin = crId(raw)
    const val = parseFloat(String(args[1] ?? '').replace(',', '.'))
    const fail = '⚠️ Failed! Fetch nahi ho saka Price se CoinGecko, thori der baad dobara try karein.'
    crWatch(A.Bot)

    switch (sub) {
        case 'price': {
            if (!raw) return say(`Contoh: ${P}crypto-price btc`)
            const p = await crPrices([coin])
            if (!p) return say(fail)
            if (!p[coin]) return say('Coins nahi mila.')
            return say(`💸 Price *${crName(coin)}* abhi: ${crUSD(p[coin])}`)
        }
        case 'buy': {
            if (!raw || !(val > 0)) return say(`Contoh: ${P}crypto-buy btc 100 (score mein USD)`)
            const p = await crPrices([coin])
            if (!p) return say(fail)
            if (!p[coin]) return say('Coins nahi mila.')
            const amount = val / p[coin]
            const pf = (s.portfolio[sender] ||= {})
            pf[coin] = (pf[coin] || 0) + amount
            return say(`✅ Buying *${amount.toFixed(6)} ${crName(coin)}* senilai ${crUSD(val)}`)
        }
        case 'sell': {
            if (!raw || !(val > 0)) return say(`Contoh: ${P}crypto-sell btc 100 (score mein USD)`)
            const pf = s.portfolio[sender]
            if (!pf || !pf[coin]) return say('Aapne abhi nahi ke paas hai Coins ye.')
            const p = await crPrices([coin])
            if (!p || !p[coin]) return say(fail)
            const amount = val / p[coin]
            if (pf[coin] + 1e-12 < amount) return say(`Amount Coins kaafi nahi hain. Aapke paas hai ${pf[coin].toFixed(6)} ${crName(coin)} (${crUSD(pf[coin] * p[coin])}).`)
            pf[coin] -= amount
            if (pf[coin] <= 1e-9) delete pf[coin]
            if (!Object.keys(pf).length) delete s.portfolio[sender]
            return say(`✅ Selling *${amount.toFixed(6)} ${crName(coin)}* senilai ${crUSD(val)}`)
        }
        case 'portfolio': {
            const pf = s.portfolio[sender]
            if (!pf || !Object.keys(pf).length) return say('📭 Portofoliomu empty.')
            const prices = await crPrices(Object.keys(pf))
            if (!prices) return say(fail)
            let teks = '*📊 PORTOFOLIO AAP:*\n', total = 0
            for (const [id, jml] of Object.entries(pf)) {
                const v = jml * (prices[id] || 0)
                total += v
                teks += `• ${crName(id)}: ${jml.toFixed(6)} (${prices[id] ? crUSD(v) : 'Price available nahi hai'})\n`
            }
            return say(teks + `\n💰 Total: *${crUSD(total)}*`)
        }
        case 'alert': {
            if (!raw || !(val > 0)) return say(`Contoh: ${P}crypto-alert btc 50000`)
            const p = await crPrices([coin])
            if (!p) return say(fail)
            if (!p[coin]) return say('Coins nahi mila.')
            const arr = (s.alert[sender] ||= [])
            if (arr.length >= 10) return say('❌ Max 10 alert Active per User.')
            const dir = val >= p[coin] ? 'above' : 'below'
            arr.push({ coin, price: val, dir, at: Date.now() })
            return say(`⏰ Alert created! Aap hoga diya gaya pata hai ke zariye chat Private waqt ${crName(coin)} ${dir === 'above' ? 'up ke' : 'down ke'} ${crUSD(val)} (sekarang ${crUSD(p[coin])}).`)
        }
        case 'watchlist': {
            const list = s.watchlist[sender] || []
            if (!list.length) return say('📭 Watchlist empty.')
            const prices = await crPrices(list)
            return say('👁️ Watchlist aap:\n' + list.map(id => `- ${crName(id)}${prices && prices[id] ? ` — ${crUSD(prices[id])}` : ''}`).join('\n'))
        }
        case 'watchadd': {
            if (!raw) return say(`Contoh: ${P}crypto-watchadd btc`)
            const list = (s.watchlist[sender] ||= [])
            if (list.includes(coin)) return say('Pehle se maujood hai mein watchlist.')
            const p = await crPrices([coin])
            if (p && !p[coin]) return say('Coins nahi mila.')
            list.push(coin)
            return say(`✅ ${crName(coin)} added ke watchlist.`)
        }
        case 'watchdel': {
            if (!raw) return say(`Contoh: ${P}crypto-watchdel btc`)
            const list = s.watchlist[sender] || []
            if (!list.includes(coin)) return say('Coins wo maujood nahi hai mein watchlist aap.')
            s.watchlist[sender] = list.filter(v => v !== coin)
            if (!s.watchlist[sender].length) delete s.watchlist[sender]
            return say(`🗑️ ${crName(coin)} deleted se watchlist.`)
        }
        default:
            return say(`*🪙 CRYPTO MENU*\n\n• ${P}crypto-price <coin>\n• ${P}crypto-buy <coin> <usd>\n• ${P}crypto-sell <coin> <usd>\n• ${P}crypto-portfolio\n• ${P}crypto-alert <coin> <harga>\n• ${P}crypto-watchlist\n• ${P}crypto-watchadd <coin>\n• ${P}crypto-watchdel <coin>`)
    }
}

// Data per Group Saved database mein game: game().gaple[chat] (ke zariye readGapleGameData / writeGapleGameData).
// Command: gaple, gaple-join, gaple-start, gaple-info, gaple-hand, gaple-play, gaple-draw, gaple-pass, gaple-stop
const gpDeck = () => { const d = []; for (let i = 0; i <= 6; i++) for (let j = i; j <= 6; j++) d.push([i, j]); return d }
const gpCard = (c) => `[${c[0]}|${c[1]}]`
const gpTag = (jid) => `@${String(jid).split('@')[0]}`
const gpHand = (p) => p.hand.map((c, i) => `${i}: ${gpCard(c)}`).join('\n') || '(kosong)'
const gpEnds = (g) => g.table.length ? [g.table[0][0], g.table[g.table.length - 1][1]] : null
const gpCanPlay = (g, hand) => {
    const e = gpEnds(g)
    return !e || hand.some(c => c.includes(e[0]) || c.includes(e[1]))
}
function gpPlace(table, card, side) {
    if (!table.length) { table.push([card[0], card[1]]); return true }
    const left = table[0][0]
    const right = table[table.length - 1][1]
    if (side === 'left') {
        if (card[1] === left) { table.unshift([card[1], card[0]]); return true }
        if (card[0] === left) { table.unshift([card[0], card[1]]); return true }
    } else if (side === 'right') {
        if (card[0] === right) { table.push([card[0], card[1]]); return true }
        if (card[1] === right) { table.push([card[1], card[0]]); return true }
    }
    return false
}

export async function gapleRun(A, sub) {
    const { m, reply, sender, prefix, isOwner, isAdmins, Bot } = A
    const P = prefix || '.'
    const chat = m.chat
    const say = (t) => reply(t)
    if (!m.isGroup) return say('❌ Ye Command sirf Group mein use ho sakta hai.')

    const games = readGapleGameData()
    let g = games[chat]
    const save = () => writeGapleGameData(games)
    const me = () => g?.players.find(p => p.id === sender)
    const turnOf = () => g?.players[g.currentPlayer]
    const status = async () => {
        const meja = g.table.length ? g.table.map(gpCard).join(' - ') : '(kosong)'
        const hands = g.players.map((p, i) => `${i}: ${gpTag(p.id)} (${p.hand.length} kartu)`).join('\n')
        const e = gpEnds(g)
        return say(
            `🀄 *Game Gaple*\n\nTable: ${meja}\n` +
            (e ? `End: left *${e[0]}* | right *${e[1]}*\n` : '') +
            `Remaining deck: ${g.deck.length}\nGiliran: ${gpTag(turnOf().id)}\n\n📊 Amount Card Player:\n${hands}`
        )
    }
    const sendHand = async (p, title) => {
        try { await Bot.sendMessage(String(p.id), { text: `🀱 *${title}* 🀱\n\n${gpHand(p)}` }); return true } catch { return false }
    }
    const finish = (text) => { delete games[chat]; save(); return say(text) }

    switch (sub) {
        case 'info':
            return say(`
📘 *Guide Playing Gaple (Domino)*

1) Join ho gaya & Start karein
 • \`${P}gaple\` → ke liye Game Group mein
 • \`${P}gaple-join\` → shamil hon Game
 • \`${P}gaple-start\` → start karein (Min 2 Player)

2) Dekhein Card
 • \`${P}gaple-hand\` → Card milikmu (sent via chat Private)

3) Cards khelein
 • \`${P}gaple-play <nomor_kartu> <left/right>\`
 • Example: \`${P}gaple-play 2 left\`
 • Card sirf sakta ditaruh agar galat ek angkanya sama ke sath end left/right mein Table.

4) Lein Card
 • \`${P}gaple-draw\` → lein Card se deck agar buntu (agar deck abhi bhi maujood hai)

5) Lewati Turn
 • \`${P}gaple-pass\` → lewati Turn agar nahi kar sakte Road

6) Winner
 • Player pehla jo habis kartunya hai Winner 🎉
 • Agar tamam Player buntu, pemenangnya jo Remaining angkanya sab se chota

7) Stop karein Game
 • \`${P}gaple-stop\` → stop karein Game (zaroorat hai persetujuan tamam Player ya admin)
`.trim())

        case 'create': {
            if (g) return g.started ? status() : say(`🀄 Game Gaple ho chuka created. Type karein *${P}gaple-join* join karne ke liye, phir *${P}gaple-start*.`)
            games[chat] = { players: [], deck: gpDeck(), table: [], currentPlayer: 0, stopVotes: [], started: false, passes: 0 }
            save()
            return say(`🀄 Game Gaple started! Type karein *${P}gaple-join* join karne ke liye.\nGuide: *${P}gaple-info*`)
        }
    }

    if (!g) return say(`❌ Abhi maujood nahi hai Game Gaple is Group mein. Type karein *${P}gaple* ke liye membuatnya.`)

    switch (sub) {
        case 'join': {
            if (g.started) return say('❌ Game ho chuka walking, nahi kar sakte join ho gaya.')
            if (me()) return say('Aap pehle hi join ho gaya ke Game ye.')
            g.players.push({ id: sender, hand: [] })
            save()
            return say(`✅ ${gpTag(sender)} join ho gaya ke Game Gaple! (${g.players.length} pemain)`)
        }

        case 'start': {
            if (g.started) return say('❌ Game ho chuka walking.')
            if (g.players.length < 2) return say('❌ Min 2 Player start karne ke liye Game.')
            g.deck = shuffle(gpDeck())
            const failed = []
            for (const p of g.players) {
                p.hand = []
                for (let i = 0; i < 7 && g.deck.length; i++) p.hand.push(g.deck.pop())
                if (!await sendHand(p, 'Card Awalmu')) failed.push(p.id)
            }
            if (g.deck.length) g.table = [g.deck.pop()]
            g.currentPlayer = 0
            g.started = true
            g.passes = 0
            save()
            if (failed.length) await say(`⚠️ Card nahi kar sakte sent chat mein Private: ${failed.map(gpTag).join(', ')}.\nChat bot pehle, phir type karein *${P}gaple-hand*.`)
            return status()
        }

        case 'hand': {
            const p = me()
            if (!p) return say('❌ Aapne abhi nahi join ho gaya ke Game.')
            if (!g.started) return say('❌ Game abhi start nahi hua.')
            const ok = await sendHand(p, 'Card Milikmu')
            return say(ok ? `📩 ${gpTag(sender)} ho chuka received list kartunya chat mein Private.` : `❌ Failed! Send nahi ho saka chat mein Private ${gpTag(sender)}. Chat bot pehle, phir dobara try karein.`)
        }

        case 'play': {
            if (!g.started) return say('❌ Game abhi start nahi hua.')
            const pl = turnOf()
            if (!pl || pl.id !== sender) return say('❌ Abhi nahi giliranmu!')
            const idx = parseInt(A.args[0], 10)
            const side = String(A.args[1] || '').toLowerCase()
            if (isNaN(idx) || idx < 0 || idx >= pl.hand.length) return say(`❌ Number Card valid nahi hai. Example: ${P}gaple-play 2 left`)
            if (!['left', 'right'].includes(side)) return say('❌ Select karein Side: left/right.')
            const card = pl.hand[idx]
            if (!gpPlace(g.table, card, side)) return say('❌ Card wo nahi cocok ke sath end Table.')
            pl.hand.splice(idx, 1)
            g.passes = 0
            if (pl.hand.length === 0) return finish(`🎉 ${gpTag(sender)} WIN Game Gaple!`)
            g.currentPlayer = (g.currentPlayer + 1) % g.players.length
            save()
            return status()
        }

        case 'draw': {
            if (!g.started) return say('❌ Game abhi start nahi hua.')
            const pl = turnOf()
            if (!pl || pl.id !== sender) return say('❌ Abhi nahi giliranmu!')
            if (gpCanPlay(g, pl.hand)) return say('❌ Aap abhi bhi ke paas hai Card jo sakta played.')
            if (!g.deck.length) return say(`📦 Deck empty, nahi kar sakte draw. Type karein *${P}gaple-pass* ke liye guzar kar Turn.`)
            const card = g.deck.pop()
            pl.hand.push(card)
            save()
            await sendHand(pl, 'Card Milikmu')
            await say(`📥 ${gpTag(sender)} fetch kar raha hai Card se deck. (Remaining deck ${g.deck.length})`)
            return status()
        }

        case 'pass': {
            if (!g.started) return say('❌ Game abhi start nahi hua.')
            const pl = turnOf()
            if (!pl || pl.id !== sender) return say('❌ Abhi nahi giliranmu!')
            if (gpCanPlay(g, pl.hand)) return say('❌ Aap abhi bhi ke paas hai Card jo sakta played.')
            if (g.deck.length) return say(`❌ Deck abhi bhi maujood hai, lein pehle ke sath *${P}gaple-draw*.`)
            g.passes = (g.passes || 0) + 1
            if (g.passes >= g.players.length) {
                // tamam Player buntu: Winner = total Number Card sab se chota
                const score = (p) => p.hand.reduce((s, c) => s + c[0] + c[1], 0)
                const sorted = [...g.players].sort((a, b) => score(a) - score(b))
                const rank = sorted.map((p, i) => `${i + 1}. ${gpTag(p.id)} (${score(p)} poin)`).join('\n')
                return finish(`🔒 Tamam Player buntu!\n\n${rank}\n\n🎉 ${gpTag(sorted[0].id)} WIN ke sath Remaining Number sab se chota!`)
            }
            g.currentPlayer = (g.currentPlayer + 1) % g.players.length
            save()
            return status()
        }

        case 'stop': {
            if (isAdmins || isOwner) return finish('⏹ Game Gaple stopped ki taraf se admin/owner.')
            if (!me()) return say('❌ Aapne abhi nahi join ho gaya ke Game.')
            if (!g.stopVotes.includes(sender)) g.stopVotes.push(sender)
            if (g.stopVotes.length >= g.players.length) return finish('⏹ Game Gaple stopped ke sath persetujuan tamam Player.')
            save()
            return say(`📢 Request stop received. Abhi bhi needed ${g.players.length - g.stopVotes.length} Player ke liye setuju.`)
        }

        default:
            return say(`❓ Command nahi recognized. Use karein *${P}gaple-info* dekhne ke liye Guide.`)
    }
}

// Pehle clan-game ke paas hai storage khud (game().clangame.clans). Abhi tamam command clan
// (clancreate, clanjoin, ... aur clan-create, clan-join, ...) use karta hai store wohi:
//   db.db.data.clans[id] = { id, name, emblem, leader, members:[jid], exp, level, wins, losses, ... }
// added field clan-game (joinRequests, points, warLimit, currentWarCount, missions, clanTasks)
// aur user.clanId Fixed disinkronkan. Data clan-game purana dipindah automatic bohot (cgMigrate).
// Tournament Fixed mein game().clangame.tournaments (Participant = id clan).
const CLAN_EMBLEMS = ['🐉', '🦅', '🐺', '🦁', '🔥', '⚡', '🌙', '☀️', '💎', '🗡️']
const CG_MAX_MEMBERS = 50

export function clanShortId(name, existing) {
    const clean = String(name || '').replace(/[^a-zA-Z]/g, '').toUpperCase()
    let id = clean.length >= 3 ? clean.slice(0, 3) : clean.padEnd(3, 'X')
    if (!existing[id]) return id
    id = clean.slice(0, 4) || id
    if (!existing[id]) return id
    for (let i = 1; i <= 99; i++) {
        const attempt = clean.slice(0, 3) + i
        if (!existing[attempt]) return attempt
    }
    return clean.slice(0, 2) + Math.random().toString(36).slice(2, 5).toUpperCase()
}

const cgMemberId = (x) => (typeof x === 'string' ? x : x?.id)
const cgSetClanId = (jid, clanId) => { try { database.setUser(jid, { clanId }) } catch { } }

// lengkapi field clan-game par clan purana (Safe dipanggil repeating)
function cgNorm(c) {
    c.name ||= c.clan || c.id
    c.leader ||= c.owner
    c.members = (Array.isArray(c.members) ? c.members : []).map(cgMemberId).filter(Boolean)
    c.level = Number(c.level) || 1
    c.points = Number(c.points) || 0
    c.exp = Number(c.exp) || 0
    c.wins = Number(c.wins) || 0
    c.losses = Number(c.losses) || 0
    c.warLimit = Number(c.warLimit) || 5
    c.currentWarCount = Number(c.currentWarCount) || 0
    c.joinRequests = Array.isArray(c.joinRequests) ? c.joinRequests : []
    c.clanTasks ||= { description: 'Reach level 3', progress: 1, target: 3, reward: 300 }
    c.emblem ||= '🏰'
    c.description ||= 'Abhi maujood nahi hai Description'
    if (c.isOpen === undefined) c.isOpen = true
    return c
}

// move karein clan se storage clan-game purana ke store clan main (bohot Road)
function cgMigrate() {
    const old = game().clangame
    if (!old?.clans || !Object.keys(old.clans).length) return
    const clans = ext().legacy.clans
    const idOf = {}
    for (const [key, c] of Object.entries(old.clans)) {
        const name = c.clan || key
        let found = Object.values(clans).find(x => String(x.name).toLowerCase() === String(name).toLowerCase())
        if (!found) {
            const id = clanShortId(name, clans)
            found = clans[id] = {
                id, name, emblem: CLAN_EMBLEMS[Math.floor(Math.random() * CLAN_EMBLEMS.length)],
                leader: c.owner, members: [], exp: 0, level: Number(c.level) || 1, wins: 0, losses: 0,
                createdAt: new Date(c.createdAt || Date.now()).toISOString(), description: 'Abhi maujood nahi hai Description', isOpen: true
            }
        }
        idOf[key] = found.id
        for (const f of ['points', 'warLimit', 'currentWarCount', 'missions', 'lastDailyMissionDate', 'lastWeeklyMissionDate', 'warDate', 'joinRequests', 'clanTasks']) {
            if (c[f] !== undefined && found[f] === undefined) found[f] = c[f]
        }
        found.members = [...new Set([...(found.members || []).map(cgMemberId), ...(c.members || []).map(cgMemberId)])].filter(Boolean)
        for (const jid of found.members) cgSetClanId(jid, found.id)
    }
    for (const t of Object.values(old.tournaments || {})) {
        t.participants = (t.participants || []).map(k => idOf[k] || k)
        for (const mt of t.matches || []) { mt.clan1 = idOf[mt.clan1] || mt.clan1; mt.clan2 = idOf[mt.clan2] || mt.clan2; mt.winner = idOf[mt.winner] || mt.winner }
        if (t.winner) t.winner = idOf[t.winner] || t.winner
    }
    delete old.clans
    saveSoon()
}

const cgStore = () => {
    cgMigrate()
    const g = game().clangame
    g.tournaments ||= {}
    if (g.current === undefined) g.current = null
    const clans = ext().legacy.clans
    for (const c of Object.values(clans)) cgNorm(c)
    return {
        clans,
        tournaments: g.tournaments,
        get current() { return g.current },
        set current(v) { g.current = v }
    }
}
const cgKey = (name) => String(name || '').trim().toLowerCase()
const cgFind = (s, name) => {
    const k = cgKey(name)
    if (!k) return undefined
    return Object.values(s.clans).find(c => cgKey(c.name) === k || cgKey(c.id) === k)
}
const cgOfMember = (s, jid) => Object.values(s.clans).find(c => c.members.includes(jid))
const cgOfOwner = (s, jid) => Object.values(s.clans).find(c => c.leader === jid)
const cgPower = (c) => c.level * c.members.length
const cgLevelCost = { 2: 100, 3: 200, 4: 400, 5: 800 }
const CG_MAX_LEVEL = 5

// Daily Quest & Weekly (reset automatic), se lib clan Abdul MD (setMissions)
function cgSetMissions(c) {
    cgNorm(c)
    const day = String(todayKey())
    const week = String(Math.floor(Date.now() / (7 * 86400000)))
    c.missions ||= {}
    if (c.lastDailyMissionDate !== day || !c.missions.daily) {
        c.missions.daily = { description: 'Complete 3 battles', progress: 0, target: 3, reward: 50 }
        c.lastDailyMissionDate = day
    }
    if (c.lastWeeklyMissionDate !== week || !c.missions.weekly) {
        c.missions.weekly = { description: 'Recruit 5 new members', progress: 0, target: 5, reward: 200 }
        c.lastWeeklyMissionDate = week
    }
    if (c.warDate !== day) { c.warDate = day; c.currentWarCount = 0 }
}

// add karein progres Mission; agar Achieved, Reward enter karein ke Points clan (updateMissionProgress)
function cgMission(c, type, n = 1) {
    cgSetMissions(c)
    const ms = c.missions[type]
    ms.progress += n
    if (ms.progress >= ms.target) {
        c.points = (c.points || 0) + ms.reward
        ms.progress = 0
        return `🎯 Mission ${type} complete! Clan sakta +${ms.reward} poin.`
    }
    return ''
}

// task clan "Reach level N": complete agar level Achieved, phir target up (updateClanTaskProgress)
function cgCheckTask(c) {
    cgNorm(c)
    const t = c.clanTasks
    t.progress = c.level
    if (t.progress >= t.target) {
        c.points = (c.points || 0) + t.reward
        const msg = `📌 Task clan complete! Clan sakta +${t.reward} poin.`
        c.clanTasks = { description: `Reach level ${t.target + 2}`, progress: c.level, target: t.target + 2, reward: t.reward + 300 }
        return msg
    }
    return ''
}

const cgNewClan = (s, name, owner) => {
    const id = clanShortId(name, s.clans)
    const c = cgNorm({
        id, name, emblem: CLAN_EMBLEMS[Math.floor(Math.random() * CLAN_EMBLEMS.length)],
        leader: owner, members: [owner], exp: 0, level: 1, wins: 0, losses: 0,
        createdAt: new Date().toISOString(), description: 'Abhi maujood nahi hai Description', isOpen: true,
        points: 0, warLimit: 5, currentWarCount: 0, joinRequests: []
    })
    cgSetMissions(c)
    s.clans[id] = c
    cgSetClanId(owner, id)
    return c
}

export async function clanGameRun(A, sub) {
    const { m, reply, sender, prefix, isOwner, isAdmins, Bot } = A
    const P = prefix || '.'
    const say = (t) => reply(t)
    if (!m.isGroup) return say('❌ Command clan sirf Group mein use ho sakta hai.')
    const s = cgStore()
    const text = String(A.text || '').trim()
    const mine = () => cgOfOwner(s, sender)
    const need = (c, what) => c || (say(`❌ Aap nahi ke paas hai clan ke liye ${what}. Ke liye pehle ke sath *${P}clan-create <nama>*.`), null)
    const tag = (jid) => `@${String(jid).split('@')[0]}`

    switch (sub) {
        case 'create': {
            if (!text) return say(`Example: *${P}clan-create Dragon Api*`)
            if (text.length > 20) return say('❌ Name clan Max 20 Character.')
            if (!/^[a-zA-Z0-9 _-]+$/.test(text)) return say('❌ Name clan sirf ijazat Letter, Number, spasi, _ aur -.')
            if (mine()) return say('❌ Aap pehle hi ke paas hai clan.')
            if (cgOfMember(s, sender) || database.getUser(sender)?.clanId) return say('❌ Aap abhi bhi Joined mein clan doosra. Exit pehle ke sath *' + P + 'clan-leave*.')
            if (cgFind(s, text)) return say('❌ Name clan wo ho chuka used.')
            const c = cgNewClan(s, text, sender)
            return say(`*Hore, Clan Success! Create ho gaya!* 🛡️\n\nClan: *${c.name}* (ID: ${c.id})\nKetua: ${tag(sender)}\n\nJoin karne ke liye: *${P}clan-join ${c.name}*`)
        }

        case 'join': {
            if (!text) return say(`Meherbani kar ke Name likhein clan jo chahte hain aap masuki.\nExample: *${P}clan-join Dragon Api*\nList: *${P}clan-list*`)
            if (cgOfMember(s, sender) || database.getUser(sender)?.clanId) return say('❌ Aap pehle hi Joined mein ek clan.')
            const c = cgFind(s, text)
            if (!c) return say('❌ Clan jo chahte hain aap masuki nahi mila.')
            if (c.members.length >= CG_MAX_MEMBERS) return say('❌ Clan wo full ho chuka hai.')
            if (c.joinRequests.some(r => r.id === sender)) return say('⏳ Request bergabungmu abhi bhi wait ho raha hai persetujuan Leader.')
            c.joinRequests.push({ id: sender, chat: m.chat, at: Date.now() })
            return say(`📨 Request join ho gaya sent ke clan *${c.name}*.\nWait karein persetujuan Leader (${tag(c.leader)}).`)
        }

        case 'approve': {
            const parts = A.args
            const last = String(parts[parts.length - 1] || '').toLowerCase()
            const sel = last === 'all' || /^\d+$/.test(last) ? last : ''
            const name = (sel ? parts.slice(0, -1) : parts).join(' ')
            const c = name ? cgFind(s, name) : mine()
            if (!c) return say(name ? '❌ Clan nahi mila.' : `❌ Aap nahi ke paas hai clan. Ke liye pehle ke sath *${P}clan-create <nama>*.`)
            if (c.leader !== sender) return say('❌ Sirf Leader clan jo sakta menyetujui Request join ho gaya.')
            if (!c.joinRequests.length) return say('Maujood nahi hai Request join ho gaya jo waiting persetujuan.')
            const accept = (r) => {
                if (cgOfMember(s, r.id) || c.members.length >= CG_MAX_MEMBERS) return false
                c.members.push(r.id)
                cgSetClanId(r.id, c.id)
                return true
            }
            if (sel === 'all') {
                const list = c.joinRequests.splice(0)
                const done = list.map(r => ({ r, ok: accept(r) }))
                const note = cgMission(c, 'weekly', done.filter(x => x.ok).length)
                return say(done.map(x => x.ok ? `✅ Request ${tag(x.r.id)} disetujui.` : `⚠️ ${tag(x.r.id)} nahi kar sakte enter karein (ho chuka mein clan doosra / clan full).`).join('\n') + (note ? `\n\n${note}` : ''))
            }
            if (sel) {
                const i = parseInt(sel, 10) - 1
                if (i < 0 || i >= c.joinRequests.length) return say('❌ Number Request valid nahi hai.')
                const [r] = c.joinRequests.splice(i, 1)
                if (!accept(r)) return say(`⚠️ ${tag(r.id)} nahi kar sakte enter karein (ho chuka mein clan doosra / clan full).`)
                const note = cgMission(c, 'weekly', 1)
                return say(`✅ Request ${tag(r.id)} disetujui.` + (note ? `\n\n${note}` : ''))
            }
            return say(
                `*List Request Join ho gaya — ${c.name}:*\n` +
                c.joinRequests.map((r, i) => `${i + 1}. ${tag(r.id)}`).join('\n') +
                `\n\nSetujui ek: *${P}clan-approve <nomor>*\nSetujui tamam: *${P}clan-approve all*`
            )
        }

        case 'war': {
            const c = need(mine(), 'start kar raha hai war')
            if (!c) return
            cgSetMissions(c)
            if (c.currentWarCount >= c.warLimit) return say(`❌ Limit war Daily clanmu khatam ho chuka hai (${c.currentWarCount}/${c.warLimit}).`)
            const foes = Object.values(s.clans).filter(x => x.id !== c.id)
            if (!foes.length) return say('❌ Abhi maujood nahi hai clan doosra ke liye invited war.')
            const foe = foes[Math.floor(Math.random() * foes.length)]
            cgSetMissions(foe)
            const pa = cgPower(c), pb = cgPower(foe)
            const win = pa >= pb ? c : foe
            const lose = win === c ? foe : c
            const bonus = Math.floor(Math.random() * 3) + 1
            win.level += 1
            win.wins += 1
            lose.losses += 1
            win.warLimit += bonus
            c.currentWarCount += 1
            foe.currentWarCount += 1
            // History war shamil hon Recorded mein History clan purana (.clanwarhistory / .clanraport)
            const hist = ext().legacy.warHistory
            hist.push({ attacker: c.id, defender: foe.id, attackerScore: pa, defenderScore: pb, winner: win.id, endTime: Date.now() })
            if (hist.length > 300) hist.splice(0, hist.length - 300)
            const notes = [cgMission(c, 'daily', 1), cgMission(foe, 'daily', 1), cgCheckTask(win)].filter(Boolean)
            return say(
                `⚔️ *Result War*\n\n` +
                `${c.name} (power ${pa}) 🆚 ${foe.name} (power ${pb})\n\n` +
                `🏆 Winner: *${win.name}* (Level ${win.level})\n` +
                `💀 Lose: *${lose.name}* (Level ${lose.level})\n` +
                `Reward: limit war *${win.name}* +${bonus}\n\n` +
                `War Daily ${c.name}: ${c.currentWarCount}/${c.warLimit}` +
                (notes.length ? `\n\n${notes.join('\n')}` : '')
            )
        }

        case 'list': {
            const list = Object.values(s.clans).sort((a, b) => b.level - a.level || b.members.length - a.members.length)
            if (!list.length) return say(`Abhi maujood nahi hai clan. Ke liye ke sath *${P}clan-create <nama>*.`)
            return say(`*List Clan:*\n\n` + list.map((c, i) => {
                cgSetMissions(c)
                return `${i + 1}. ${c.emblem} *${c.name}* (${c.id})\n   Level: ${c.level} | Member: ${c.members.length} | Points: ${c.points || 0}\n War Daily: ${c.currentWarCount}/${c.warLimit} | W/L: ${c.wins}/${c.losses}`
            }).join('\n\n'))
        }

        case 'leave': {
            const c = cgOfMember(s, sender)
            if (!c) {
                if (database.getUser(sender)?.clanId) { cgSetClanId(sender, null); return say('🧹 Data clanmu jo damaged ho chuka cleaned.') }
                return say('❌ Aap nahi Joined mein clan kahan pun.')
            }
            if (c.leader === sender) return say(`❌ Leader nahi kar sakte exit. Delete karein clan ke sath *${P}clan-delete*.`)
            c.members = c.members.filter(x => x !== sender)
            cgSetClanId(sender, null)
            return say(`👋 Aap ho chuka exit se clan *${c.name}*.`)
        }

        case 'delete': {
            const c = need(mine(), 'deleted')
            if (!c) return
            const t = s.current && s.tournaments[s.current]
            if (t && t.participants.includes(c.id) && t.status === 'pending') t.participants = t.participants.filter(k => k !== c.id)
            for (const jid of c.members) cgSetClanId(jid, null)
            delete s.clans[c.id]
            return say(`🗑️ Clan *${c.name}* ho chuka deleted.`)
        }

        case 'member': {
            const c = text ? cgFind(s, text) : (cgOfMember(s, sender) || null)
            if (!c) return say(text ? '❌ Clan jo aap search karein nahi mila.' : `Batayein Name clan: *${P}clan-member <nama>*`)
            return say(`*Member Clan ${c.name}* (${c.members.length}):\n\n` + c.members.map((x, i) => `${i + 1}. ${tag(x)}${x === c.leader ? ' 👑' : ''}`).join('\n'))
        }

        case 'missions': {
            const c = need(cgOfMember(s, sender), 'dekh raha hai Mission')
            if (!c) return
            cgSetMissions(c)
            const { daily, weekly } = c.missions
            return say(
                `*Mission Clan ${c.name}:*\n\n` +
                `📅 Daily: ${daily.description}\nProgres: ${daily.progress}/${daily.target}\nHadiah: ${daily.reward} poin\n\n` +
                `🗓️ Weekly: ${weekly.description}\nProgres: ${weekly.progress}/${weekly.target}\nHadiah: ${weekly.reward} poin\n\n` +
                `Points clan: ${c.points || 0}`
            )
        }

        case 'task': {
            const c = need(cgOfMember(s, sender), 'dekh raha hai task')
            if (!c) return
            const note = cgCheckTask(c)
            const t = c.clanTasks
            return say(`*Task Clan ${c.name}:*\n\nTask: ${t.description}\nProgres: ${Math.min(t.progress, t.target)}/${t.target}\nHadiah: ${t.reward} Points` + (note ? `\n\n${note}` : ''))
        }

        case 'upgrade': {
            const c = need(mine(), 'di-upgrade')
            if (!c) return
            const next = c.level + 1
            const cost = cgLevelCost[next]
            if (!cost) return say(`✅ Clanmu ho chuka level Max (${CG_MAX_LEVEL}) ke liye upgrade manual.`)
            const u = A.botUser()
            if ((Number(u.money) || 0) < cost) return say(`❌ Money kaafi nahi hai. Zaroorat hai *${fmt(cost)}* ke liye up level par ${next}, Aapke paas hai *${fmt(u.money)}*.`)
            u.money -= cost
            c.level = next
            A.saveBot()
            const note = cgCheckTask(c)
            return say(`⬆️ Clan *${c.name}* up level par *${c.level}*!\nBiaya: ${fmt(cost)} | Remaining Money: ${fmt(u.money)}` + (note ? `\n\n${note}` : ''))
        }

        case 'tournament': return cgTournament(A, s, text, { tag, say, P })

        default:
            return say(`*🛡️ CLAN GAME*\n\n• ${P}clan-create <nama>\n• ${P}clan-join <nama>\n• ${P}clan-approve [all|Number]\n• ${P}clan-war\n• ${P}clan-list\n• ${P}clan-leave\n• ${P}clan-delete\n• ${P}clan-member [Name]\n• ${P}clan-missions\n• ${P}clan-task\n• ${P}clan-upgrade\n• ${P}clan-tournament <create|join|start|status>`)
    }
}

// Tournament deliver-clan (System gugur). Poora bagan disimulasikan waqt start, phir hasilnya announced bertahap.
async function cgTournament(A, s, text, { tag, say, P }) {
    const { m, sender, isOwner, isAdmins, Bot } = A
    const [action = '', ...rest] = text.split(/\s+/)
    const name = rest.join(' ').trim()
    const cur = () => s.current && s.tournaments[s.current]
    const nameOf = (k) => s.clans[k]?.name || k
    const staff = isOwner || isAdmins

    switch (action.toLowerCase()) {
        case 'create': {
            if (!staff) return say('❌ Sirf Group Admin / Bot Owner jo sakta create kar raha hai Tournament.')
            if (!name) return say(`Example: *${P}clan-tournament create Trophy Dragon*`)
            if (cur()) return say('❌ Abhi bhi maujood hai Tournament jo walking. Wait karein pahunch gaya complete.')
            if (s.tournaments[name]) return say('❌ Tournament ke sath Name wo pehle se maujood hai.')
            s.tournaments[name] = { name, participants: [], status: 'pending', matches: [], createdAt: Date.now() }
            s.current = name
            return say(`🏆 Tournament *${name}* Success! Create ho gaya!\nLeader clan list ke sath *${P}clan-tournament join*.`)
        }

        case 'join': {
            const t = cur()
            if (!t) return say('❌ Maujood nahi hai Tournament jo ho raha opened.')
            if (t.status !== 'pending') return say('❌ Tournament ho chuka started, pendaftaran closed.')
            const c = cgOfOwner(s, sender)
            if (!c) return say('❌ Sirf Leader clan jo sakta mendaftarkan clannya.')
            if (t.participants.includes(c.id)) return say('❌ Clanmu pehle se registered hai mein Tournament ye.')
            t.participants.push(c.id)
            return say(`✅ Clan *${c.name}* Registered mein Tournament *${t.name}*. (${t.participants.length} peserta)`)
        }

        case 'start': {
            if (!staff) return say('❌ Sirf Group Admin / Bot Owner jo sakta start kar raha hai Tournament.')
            const t = cur()
            if (!t) return say('❌ Maujood nahi hai Tournament jo ho raha opened.')
            if (t.status !== 'pending') return say('❌ Tournament ho chuka started ya complete.')
            t.participants = t.participants.filter(k => s.clans[k])
            if (t.participants.length < 2) return say('❌ Min 2 clan start karne ke liye Tournament.')

            // simulasikan poora bagan; Participant ganjil mila bye
            let alive = shuffle([...t.participants])
            const lines = []
            let round = 1
            while (alive.length > 1) {
                const next = []
                for (let i = 0; i < alive.length; i += 2) {
                    if (!alive[i + 1]) { next.push(alive[i]); lines.push(`Round ${round}: *${nameOf(alive[i])}* lolos automatic (bye).`); continue }
                    const a = s.clans[alive[i]], b = s.clans[alive[i + 1]]
                    const pa = cgPower(a), pb = cgPower(b)
                    const win = pa === pb ? (Math.random() < 0.5 ? alive[i] : alive[i + 1]) : (pa > pb ? alive[i] : alive[i + 1])
                    t.matches.push({ round, clan1: alive[i], clan2: alive[i + 1], winner: win, status: 'completed' })
                    next.push(win)
                    lines.push(`Round ${round}: *${a.name}* 🆚 *${b.name}* → 🏆 *${nameOf(win)}*`)
                }
                alive = next
                round++
            }
            const champ = s.clans[alive[0]]
            champ.points = (champ.points || 0) + 1000
            champ.level += 5
            champ.wins += 1
            cgCheckTask(champ)
            t.status = 'completed'
            t.winner = alive[0]
            s.current = null
            const chat = m.chat
            await say(`🏆 Tournament *${t.name}* started ke sath ${t.participants.length} clan!`)
            ;(async () => {
                for (const l of lines) { await delay(5000); await Bot.sendMessage(chat, { text: l }).catch(() => {}) }
                await delay(5000)
                await Bot.sendMessage(chat, { text: `🎉 Tournament *${t.name}* complete!\nChampion: *${champ.name}* — sakta +1000 Points aur up 5 level (abhi level ${champ.level}).` }).catch(() => {})
            })()
            return
        }

        case 'status': {
            const t = cur()
            if (!t) return say('❌ Maujood nahi hai Tournament jo ho raha opened.')
            return say(
                `*Status Tournament ${t.name}:*\n\nStatus: ${t.status}\nParticipant (${t.participants.length}): ${t.participants.map(nameOf).join(', ') || '-'}`
            )
        }

        default:
            return say(`Command Tournament valid nahi hai. Use karein: *${P}clan-tournament create <nama> | join | start | status*`)
    }
}

// Data per Group Saved database mein game: game().uno[chat] (ke zariye readUnoGameData / writeUnoGameData).
// Command: uno, uno-info, uno-join, uno-start, uno-stop, uno-hand, uno-card, uno-play, uno-pass, uno-color
// (uno-draw Fixed maujood hai ke taur par sub-command: `.uno draw`)
const UNO_COLORS = ['red', 'yellow', 'green', 'blue']
function unoDeck() {
    const deck = []
    UNO_COLORS.forEach(color => {
        for (let v = 1; v <= 12; v++) {
            deck.push({ color, value: String(v) })
            if (v !== 1) deck.push({ color, value: String(v) })
        }
    })
    for (const value of ['wild13', 'wild14']) { deck.push({ color: 'black', value }); deck.push({ color: 'black', value }) }
    return shuffle(deck)
}
const unoOk = (cur, c) => c.color === 'black' || cur.color === c.color || cur.value === c.value
const unoName = (c) => `${c.color} ${c.value}`
const unoImg = (c) => `https://raw.githubusercontent.com/abhisheks008/UNO/main/images/${c.color === 'black' ? '' : c.color}${c.value}.png`
const unoNext = (g) => (g.currentPlayer + g.direction + g.players.length) % g.players.length

export async function unoRun(A, sub) {
    const { m, reply, sender, prefix, isOwner, isAdmins, Bot, botname } = A
    const P = prefix || '.'
    const say = (t) => reply(t)
    if (!m.isGroup) return say('Ye Command sirf Group mein use ho sakta hai.')
    const chat = m.chat
    const games = readUnoGameData()
    const arg = A.args.join(' ')
    const save = () => writeUnoGameData(games)
    const tag = (jid) => `@${String(jid).split('@')[0]}`

    if (sub === 'info') {
        return say(`
📘 *Rules & Khelne ka tareeqa UNO*

1. Join ho gaya
 • \`${P}uno\` → ke liye Game Group mein
 • \`${P}uno-join\` → join ho gaya
 • \`${P}uno-start\` → start karein (Min 2 Player)

2. Lein Card
 • \`${P}uno draw\` → lein Card se deck. Agar maujood hai penalti (+2 / +4), aap interesting ke mutabiq jumlahnya.

3. Mainkan Card
 • \`${P}uno-play <nomor_kartu>\` → Card zaroori sama Color ya Number ke sath Card mein Table, ya use karein Card Black.
 • Card spesial:
 - \`10\`: Player agla / Next dilewati
 - \`11\`: direction Turn dibalik
 - \`12\`: Player agla / Next lein 2 Card
 - \`wild13\`: select karein Color naya (\`${P}uno-color <red|yellow|green|blue>\`)
     - \`wild14\`: select karein Color naya + Player agla / Next lein 4 Card (sirf agar maujood nahi hai Card doosra jo cocok)

4. Lewati Turn: \`${P}uno-pass\`
5. Dekhein Card khud: \`${P}uno-hand\` (sent chat mein Private)
6. Dekhein Image Card: \`${P}uno-card <nomor_kartu>\`
7. Winner: Player pehla jo kartunya habis.
8. Stop: \`${P}uno-stop\` (tamam Player setuju, ya admin/owner seedha)
`.trim())
    }

    if (!games[chat]) {
        if (sub !== 'create') return say(`❌ Abhi maujood nahi hai Game UNO is Group mein. Type karein *${P}uno* ke liye membuatnya.`)
        games[chat] = {
            players: [], deck: unoDeck(), discardPile: [], currentPlayer: 0, direction: 1, currentCard: null,
            drawStack: 0, stopVotes: [], awaitingColorChoice: false
        }
        save()
        return say(`🃏 Game UNO started! Type karein *${P}uno-join* join karne ke liye.\nGuide: *${P}uno-info*`)
    }

    const g = games[chat]
    if (!Array.isArray(g.stopVotes)) g.stopVotes = []
    const me = () => g.players.find(p => p.id === sender)
    const turn = () => g.players[g.currentPlayer]
    const reshuffle = () => {
        if (!g.deck.length) {
            const keep = g.discardPile.pop()
            g.deck = shuffle(g.discardPile)
            g.discardPile = keep ? [keep] : []
        }
    }
    const take = (p, n) => { for (let i = 0; i < n; i++) { reshuffle(); if (!g.deck.length) break; p.hand.push(g.deck.pop()) } }
    const status = async () => {
        const hands = g.players.map((p, i) => `${i}: ${tag(p.id)} (${p.hand.length} kartu)`).join('\n')
        await Bot.sendMessage(chat, {
            text: `*Game UNO*\n\nCard is waqt: ${unoName(g.currentCard)}\n` +
                (g.drawStack ? `⚠️ Penalti menumpuk: +${g.drawStack} (mainkan +2/+4 ya type karein ${P}uno draw)\n` : '') +
                `Giliran: ${tag(turn().id)}\n\nAmount Card Player:\n${hands}`,
            mentions: g.players.map(p => p.id)
        })
        await Bot.sendMessage(chat, { image: { url: unoImg(g.currentCard) }, caption: `Card is waqt: ${unoName(g.currentCard)}` }).catch(() => {})
    }
    const advance = () => { g.currentPlayer = unoNext(g) }
    const started = !!g.currentCard
    if (sub === 'create') return started ? status() : say(`🃏 Game UNO ho chuka created. Type karein *${P}uno-join* join karne ke liye, phir *${P}uno-start*.`)
    if (['play', 'draw', 'pass', 'color', 'card'].includes(sub) && !started) return say(`Game abhi start nahi hua. Type karein *${P}uno-start* ke baad Min 2 Player join ho gaya.`)
    if (['play', 'draw', 'pass'].includes(sub) && g.awaitingColorChoice) return say(`Select karein Color pehle ke sath *${P}uno-color <red|yellow|green|blue>*.`)

    switch (sub) {
        case 'join': {
            if (me()) return say('Aap pehle hi join ho gaya ke Game.')
            if (started) return say('Game ho chuka walking, wait karein Round agla / Next.')
            g.players.push({ id: sender, hand: [] })
            save()
            return say(`Aap Success! Join ho gaya ke Game UNO! (${g.players.length} pemain)`)
        }

        case 'start': {
            if (started) return say('Game ho chuka started.')
            if (g.players.length < 2) return say('Min 2 Player needed start karne ke liye Game.')
            g.deck = shuffle(g.deck)
            g.players.forEach(p => { p.hand = []; take(p, 7) })
            // Card pembuka ijazat nahi hai Card Black
            let first = g.deck.pop()
            while (first.color === 'black') { g.deck.unshift(first); first = g.deck.pop() }
            g.currentCard = first
            g.discardPile.push(first)
            save()
            return status()
        }

        case 'stop': {
            if (isAdmins || isOwner) { delete games[chat]; save(); return say('Game UNO stopped ki taraf se admin/owner.') }
            if (!me()) return say('Aapne abhi nahi join ho gaya ke Game.')
            if (!g.stopVotes.includes(sender)) g.stopVotes.push(sender)
            if (g.stopVotes.length >= g.players.length) { delete games[chat]; save(); return say('Game UNO stopped ke sath persetujuan tamam Player.') }
            save()
            return say(`Request stop received. Abhi bhi needed ${g.players.length - g.stopVotes.length} Player ke liye setuju.`)
        }

        case 'hand': {
            const p = me()
            if (!p) return say('Aapne abhi nahi join ho gaya ke Game.')
            const hand = p.hand.map((c, i) => `${i}: ${unoName(c)}`).join('\n') || '(kosong)'
            try { await Bot.sendMessage(sender, { text: `*Game Uno ${botname}*\n\nCard milikmu:\n${hand}` }) } catch { return say('❌ Failed! Send nahi ho saka chat mein Private. Chat bot pehle, phir dobara try karein.') }
            return say('Card Aap pehle hi sent via chat Private!')
        }

        case 'card': {
            const p = me()
            if (!p) return say('Aapne abhi nahi join ho gaya ke Game.')
            const i = parseInt(arg, 10)
            if (isNaN(i) || i < 0 || i >= p.hand.length) return say('Number Card valid nahi hai.')
            const c = p.hand[i]
            try { await Bot.sendMessage(sender, { image: { url: unoImg(c) }, caption: unoName(c) }) } catch { return say('❌ Failed! Send nahi ho saka chat mein Private. Chat bot pehle, phir dobara try karein.') }
            return say('Image Card ho chuka sent via chat Private!')
        }

        case 'draw': {
            const p = turn()
            if (p.id !== sender) return say('Abhi nahi giliranmu!')
            if (g.drawStack > 0) {
                const n = g.drawStack
                take(p, n)
                g.drawStack = 0
                await say(`Aap fetch kar raha hai ${n} Card kyunki penalti.`)
            } else {
                take(p, 1)
                const c = p.hand[p.hand.length - 1]
                await say(`Aap fetch kar raha hai 1 Card: ${c ? unoName(c) : '(deck habis)'}`)
            }
            advance()
            save()
            return status()
        }

        case 'play': {
            const p = turn()
            if (p.id !== sender) return say('Abhi nahi giliranmu!')
            const i = parseInt(arg, 10)
            if (isNaN(i) || i < 0 || i >= p.hand.length) return say('Number Card valid nahi hai.')
            const c = p.hand[i]
            if (!unoOk(g.currentCard, c)) return say('Card wo nahi kar sakte played.')
            if (g.drawStack > 0 && !['12', 'wild14'].includes(c.value)) return say(`Maujood hai penalti +${g.drawStack}. Tumpuk ke sath Card +2/+4, ya type karein *${P}uno draw*.`)
            if (c.value === 'wild14' && p.hand.some((x, k) => k !== i && x.color !== 'black' && unoOk(g.currentCard, x))) {
                return say('Card Wild +4 sirf sakta played agar maujood nahi hai Card doosra jo cocok.')
            }
            p.hand.splice(i, 1)
            g.currentCard = c
            g.discardPile.push(c)
            if (p.hand.length === 0) { delete games[chat]; save(); return say(`🎉 Player ${tag(sender)} menang!`) }

            if (c.value === '12') g.drawStack += 2
            else if (c.value === 'wild14') { g.drawStack += 4; g.awaitingColorChoice = true }
            else if (c.value === 'wild13') g.awaitingColorChoice = true
            else if (c.value === '11') g.direction *= -1
            else if (c.value === '10') advance() // lewati Player agla / Next

            if (g.awaitingColorChoice) {
                save()
                return say(`Aap playing Card wild. Select karein Color ke sath *${P}uno-color <red|yellow|green|blue>*.`)
            }
            advance()
            save()
            return status()
        }

        case 'pass': {
            if (turn().id !== sender) return say('Abhi nahi giliranmu!')
            if (g.drawStack > 0) return say(`Maujood hai penalti +${g.drawStack}. Type karein *${P}uno draw* ke liye mengambilnya.`)
            advance()
            save()
            return status()
        }

        case 'color': {
            if (!g.awaitingColorChoice || turn().id !== sender) return say('Maujood nahi hai Options Color jo zaroorat selected is waqt.')
            const color = arg.trim().toLowerCase()
            if (!UNO_COLORS.includes(color)) return say('Color valid nahi hai. Select karein galat ek: red, yellow, green, blue.')
            g.currentCard = { ...g.currentCard, color }
            g.awaitingColorChoice = false
            advance()
            save()
            return status()
        }

        default:
            return say(`Command nahi recognized. Use karein *${P}uno-info* dekhne ke liye Guide.`)
    }
}

// Data room di game().judibola[chat]. Bet 10 limit per Player, Winner (pemilih klub jo Win) sakta 200 limit.
const JB_CLUBS = ['Real Madrid', 'Manchester United', 'Inter Milan', 'Barcelona', 'Liverpool', 'Paris Saint-Germain', 'Chelsea', 'Juventus', 'Borussia Dortmund', 'Atletico Madrid', 'RB Leipzig', 'Porto', 'Arsenal', 'Shakhtar Donetsk', 'Red Bull Salzburg', 'AC Milan', 'Braga', 'PSV Eindhoven', 'Lazio', 'Red Star Belgrade', 'FC Copenhagen']
const JB_STAKE = 10, JB_PRIZE = 200, JB_DELAY = 25000
const jbRooms = () => (game().judibola ||= {})
const jbTimers = new Map()

async function jbFinish(sock, chat) {
    const room = jbRooms()[chat]
    if (!room || room.status !== 'running') return
    const count = { 1: 0, 2: 0 }
    Object.values(room.votes).forEach(v => { if (count[v] !== undefined) count[v]++ })
    const win = count[1] === count[2] ? String(1 + Math.floor(Math.random() * 2)) : (count[1] > count[2] ? '1' : '2')
    const club = room.clubs[win - 1]
    const winners = room.players.filter(p => room.votes[p.id] === win)
    for (const p of winners) { const u = ensureUser({ sender: p.id, pushName: p.name }); u.limit = (Number(u.limit) || 0) + JB_PRIZE }
    delete jbRooms()[chat]
    jbTimers.delete(chat)
    saveSoon()
    try { saveDB(global.kdb) } catch { }
    await sock.sendMessage(chat, {
        text: `⚽ Match complete!\nWinner: *${club}* (${count[1]} vs ${count[2]} Voice)\n\nPlayer jo select kar raha hai ${club}:\n${winners.map(w => `• ${w.name}`).join('\n')}\n\nMubarak! Har ek mila *${JB_PRIZE} limit*.`
    }).catch(() => {})
}

export async function judiBolaRun(A) {
    const { m, reply, sender, prefix, isOwner, isAdmins, Bot } = A
    const P = prefix || '.'
    const say = (t) => reply(t)
    if (!m.isGroup) return say('❌ Ye Command sirf Group mein use ho sakta hai.')
    const chat = m.chat
    const rooms = jbRooms()
    const room = rooms[chat]
    const sub = String(A.args[0] || 'help').toLowerCase()

    // bot sempat restart waqt Match walking: complete karein abhi
    if (room?.status === 'running' && !jbTimers.has(chat)) {
        if (Date.now() >= (room.endAt || 0)) { await jbFinish(Bot, chat); return say('Match pehle wala naya sirf completed. Dobara type karein perintahmu.') }
        jbTimers.set(chat, setTimeout(() => jbFinish(Bot, chat), Math.max(1000, room.endAt - Date.now())))
    }

    switch (sub) {
        case 'help': case 'menu':
            return say(
                `*❏ JUDI BALL⚽*\n\n` +
                `• ${P}judibola create (ke liye room)\n• ${P}judibola join (shamil hon, Bet ${JB_STAKE} limit)\n• ${P}judibola player (Players List)\n` +
                `• ${P}judibola start karein (start karein game)\n• ${P}judibola vote 1/2 (select karein klub)\n• ${P}judibola delete (delete karein room, Bet returned)\n\n` +
                `Guess karein Winner Match, example: 1 Braga vs 2 Lazio.\nMin 2 Player.\n\nBet: ${JB_STAKE} Limit\nHadiah: ${JB_PRIZE} Limit`
            )

        case 'create':
            if (room) return say('Room pehle se maujood hai.')
            rooms[chat] = { status: 'open', owner: sender, players: [], clubs: [], votes: {} }
            return say(`Room Success! Create ho gaya. Player abhi sakta join ho gaya ke sath *${P}judibola join*.`)

        case 'join': {
            if (!room) return say(`Abhi maujood nahi hai room. Type karein *${P}judibola create* ke liye membuatnya.`)
            if (room.status !== 'open') return say('Game ho chuka started. Nahi kar sakte join ho gaya abhi.')
            if (room.players.some(p => p.id === sender)) return say('Aap pehle hi join ho gaya mein room.')
            const u = A.botUser()
            const cost = isOwner ? 0 : JB_STAKE
            if ((Number(u.limit) || 0) < cost) return say(`❌ Limit kaafi nahi hai. Bet ${JB_STAKE} limit.`)
            u.limit -= cost
            A.saveBot()
            room.players.push({ id: sender, name: A.pushname, paid: cost })
            return say(`Aap Success! Join ho gaya. Bet ${cost} limit Installed. (${room.players.length} pemain)`)
        }

        case 'player':
            if (!room) return say(`Abhi maujood nahi hai room. Type karein *${P}judibola create* ke liye membuatnya.`)
            return say(`Player jo join ho gaya:\n${room.players.map(p => `• ${p.name} (@${p.id.split('@')[0]})`).join('\n') || '(abhi maujood nahi hai)'}`)

        case 'mulai': {
            if (!room) return say(`Abhi maujood nahi hai room. Type karein *${P}judibola create* ke liye membuatnya.`)
            if (room.status !== 'open') return say('Game ho chuka started.')
            if (room.players.length < 2) return say('Min 2 Player start karne ke liye game.')
            room.clubs = shuffle([...JB_CLUBS]).slice(0, 2)
            room.status = 'voting'
            return say(`Game started! Match: *1 ${room.clubs[0]}* vs *2 ${room.clubs[1]}*.\nMeherbani kar ke select karein ke sath *${P}judibola vote 1* ya *${P}judibola vote 2*.`)
        }

        case 'vote': {
            if (!room) return say(`Abhi maujood nahi hai room. Type karein *${P}judibola create* ke liye membuatnya.`)
            if (room.status === 'open') return say(`Game abhi start nahi hua. Type karein *${P}judibola start karein*.`)
            if (room.status === 'running') return say('Match chal raha hai.')
            const v = String(A.args[1] || '')
            if (!['1', '2'].includes(v)) return say(`Options valid nahi hai. Use karein *${P}judibola vote 1* ya *2*.`)
            if (!room.players.some(p => p.id === sender)) return say('Aapne abhi nahi join ho gaya mein room.')
            room.votes[sender] = v
            await say(`Aap select kar raha hai klub Number ${v} (${room.clubs[v - 1]}).`)
            if (Object.keys(room.votes).length === room.players.length) {
                room.status = 'running'
                room.endAt = Date.now() + JB_DELAY * 2
                await say('Tamam Player ho chuka vote. Match hoga foran started...')
                setTimeout(() => Bot.sendMessage(chat, { text: 'Match ho chuka started. Meherbani kar ke intezar karein pahunch gaya Match complete...' }).catch(() => {}), JB_DELAY)
                jbTimers.set(chat, setTimeout(() => jbFinish(Bot, chat), JB_DELAY * 2))
            }
            return
        }

        case 'delete': {
            if (!room) return say('Abhi maujood nahi hai room jo created.')
            if (room.status === 'running') return say('Match chal raha hai, wait karein pahunch gaya complete.')
            if (room.owner !== sender && !isAdmins && !isOwner) return say('❌ Sirf Creator room / admin jo sakta delete kar raha hai room.')
            for (const p of room.players) if (p.paid) { const u = ensureUser({ sender: p.id, pushName: p.name }); u.limit = (Number(u.limit) || 0) + p.paid }
            delete rooms[chat]
            A.saveBot()
            return say('Room ho chuka deleted. Bet returned ke tamam Player.')
        }

        default:
            return say(`Command nahi known. Type karein *${P}judibola* dekhne ke liye Commands List.`)
    }
}

// ───────── tebakld: leaderboard Riddles ─────────
// Score = Amount Answer sahi tamam game Riddles (save hota hai mein user.gameWins ki taraf se Engine game).
export async function tebakLeaderboardRun(A) {
    const top = Object.entries(rpgStore().users || {})
        .map(([jid, u]) => [jid, Number(u?.gameWins) || 0])
        .filter(([, n]) => n > 0)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 10)
    if (!top.length) return A.reply('📊 Leaderboard abhi bhi empty hai.')
    return A.reply('📊 *Leaderboard Riddles*\n\n' + top.map(([jid, n], i) => `${i + 1}. @${jid.split('@')[0]} - ${n} Points`).join('\n'))
}

// ───────── konteks command game ─────────
const mentionsOf = (teks, sender) => String(teks).includes('@')
    ? [...String(teks).matchAll(/@([0-9]{5,16}|0)/g)].map(v => v[1] + '@s.whatsapp.net')
    : [sender]

// `Bot` = sock bot, ke sath groupMetadata & user.jid jo ho chuka disesuaikan
function makeBot(sock) {
    const overrides = {
        groupMetadata: async (jid) => {
            const meta = await getMeta(sock, jid).catch(() => null)
            if (!meta) return { id: jid, participants: [] }
            return { ...meta, participants: (meta.participants || []).map(p => ({ ...p, id: p.phoneNumber || p.id })) }
        },
        get user() {
            const u = sock.user || {}
            const jid = u.jid || (sock.decodeJid ? sock.decodeJid(u.id) : String(u.id || '').replace(/:\d+@/, '@'))
            return { ...u, jid }
        }
    }
    return new Proxy(sock, {
        get(target, prop) {
            if (prop in overrides) return overrides[prop]
            const v = Reflect.get(target, prop, target)
            return typeof v === 'function' ? v.bind(target) : v
        }
    })
}

export async function buildContext(sock, m, ctx) {
    const pm = await wrapMessage(sock, m)
    const sender = pm.sender
    const Bot = makeBot(sock)
    const prefix = ctx.prefix || '.'
    const args = String(ctx.text || '').trim().split(/ +/).filter(Boolean)
    const text = args.join(' ')

    // Reply: kutip Message, mention automatic se Text "@Number"
    const reply = async (teks, extra, more) => {
        const opts = [extra, more].find(v => v && typeof v === 'object' && Array.isArray(v.mentions))
        return sock.sendMessage(m.chat, {
            text: String(teks ?? ''),
            mentions: opts ? opts.mentions : mentionsOf(teks, sender)
        }, { quoted: pm })
    }

    const botname = global.namebot || 'Bot'
    return {
        Bot, m: pm, reply, text, args, sender, prefix, command: ctx.command,
        pushname: m.pushName && m.pushName !== 'Unknown' ? m.pushName : 'No Name',
        isOwner: !!ctx.isOwner,
        isAdmins: !!ctx.isAdmin,
        isBan: false, // user jo mein-ban ho chuka disaring handler.js pehle plugin Road
        botname,
        xtele: global.linkSaluran || '',
        haimiya: `${prefix}${ctx.command}`,
        packname: global.stickerPack?.packname || botname,
        author: global.stickerPack?.author || global.ownername || 'Owner',
        XRO: async () => reply(global.mess?.owner || 'Ye Feature sirf Owner ke liye hai.'),
        XRG: async () => reply(global.mess?.group || 'Ye Feature sirf Group mein chal sakta hai.'),
        XRB: async () => {},
        XReaction: async () => {
            await sock.sendMessage(m.chat, { react: { text: '✅', key: m.key } }).catch(() => {})
        },
        // data user default bot (limit, wagera) ke liye Feature jo memakainya
        botUser: () => ensureUser(pm),
        botStore: rpgStore,
        saveBot: () => { try { saveDB(global.kdb) } catch {} },
        // add karein EXP Account mein user (data wohi ke sath tamam Feature doosra) + check karein up level
        giveExp: async (amount) => {
            const u = database.getUser(sender)
            if (!u) return null
            try { return await addExpWithLevelCheck(sock, pm, database, u, Number(amount) || 0) }
            catch { u.exp = (Number(u.exp) || 0) + (Number(amount) || 0); return null }
        },
        // data & helper RPG
        rpgDb, saveRpg, rpgGuildDb, saveGuild, initRpgUser, ensureBankFields, bankCfg, pushLog,
        todayKey, isGuildLeaderOrOfficer, readUnoGameData, writeUnoGameData,
        readGapleGameData, writeGapleGameData,
        fmt, hms, msToTime, pickRandom, randomNumber, shuffle, delay, loadGenshin
    }
}

// ───────── pembungkus command game ─────────
/**
 * Bungkus ek command game/RPG toh plugin handler ye.
 * @param command Name command (string / array)
 * @param run async (A) => ..., A = konteks se buildContext()
 * @param opts { tags, desc, owner, premium, group, admin, private }
 */
export function rpgCmd(command, run, opts = {}) {
    const names = [].concat(command).map(String)

    const plugin = async (m, ctx) => {
        if (!ctx.command) return false
        const A = await buildContext(ctx.sock, m, ctx)
        try {
            return await run(A)
        } finally {
            saveSoon() // Change data game (rpgDb, market, party, wagera) shamil hon Saved database mein
        }
    }

    plugin.command = names
    plugin.tags = [opts.tags || 'rpg']
    plugin.help = names
    plugin.description = opts.desc
    plugin.owner = !!opts.owner
    plugin.premium = !!opts.premium
    plugin.group = !!opts.group
    plugin.admin = !!opts.admin
    plugin.private = !!opts.private
    return plugin
}
