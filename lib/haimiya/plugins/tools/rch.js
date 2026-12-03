// cr: Abdul MD
/**
 * © Kureza MD — Abdul MD V1
 * Created by Kureza
 *
 * React Channel — send karein Reaction ke postingan Channel WhatsApp.
 * Method (order sakta changed ke zariye global.rchOrder settings.js mein):
 * 1. native — ke zariye socket bot khud (baghair API key, taken se Ourin 3.5)
 * 2. kureza — API Kureza Tools (https://kurezatools.my.id/api/v1/rch, zaroorat hai global.kurezaKey)
 * 3. cloud — API Reserve api-cloud.my.id (baghair key, taken se Ourin 3.5)
 * Credit: Kureza Tools (kurezatools.my.id) • Ourin 3.5
 *
 * Limit Daily: free 3x, premium 5x (reset 00:00 WIB). Owner baghair limit.
 * Limit bonus se owner used ke baad jatah Daily habis aur nahi shamil hon reset.
 *
 * .rch <link postingan channel> <emoji>
 * .addrch <jumlah> <nomor/@tag/reply> (sirf owner)
 *
 * API key Kureza Tools (opsional): fill karein global.kurezaKey settings.js mein (ya env KUREZA_KEY).
 */

const fs = require('fs')
const path = require('path')
const axios = require('axios')
const moment = require('moment-timezone')

const DB_PATH = path.join(__dirname, '..', '..', 'library', 'database', 'rch-limit.json')
const API_URL = 'https://kurezatools.my.id/api/v1/rch'

const LIMIT_FREE = 3
const LIMIT_PREMIUM = 5
const MAX_ADD = 1000
const CREDIT = 'Powered by Kureza Tools • kurezatools.my.id'

const today = () => moment().tz('Asia/Jakarta').format('YYYY-MM-DD')

const card = (title, body) => `\`⌜ ${title} ⌟\`\n${body}\n\n_${CREDIT}_`

function getApiKey() {
    const k = global.kurezaKey || process.env.KUREZA_KEY
    return k ? String(k).trim() : ''
}

// ---------- database: { usage: { id: {date,count} }, bonus: { id: n } } ----------
function loadDb() {
    let raw = {}
    try { raw = JSON.parse(fs.readFileSync(DB_PATH, 'utf8')) } catch {}
    return { usage: raw.usage || {}, bonus: raw.bonus || {} }
}

function saveDb(db) {
    fs.mkdirSync(path.dirname(DB_PATH), { recursive: true })
    fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2))
}

function getUsed(db, id) {
    const d = today()
    for (const k of Object.keys(db.usage)) if (db.usage[k]?.date !== d) delete db.usage[k]
    return db.usage[id]?.date === d ? db.usage[id].count : 0
}
const setUsed = (db, id, count) => { db.usage[id] = { date: today(), count: Math.max(0, count) } }
const getBonus = (db, id) => Math.max(0, Number(db.bonus[id]) || 0)
const setBonus = (db, id, n) => {
    n = Math.max(0, n)
    if (n) db.bonus[id] = n
    else delete db.bonus[id]
}

const CHANNEL_RE = /^https?:\/\/(www\.)?whatsapp\.com\/channel\/[A-Za-z0-9_-]+\/\d+/i
const line = (k, v) => `> ◦ ${k} : *${v}*`

// ---------- .addrch ----------
async function addRch(m, { args, isCreator, Reply, prefix }) {
    if (!isCreator) return Reply(global.mess.owner)

    const amountArg = args.find((a) => /^-?\d{1,4}$/.test(a))
    const amount = amountArg === undefined ? 1 : parseInt(amountArg, 10)
    if (!amount) return Reply(card('Add Limit RCH', line('Info', 'Amount ijazat nahi hai 0')))
    if (Math.abs(amount) > MAX_ADD) return Reply(card('Add Limit RCH', line('Info', `Max ${MAX_ADD} per command`)))

    // target: mention > reply > number di argumen
    let target = m.mentionedJid?.[0] || m.quoted?.sender || null
    if (!target) {
        const num = args.find((a) => /^\d{8,}$/.test(a.replace(/[^0-9]/g, '')) && a !== amountArg)
        if (num) target = num.replace(/[^0-9]/g, '') + '@s.whatsapp.net'
    }
    if (!target) {
        return Reply(card('Add Limit RCH', `${line('Info', 'Target abhi maujood nahi hai')}\n> ◦ Example : *${prefix || '.'}addrch 3 628xxxxxxxxxx*\n> ◦ Ya : *tag / reply user*\n> ◦ Note : *Amount minus ke liye kam kar raha hai*`))
    }

    const db = loadDb()
    setBonus(db, target, getBonus(db, target) + amount)
    saveDb(db)
    return Reply(card('Add Limit RCH', `${line('Status', 'Success')}\n${line('Target', target.split('@')[0])}\n${line('Action', `${amount > 0 ? 'Added' : 'Kam kiya gaya'} ${Math.abs(amount)}`)}\n${line('Limit Bonus', getBonus(db, target))}`))
}

