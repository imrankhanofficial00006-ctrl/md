// cr: Abdul MD
// plugins/owner/promosi.js
// Auto Promo Group mein khaas (default har 20 minute), Display tasveer + text
// (baghair Button).
//
// Command (owner):
//   .promosi on | off            on karein / band karein
//   .promosi addgrup [idgrup] add karein group (baghair id = group jagah command bheja gaya)
//   .promosi delgrup [idgrup]    delete karein group
//   .promosi list                dekhein status + list group
//   .promosi interval <minute> tabdeel karein pause (Min 5 minute)
//   .promosi set <text> tabdeel karein fill karein Promo (empty karein: .promosi set reset)
//   .promosi link <url>          tabdeel karein link
//   .promosi label <text>       tabdeel karein label link
//   .promosi test bhejein abhi ke sab group Registered
//
// Mandatory: add karein 1 Row mein index.js, exact baad `currentSock = sock`:
//   global.sock = sock

import { primaryPrefix } from '../../lib/engine/plugins.js'

const DEFAULTS = {
    on: false,
    interval: 20, // minute
    groups: [],
    text: '',
    link: 'https://whatsapp.com/channel/0029Vb7JOvhEwEjnQgO8Ui3d',
    button: 'information',
    lastRun: 0
}

const MIN_INTERVAL = 5
const TICK = 30 * 1000
const sleep = (ms) => new Promise(r => setTimeout(r, ms))

// ───────── config (save hota hai mein global.kdb taake awet baad restart) ─────────
const getCfg = () => ({ ...DEFAULTS, ...(global.kdb?.promosi || {}) })

// global.kdb hai Proxy: zaroori hai mein-assign repeat agar Saved file mein
const saveCfg = (patch) => {
    global.kdb.promosi = { ...getCfg(), ...patch }
}

// ───────── fill karein paigham (gaya info.js) ─────────
function buildMessage(cfg) {
    const nama = global.namebot || 'Bot'
    const p = primaryPrefix() || '.'

    const body = `> *halow sab kuch, ${nama} Permission Promo yaa*`
    const footer = (cfg.text?.trim() || `
${nama} Ready help karein Needs aap.

Check karein Product jo Available ke zariye *${p}Product*, ya type karein *${p}menu* ke liye dekhein sab feature.

Ke liye maloomat Latest, update, aur promo baqi, meherbani kar ke visit Channel Official mein link neeche ye
`).trim()

    return { body, footer }
}

// Order trial: tasveer URL -> text normal. Link likha gaya mein end paigham (baghair Button).
async function sendPromo(sock, jid, cfg) {
    const { body, footer } = buildMessage(cfg)
    const text = [body, footer, `${cfg.button}: ${cfg.link}`].join('\n\n')

    if (global.kthumb?.utama) {
        try {
            return await sock.sendMessage(jid, { image: { url: global.kthumb.utama }, caption: text })
        } catch (e) {
            console.error('[PROMO] tasveer nakaam:', e.message)
        }
    }

    return sock.sendMessage(jid, { text })
}

async function broadcast(sock, cfg) {
    let ok = 0
    let fail = 0
    for (const jid of cfg.groups) {
        try {
            await sendPromo(sock, jid, cfg)
            ok++
        } catch (e) {
            fail++
            console.error(`[PROMO] nakaam bhejein ke ${jid}:`, e.message)
        }
        // pause Random deliver group taake nahi nazar aa raha hai jaise spam massal
        await sleep(5000 + Math.floor(Math.random() * 5000))
    }
    return { ok, fail }
}

// ───────── scheduler ─────────
// Check karein har 30 second, bhejein agar ho chuka ke zariye `interval` minute jab se lastRun.
// lastRun save hota hai mein db, toh Schedule aage barhein normal baad restart.
let running = false

async function tick() {
    if (running) return
    const cfg = getCfg()
    if (!cfg.on || !cfg.groups.length) return
    if (Date.now() - cfg.lastRun < cfg.interval * 60 * 1000) return

    const sock = global.sock
    if (!sock?.user) return

    running = true
    try {
        saveCfg({ lastRun: Date.now() })
        const { ok, fail } = await broadcast(sock, cfg)
        console.log(`[PROMO] Sent ${ok} group, nakaam ${fail}`)
    } catch (e) {
        console.error('[PROMO] tick error:', e.message)
    } finally {
        running = false
    }
}

// plugin mein-hot-reload: clean karein timer purana taake nahi dobel
if (global.__promosiTimer) clearInterval(global.__promosiTimer)
global.__promosiTimer = setInterval(tick, TICK)
global.__promosiTimer.unref?.()

