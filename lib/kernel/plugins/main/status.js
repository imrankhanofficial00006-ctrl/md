// cr: Abdul MD
import { countCommands } from '../../lib/engine/plugins.js'
import { runtime, formatBytes, percentOf, usageBar, antiban } from '../../lib/core/system.js'

const HOUR = 3_600_000
const MAX_SAMPLES = 6000

// data save hota hai mein global taake nahi missing waqt plugin mein-hot-reload
const S = (global.__botStatus ??= {
    since: Date.now(),
    total: 0,
    light: 0,
    failed: 0,
    samples: [],      // { t, jid, ms }
    lastError: null,
    reconnects: 0
})

function record(jid, ms, ok, light) {
    if (!ok) {
        S.failed++
        return
    }
    if (light) {
        S.light++
        return
    }
    S.total++
    S.samples.push({ t: Date.now(), jid, ms })
    if (S.samples.length > MAX_SAMPLES) S.samples.splice(0, S.samples.length - MAX_SAMPLES)
}

function isLight(sock, jid, content) {
    let self = ''
    try { self = sock.decodeJid(sock.user?.id) } catch {}
    return jid === self || jid === 'status@broadcast' || !!(content && (content.edit || content.delete || content.react))
}

function install(sock) {
    if (!sock || sock.__statusWrapped || typeof sock.sendMessage !== 'function') return
    sock.__statusWrapped = true
    S.reconnects++
    const orig = sock.sendMessage
    sock.sendMessage = async function (jid, content, options) {
        const t0 = Date.now()
        const light = isLight(sock, jid, content)
        try {
            const res = await orig.call(this, jid, content, options)
            record(jid, Date.now() - t0, true, light)
            return res
        } catch (e) {
            S.lastError = { t: Date.now(), msg: String(e?.message || e).slice(0, 80) }
            record(jid, Date.now() - t0, false, light)
            throw e
        }
    }
}

// pantau global.sock: har maujood hai socket naya (reconnect), install karein penghitung dobara
if (global.__botStatusTimer) clearInterval(global.__botStatusTimer)
global.__botStatusTimer = setInterval(() => {
    try { install(global.sock) } catch {}
}, 3000)
global.__botStatusTimer.unref?.()
try { install(global.sock) } catch {}

// ───────── helper Display ─────────

const ago = (ms) => {
    const s = Math.max(0, Math.round(ms / 1000))
    if (s < 60) return `${s} dtk phir`
    if (s < 3600) return `${Math.floor(s / 60)} mnt phir`
    return `${Math.floor(s / 3600)} ghanta phir`
}

const countSince = (ms, now) => {
    let n = 0
    for (let i = S.samples.length - 1; i >= 0; i--) {
        if (now - S.samples[i].t > ms) break
        n++
    }
    return n
}