const CLOUD_URL = 'https://api-cloud.my.id/tools/rchv2'
const DEFAULT_ORDER = ['native', 'kureza', 'cloud']

function parseChannelUrl(url) {
    const mt = String(url || '').trim().match(/whatsapp\.com\/channel\/([A-Za-z0-9_-]+)(?:\/(\d+))?/i)
    return mt ? { code: mt[1], serverId: mt[2] || null } : null
}

// balikin paigham error agar Response API menandakan nakaam, null agar kamyab
function apiFailure(data) {
    if (data == null || data === '' || (typeof data === 'string' && /^\s*</.test(data))) return 'API nahi returning Response jo valid'
    const st = String(data.status).toLowerCase()
    const failed =
        data.status === false ||
        data.success === false ||
        data.ok === false ||
        ['error', 'failed', 'fail'].includes(st) ||
        (typeof data.status === 'number' && data.status >= 400) ||
        !!data.error
    if (!failed) return null
    const raw = typeof data === 'string' ? data : JSON.stringify(data)
    const why = data?.message || data?.msg || data?.error || raw.slice(0, 200) || 'API rejected Request'
    return typeof why === 'string' ? why : JSON.stringify(why)
}

const PROVIDERS = {
    // 1. socket bot khud (se Ourin 3.5): 1 Reaction se Account bot, baghair key & baghair layanan external
    async native({ sock, link, emoji }) {
        const p = parseChannelUrl(link)
        if (!p?.serverId) throw new Error('link nahi ke paas hai id postingan')
        if (typeof sock?.newsletterReactMessage !== 'function' || typeof sock?.newsletterMetadata !== 'function') {
            throw new Error('socket abhi nahi supporting Reaction Channel')
        }
        const meta = await sock.newsletterMetadata('invite', p.code)
        if (!meta?.id) throw new Error('Channel nahi mila')
        await sock.newsletterReactMessage(meta.id, p.serverId, emoji)
        return 'Socket WhatsApp'
    },
    // 2. Kureza Tools API
    async kureza({ link, emoji, scrub }) {
        const apiKey = getApiKey()
        if (!apiKey) throw new Error('global.kurezaKey abhi nahi filled')
        const res = await axios.get(API_URL, { params: { apikey: apiKey, url: link, reaction: emoji }, timeout: 30000 })
        console.log('[rch] Response Kureza API:', scrub(JSON.stringify(res.data)))
        const bad = apiFailure(res.data)
        if (bad) throw new Error(bad)
        return 'Kureza Tools'
    },
    // 3. API Reserve (se Ourin 3.5); band karein ke sath global.rchCloud = false
    async cloud({ link, emoji, scrub }) {
        if (global.rchCloud === false) throw new Error('turned OFF (global.rchCloud = false)')
        const res = await axios.get(CLOUD_URL, { params: { link, emoji }, timeout: 15000 })
        console.log('[rch] Response Cloud API:', scrub(JSON.stringify(res.data)))
        const d = res.data || {}
        if (!(d.status === true || d.status === 200 || d.success)) throw new Error(d.message || d.msg || 'Failed! Send nahi ho saka Reaction')
        return 'Cloud API'
    }
}

const short = (e) => {
    const rd = e?.response?.data
    const msg = (rd && (rd.message || rd.msg || rd.error || (typeof rd === 'string' ? rd : JSON.stringify(rd)))) || e?.message || 'error'
    return String(typeof msg === 'string' ? msg : JSON.stringify(msg)).replace(/\s+/g, ' ').slice(0, 90)
}

