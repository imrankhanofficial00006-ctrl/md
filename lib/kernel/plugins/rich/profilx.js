// cr: Abdul MD
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'
import { rpgStore, toPN, xpRange } from '../../lib/engine/plugins.js'
import { BADGES, store as extraStore, clanOf } from '../../lib/rpg/extra.js'
import { findPremium, formatRemaining, userOf } from '../../lib/core/data.js'

// ───────── Card rich (mandiri: template, suntik data, bhejein) ─────────

// Template Card ye taken se GitHub. Agar nahi Affordable, istemal hota hai file profile.html folder mein plugin ye.
// Chahte hain move folder GitHub? Fill karein global.richBaseUrl mein config.js (naam file Fixed profile.html).
const TEMPLATE_URL = ''
const TTL_MS = 900000 // cache template 15 minute
const DEFAULT_BOT_JID = '867051314767696@bot'
const KAPABILITAS = [34, 58, 29, 1, 67, 60, 55, 8]

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const tplCache = new Map()

// JSON Safe ke liye ditanam mein mein <script>
const safeJson = obj => JSON.stringify(obj)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026')
    .replace(/\u2028|\u2029/g, '')

async function loadTemplate(file) {
    const hit = tplCache.get(file)
    if (hit && Date.now() - hit.at < TTL_MS) return hit.html

    const url = global.richBaseUrl
        ? String(global.richBaseUrl).replace(/\/?$/, '/') + file
        : TEMPLATE_URL
    let remoteErr = ''

    try {
        if (!url) throw new Error('local'); const res = await fetch(url, { signal: AbortSignal.timeout(20000) })
        if (!res.ok) throw new Error(`status ${res.status}`)

        const html = await res.text()
        tplCache.set(file, { html, at: Date.now() })
        return html
    } catch (e) {
        remoteErr = e.message
    }

    const local = path.join(__dirname, file)

    if (fs.existsSync(local)) {
        const html = fs.readFileSync(local, 'utf8')
        tplCache.set(file, { html, at: Date.now() })
        return html
    }

    throw new Error(`Template ${file} nahi mila (GitHub: ${remoteErr}). Upload ke repo ya taruh di plugins/rich/${file}`)
}

// Suntik data ke penanda DATA_START / DATA_END (istemal karein Function taake Sign $ Safe).
function inject(html, data) {
    const re = /\/\*DATA_START\*\/[\s\S]*?\/\*DATA_END\*\//
    if (!re.test(html)) return html

    const json = safeJson(data)
    return html.replace(re, () => `/*DATA_START*/${json}/*DATA_END*/`)
}

const hex = n => Array.from({ length: n }, () => Math.floor(Math.random() * 16).toString(16)).join('')
const randomResponseId = () => `${hex(8)}-${hex(4)}-4${hex(3)}-a${hex(3)}-${hex(12)}`

function buildPayload(html, title) {
    return {
        messageContextInfo: {
            deviceListMetadata: {},
            deviceListMetadataVersion: 2,
            botMetadata: { capabilityMetadata: { capabilities: KAPABILITAS } }
        },
        botForwardedMessage: {
            message: {
                richResponseMessage: {
                    messageType: 1,
                    submessages: [{ messageType: 2, messageText: title }],
                    unifiedResponse: {
                        data: Buffer.from(JSON.stringify({
                            response_id: randomResponseId(),
                            sections: [{
                                view_model: {
                                    primitive: {
                                        __typename: 'GenAIaeacdsnwHtmlPrimitive',
                                        payload: html,
                                        trusted_sources: []
                                    },
                                    __typename: 'GenAISingleLayoutViewModel'
                                }
                            }]
                        })).toString('base64')
                    },
                    contextInfo: {
                        forwardingScore: 1,
                        isForwarded: true,
                        forwardedAiBotMessageInfo: { botJid: DEFAULT_BOT_JID },
                        forwardOrigin: 4
                    }
                }
            }
        }
    }
}

async function sendCard(sock, m, html, title, emoji = '✨') {
    await sock.relayMessage(m.chat, buildPayload(html, title), {})

    try {
        await sock.sendMessage(m.chat, { react: { text: emoji, key: m.key } })
    } catch {}
}

/**
 * Run karein ek Card: lein template + data, suntik, send karein.
 * build() ijazat melempar Error('Message'), pesannya sent ke user kya maujoodgi.
 */