function statusText(sock) {
    const now = Date.now()
    // buang data zyada boodha se 1 ghanta
    while (S.samples.length && now - S.samples[0].t > HOUR) S.samples.shift()

    const ab = antiban()
    const m1 = countSince(60_000, now)
    const m5 = countSince(300_000, now)
    const m60 = S.samples.length

    // chat jo dikirimi mein 1 minute aakhri
    const perChat = new Map()
    for (let i = S.samples.length - 1; i >= 0; i--) {
        const x = S.samples[i]
        if (now - x.t > 60_000) break
        perChat.set(x.jid, (perChat.get(x.jid) || 0) + 1)
    }
    const busiest = Math.max(0, ...perChat.values())

    // average waqt bhejein (Included pause antrean) se 20 paigham aakhri
    const last = S.samples.slice(-20)
    const avgMs = last.length ? Math.round(last.reduce((a, b) => a + b.ms, 0) / last.length) : 0
    const lastSent = S.samples.length ? ago(now - S.samples[S.samples.length - 1].t) : '-'

    const limitPct = percentOf(m1, ab.perMinute)
    const chatPct = percentOf(busiest, ab.perChatPerMinute)
    const level = Math.max(limitPct, chatPct)
    const risk = level >= 90 ? '🔴 Taqreeban kena Limit' : level >= 60 ? '🟡 Sirf busy' : '🟢 Safe'

    const mem = process.memoryUsage()
    const heapPct = percentOf(mem.heapUsed, mem.heapTotal)

    let commands = 0
    try { commands = countCommands() } catch {}

    const platforms = Object.entries(global.platforms || {}).filter(([, v]) => v).map(([k]) => k).join(', ') || '-'
    const connected = !!sock?.user?.id
    const number = connected ? String(sock.decodeJid(sock.user.id)).split('@')[0] : '-'
    const mode = `WA ${global.isPublic?.('whatsapp') ? 'Public' : 'Self'} | TG ${global.isPublic?.('telegram') ? 'Public' : 'Self'}`

    let out =
        `╭━━━〔 *BOT STATUS* 〕━━━⬣\n` +
        `┃ ✦ Condition : ${risk}\n` +
        `╰━━━━━━━━━━━━━━━━⬣\n\n` +
        `╭─▣「 *CONNECTION* 」▣─╮\n` +
        `│ ✦ Status : ${connected ? 'Connected' : 'Disconnected'}\n` +
        `│ ✦ Number : ${number}\n` +
        `│ ✦ Mode : ${mode}\n` +
        `│ ✦ Platform : ${platforms}\n` +
        `│ ✦ Uptime : ${runtime(process.uptime())}\n` +
        `│ ✦ Sambung repeat : ${Math.max(0, S.reconnects - 1)}x\n` +
        `╰─➤\n\n` +
        `╭─▣「 *Paigham Bahir niklein* 」▣─╮\n` +
        `│ ✦ 1 minute : ${m1} / ${ab.perMinute}\n` +
        `│   ${usageBar(limitPct)}\n` +
        `│ ✦ Chat tersibuk : ${busiest} / ${ab.perChatPerMinute} per minute\n` +
        `│   ${usageBar(chatPct)}\n` +
        `│ ✦ 5 minute : ${m5}\n` +
        `│ ✦ 1 ghanta : ${m60}\n` +
        `│ ✦ Total jab se start : ${S.total}\n` +
        `│ ✦ Paigham halka : ${S.light}\n` +
        `│ ✦ Nakaam bhejein : ${S.failed}\n` +
        `│ ✦ Aakhri bhejein : ${lastSent}\n` +
        `│ ✦ Average bhejein : ${avgMs} ms\n` +
        `╰─➤\n\n` +
        `╭─▣「 *ANTI-BAN* 」▣─╮\n` +
        `│ ✦ Pause deliver paigham : ${ab.minDelayMs}-${ab.maxDelayMs} ms\n` +
        `│ ✦ Limit total : ${ab.perMinute} / menit\n` +
        `│ ✦ Limit per chat : ${ab.perChatPerMinute} / menit\n` +
        `╰─➤\n\n` +
        `╭─▣「 *RESOURCE* 」▣─╮\n` +
        `│ ✦ RAM Process : ${formatBytes(mem.rss)}\n` +
        `│ ✦ Heap : ${formatBytes(mem.heapUsed)} / ${formatBytes(mem.heapTotal)}\n` +
        `│   ${usageBar(heapPct)}\n` +
        `│ ✦ Command on : ${commands}\n` +
        `╰─➤`

    if (S.lastError) out += `\n\n⚠️ Error bhejein aakhri (${ago(now - S.lastError.t)}):\n${S.lastError.msg}`
    if (level >= 90) out += `\n\n_Trafik bahir niklein mendekati limit. Kam karein command beruntun ya raise karein pause mein global.antiban._`
    return out
}

let handler = async (m, { sock, reply }) => {
    try {
        install(sock)
        await reply(statusText(sock))
    } catch (e) {
        await reply(`❌ Nakaam read karta hai status: ${e.message}`)
    }
}

handler.command = ['status']
handler.hide = ['botstatus']
handler.help = ['status']
handler.tags = ['main']
handler.owner = true

export default handler