let handler = async (m, ctx) => {
    const { command, args, text, isCreator, isPremium, Reply, prefix } = ctx
    if (command === 'addrch') return addRch(m, ctx)

    const TITLE = 'React Channel'
    const sock = ctx.KUREZA || ctx.sock || ctx.conn

    const link = args.find((a) => /^https?:\/\//i.test(a))
    const emoji = (text || '').replace(link || '', '').trim() || '👍'

    if (!link) {
        return Reply(card(TITLE, `${line('Status', 'Format galat')}\n> ◦ Method istemal karein : *${prefix || '.'}rch <link postingan> <emoji>*\n> ◦ Example : *${prefix || '.'}rch https://whatsapp.com/channel/0029Vxxxx/123 🔥*\n> ◦ Info : *Link zaroori hai link postingan channel (maujood hai number peeche code). Baghair emoji = 👍*`))
    }
    if (!CHANNEL_RE.test(link)) {
        return Reply(card(TITLE, `${line('Status', 'Failed')}\n${line('Info', 'Link nahi link postingan Channel')}\n> ◦ Format : *whatsapp.com/channel/<kode>/<id postingan>*`))
    }
    if ([...emoji].length > 8) return Reply(card(TITLE, `${line('Status', 'Failed')}\n${line('Info', 'Reaction kepanjangan, use karein emoji sirf')}`))

    const limit = isPremium ? LIMIT_PREMIUM : LIMIT_FREE
    const id = m.sender
    const db = loadDb()
    const used = getUsed(db, id)
    const bonus = getBonus(db, id)

    // Source jatah: Daily pehle, phir bonus
    let source = null
    if (isCreator) source = 'owner'
    else if (used < limit) source = 'daily'
    else if (bonus > 0) source = 'bonus'

    if (!source) {
        return Reply(card(TITLE, `${line('Status', 'Limit khatam ho gayi hai')}\n${line('Daily', `${used}/${limit}`)}\n${line('Bonus', 0)}${isPremium ? '' : `\n> ◦ Info : *User premium sakta ${LIMIT_PREMIUM}x per Day*`}\n> ◦ Reset : *Jatah Daily reset ghanta 00:00 WIB*`))
    }

    // reservasi pehle taake spam tez nahi menembus limit
    if (source === 'daily') setUsed(db, id, used + 1)
    if (source === 'bonus') setBonus(db, id, bonus - 1)
    if (source !== 'owner') saveDb(db)

    const refund = () => {
        if (source === 'owner') return
        const f = loadDb()
        if (source === 'daily') setUsed(f, id, getUsed(f, id) - 1)
        if (source === 'bonus') setBonus(f, id, getBonus(f, id) + 1)
        saveDb(f)
    }
    const apiKey = getApiKey()
    const scrub = (s) => (apiKey ? String(s).split(apiKey).join('***') : String(s))

    const order = (Array.isArray(global.rchOrder) && global.rchOrder.length ? global.rchOrder : DEFAULT_ORDER).filter((k) => PROVIDERS[k])
    const errors = []
    for (const name of order) {
        try {
            const via = await PROVIDERS[name]({ sock, link, emoji, scrub })
            let sisa = 'Unlimited'
            if (!isCreator) {
                const f = loadDb()
                sisa = `${Math.max(0, limit - getUsed(f, id))} Daily + ${getBonus(f, id)} bonus`
            }
            return Reply(card(TITLE, `${line('Status', 'Reaction Success! Send ho gaya')}\n${line('Reaction', emoji)}\n${line('Method', via)}\n${line('Remaining limit', sisa)}`))
        } catch (e) {
            const why = scrub(short(e))
            console.log(`[rch] ${name} gagal:`, why)
            errors.push(`${name}: ${why}`)
        }
    }

    refund()
    return Reply(card(TITLE, `${line('Status', 'Failed')}\n${errors.map((x) => `> ◦ ${x}`).join('\n')}\n> ◦ Limit : *Jatah aap nahi cut*`))
}

handler.command = ['rch', 'reactch', 'reactchannel', 'chreact', 'addrch']

module.exports = handler