// ───────── command ─────────
let handler = async (m, { sock, text, prefix, jid, reply }) => {
    const p = prefix || primaryPrefix() || '.'
    // pisahkan sub-command se isinya Baghair merusak Row naya (text Promo sakta hai multi-Row)
    const parsed = String(text || '').trim().match(/^(\S*)\s*([\s\S]*)$/)
    const sub = parsed?.[1] || ''
    const value = (parsed?.[2] || '').trim()
    const cfg = getCfg()

    switch (sub.toLowerCase()) {
        case 'on': {
            if (!cfg.groups.length) return reply(`Abhi nahi maujood hai group. Add karein pehle ke sath *${p}Promo addgrup*`)
            saveCfg({ on: true, lastRun: 0 })
            return reply(`Auto Promo *on*. Bheja gaya har *${cfg.interval} minute* ke *${cfg.groups.length}* group (kiriman pehla mein ±30 second).`)
        }

        case 'off': {
            saveCfg({ on: false })
            return reply('Auto Promo *turned OFF*.')
        }

        case 'addgrup': {
            const target = value || (m.isGroup ? jid : '')
            if (!target.endsWith('@g.us')) return reply(`Bhejein command ye di mein group, ya istemal karein id group:\n${p}Promo addgrup 1203xxxxxxxx@g.us\n\n(id group sakta hai dekha gaya ke sath *${p}idgrup*)`)
            if (cfg.groups.includes(target)) return reply('Group wo ho chuka maujood hai di list.')
            saveCfg({ groups: [...cfg.groups, target] })
            return reply(`Group shamil kiya gaya. Total: *${cfg.groups.length + 1}* group.`)
        }

        case 'delgrup': {
            const target = value || (m.isGroup ? jid : '')
            if (!cfg.groups.includes(target)) return reply('Group wo nahi maujood hai di list.')
            saveCfg({ groups: cfg.groups.filter(g => g !== target) })
            return reply('Group delete kiya gaya se list Promo.')
        }

        case 'interval': {
            const minutes = parseInt(value)
            if (!minutes || minutes < MIN_INTERVAL) return reply(`Fill karein number minute, Min *${MIN_INTERVAL}*.\nMisaal: ${p}Promo interval 20`)
            saveCfg({ interval: minutes })
            return reply(`Pause Promo tabdeel kiya gaya toh *${minutes} minute*.`)
        }

        case 'set': {
            if (!value) return reply(`Teksnya abhi nahi filled.\nMisaal: ${p}Promo set Salam sab! Maujood hai promo din ye...\n\nReset ke text default: ${p}Promo set reset`)
            saveCfg({ text: value.toLowerCase() === 'reset' ? '' : value })
            return reply(value.toLowerCase() === 'reset' ? 'Text Promo returned ke default.' : 'Text Promo updated.')
        }

        case 'link': {
            if (!/^https?:\/\//i.test(value)) return reply(`Fill karein link jo valid.\nMisaal: ${p}Promo link `)
            saveCfg({ link: value })
            return reply('Link updated.')
        }

        case 'label':
        case 'tombol': {
            if (!value) return reply(`Fill karein label link-.\nMisaal: ${p}Promo label visit Channel`)
            saveCfg({ button: value.slice(0, 25) })
            return reply('Label link updated.')
        }

        case 'test': {
            if (!cfg.groups.length) return reply(`Abhi nahi maujood hai group. Add karein pehle ke sath *${p}Promo addgrup*`)
            await reply(`Bhej raha Promo ke ${cfg.groups.length} group...`)
            const { ok, fail } = await broadcast(sock, cfg)
            return reply(`Khatam. Kamyab: *${ok}*, nakaam: *${fail}*`)
        }

        case 'list': {
            const lines = []
            for (const [i, g] of cfg.groups.entries()) {
                const meta = await sock.groupMetadata(g).catch(() => null)
                lines.push(`${i + 1}. ${meta?.subject || '(nahi kar sakte read kiya gaya)'}\n   ${g}`)
            }
            return reply(
                `╭─▣「 *AUTO PROMO* 」▣─╮\n` +
                `│ Status : *${cfg.on ? 'Active' : 'Inactive'}*\n` +
                `│ Pause : *${cfg.interval} minute*\n` +
                `│ Button : *${cfg.button}*\n` +
                `│ Link   : ${cfg.link}\n` +
                `│ Text   : ${cfg.text ? 'kustom' : 'default'}\n` +
                `╰─────────────➤\n\n` +
                (lines.length ? `List group:\n${lines.join('\n')}` : 'Abhi maujood nahi hai Group Registered.')
            )
        }

        default:
            return reply(
                `*AUTO PROMO*\n\n` +
                `${p}Promo on / off\n` +
                `${p}Promo addgrup [idgrup]\n` +
                `${p}Promo delgrup [idgrup]\n` +
                `${p}Promo list\n` +
                `${p}Promo interval <minute>\n` +
                `${p}Promo set <text>\n` +
                `${p}Promo link <url>\n` +
                `${p}Promo label <text>\n` +
                `${p}Promo test`
            )
    }
}

handler.command = ['promosi']
handler.tags = ['owner']
handler.owner = true

export default handler