async function runCard({ sock, m, reply, file, title, emoji, build }) {
    const say = text => (reply
        ? reply(text)
        : sock.sendMessage(m.chat, { text }, { quoted: m }))

    try {
        const [html, data] = await Promise.all([loadTemplate(file), build()])
        data.bot ||= global.namebot || 'Bot'

        await sendCard(sock, m, inject(html, data), title, emoji)
    } catch (e) {
        console.error(`[RICHCARD:${title}] nakaam:`, e.message)
        await say(`❌ ${e.message}`).catch(() => null)
    }
}

const fmtNum = n => Math.floor(Number(n) || 0).toLocaleString('id-ID')

const RANKS = [
    [100, 'Master'], [75, 'Diamond'], [50, 'Platinum'],
    [25, 'Gold'], [10, 'Silver'], [0, 'Bronze']
]

const rankOf = level => {
    const lv = Math.max(0, Number(level) || 0)
    return RANKS.find(([min]) => lv >= min)[1]
}

// Tasveer downloaded bot, dikecilkan, phir ditanam ke taur par data URI
// (sandbox WhatsApp memblokir tasveer se internet).
async function imageUri(url, width = 120, quality = 70) {
    try {
        const res = await fetch(String(url), { signal: AbortSignal.timeout(15000) })
        if (!res.ok) return ''

        let buf = Buffer.from(await res.arrayBuffer())

        try {
            const sharp = (await import('sharp')).default
            buf = await sharp(buf)
                .resize({ width, height: width, fit: 'cover' })
                .jpeg({ quality, mozjpeg: true })
                .toBuffer()
        } catch {
            if (buf.length > 60 * 1024) return '' // baghair sharp, Photo bada dilewati
        }

        return `data:image/jpeg;base64,${buf.toString('base64')}`
    } catch {
        return ''
    }
}

// Profile Photo user / group. Khali agar nahi maujood hai ya privasi.
async function avatarUri(sock, jid) {
    try {
        const url = await sock.profilePictureUrl(jid, 'image')
        return url ? await imageUri(url, 120) : ''
    } catch {
        return ''
    }
}


let handler = async (m, { sock, isOwner, reply }) => {
    await runCard({
        sock, m, reply,
        file: 'profile.html',
        title: 'Profile Card',
        emoji: '🪪',
        build: async () => {
            // target: shakhs jo mein-mention / mein-reply, agar nahi maujood hai = diri khud
            const target = m.mentionedJid?.[0] || m.quoted?.sender || m.sender
            const self = target === m.sender
            const pn = await toPN(sock, target)
            const u = rpgStore().users[pn]

            if (!u) throw new Error('Data user abhi nahi maujood hai. Istemal karein kuch command bot pehle ya.')

            const level = Math.max(0, Number(u.level) || 0)
            const range = xpRange(level)
            const cur = Math.max(0, (Number(u.exp) || 0) - range.min)
            const need = Math.max(1, range.xp)
            const pct = Math.min(100, Math.round((cur / need) * 100))

            // badge
            const rec = extraStore().badges[pn] || {}
            const got = rec.got || {}
            const badges = BADGES.map(b => ({ e: b.e, n: b.n, d: b.d, got: !!got[b.id] }))

            // premium
            const prem = findPremium([userOf(pn)])
            const premium = prem
                ? { on: true, left: formatRemaining(prem[1].until) }
                : { on: false, left: '' }

            const clan = clanOf(pn)

            return {
                name: u.name || m.pushName || 'No Name',
                number: String(pn).split('@')[0],
                avatar: await avatarUri(sock, target),
                access: self && isOwner ? 'Owner' : premium.on ? 'Premium' : 'Free',
                rank: rankOf(level),
                role: u.role || 'Newbie',
                level,
                exp: fmtNum(u.exp),
                expCur: fmtNum(cur),
                expNeed: fmtNum(need),
                expPct: pct,
                limit: self && isOwner || premium.on ? '∞' : fmtNum(u.limit),
                money: fmtNum(u.money),
                bank: fmtNum(u.bank),
                health: `${Math.floor(u.health ?? 100)}/${u.maxhealth ?? 100}`,
                registered: !!u.registered,
                clan: clan?.name || '-',
                premium,
                cmd: rec.cmd || 0,
                streak: rec.streak || 0,
                days: rec.days || 0,
                badgeGot: badges.filter(b => b.got).length,
                badges
            }
        }
    })
}

handler.command = ['profilx']
handler.help = ['profilx']
handler.tags = ['rich']

export default handler
