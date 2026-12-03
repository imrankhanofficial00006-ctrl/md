// cr: Abdul MD
import { spawn } from 'child_process'
import { isType, mediaNode } from '../../lib/core/system.js'

// Gabungan: send + sendvn
//   .send 628xxx|Salam bang -> bhejein paigham text
//   .send vn 628xxx|https://a.mp3     -> bhejein VN se link   (alias purana: .sendvn)
//   .send vn 628xxx  (reply audio)    -> bhejein VN se audio jo di-reply
//   .send 628xxx (reply audio) -> automatic bhejein ke taur par VN
const MEDIA_TYPES = ['audioMessage', 'videoMessage']

// ───────── Convert ke opus ─────────
function toOpus(input) {
    return new Promise((resolve, reject) => {
        const ff = spawn('ffmpeg', [
            '-v', 'error', '-i', 'pipe:0', '-vn',
            '-c:a', 'libopus', '-b:a', '64k', '-ac', '1', '-ar', '48000',
            '-f', 'ogg', 'pipe:1'
        ])

        const out = []
        let err = ''

        ff.stdout.on('data', d => out.push(d))
        ff.stderr.on('data', d => { err += d })
        ff.on('error', reject)
        ff.on('close', code => {
            const buf = Buffer.concat(out)
            if (code === 0 && buf.length) resolve(buf)
            else reject(new Error(err.trim() || `ffmpeg exit ${code}`))
        })

        ff.stdin.on('error', () => {})
        ff.stdin.end(input)
    })
}

async function sendVN(sock, jid, source) {
    try {
        const opus = await toOpus(source)
        await sock.sendMessage(jid, { audio: opus, mimetype: 'audio/ogg; codecs=opus', ptt: true })
    } catch (e) {
        console.error('[SEND] Convert VN nakaam, bhejein ke taur par audio normal:', e.message)
        await sock.sendMessage(jid, { audio: source, mimetype: 'audio/mpeg', ptt: false })
    }
}

// ───────── target: number / JID ─────────
function toJid(target) {
    if (target.endsWith('@g.us') || target.endsWith('@s.whatsapp.net')) return target
    const number = target.replace(/[^0-9]/g, '')
    return number ? number + '@s.whatsapp.net' : null
}

async function checkExists(sock, jid) {
    if (!jid.endsWith('@s.whatsapp.net')) return true
    const check = await sock.onWhatsApp(jid)
    return !!check?.[0]?.exists
}

// ───────── plugin ─────────
let handler = async (m, { sock, text, reply, prefix, command }) => {
    let input = String(text || '').trim()

    // mode: eksplisit ke zariye `vn` / alias .sendvn, ya automatic agar reply audio baghair paigham
    let vn = command === 'sendvn'
    if (/^vn(\s|$)/i.test(input)) {
        vn = true
        input = input.replace(/^vn\s*/i, '')
    }

    const quotedType = MEDIA_TYPES.find(t => isType(m, t))
    if (!vn && quotedType && input && !input.includes('|')) vn = true

    if (!input) {
        return reply(
            `*Send (owner)*\n` +
            `• ${prefix}send 628xxx|Salam bang → bhejein text\n` +
            `• ${prefix}send vn 628xxx|https://link-audio.mp3  → bhejein VN se link\n` +
            `• Reply audio + ${prefix}send 628xxx  → bhejein VN`
        )
    }

    const [rawTarget, ...rest] = input.split('|')
    const content = rest.join('|').trim()
    const target = rawTarget.trim()

    if (!target) return reply('Number/JID ghalat hai.')

    const jid = toJid(target)
    if (!jid) return reply('Number ghalat hai.')

    try {
        if (!(await checkExists(sock, jid))) {
            return reply('Number wo nahi Registered mein WhatsApp.')
        }

        // ── bhejein text ──
        if (!vn) {
            if (!content) return reply('Message ijazat nahi hai empty.\nExample: ' + prefix + 'send 628xxx|Salam bang')
            await sock.sendMessage(jid, { text: content })
            return reply(`Kamyab bhej raha paigham ke:\n${jid}`)
        }

        // ── bhejein VN ──
        let source
        if (/^https?:\/\//i.test(content)) {
            const res = await fetch(content)
            if (!res.ok) return reply(`Download audio nakaam (${res.status}).`)
            source = Buffer.from(await res.arrayBuffer())
        } else {
            if (!quotedType) return reply('Bhejein link audio baad Sign |, ya reply ek audio.')
            source = await mediaNode(m, quotedType).download()
        }

        if (!source?.length) return reply('Audio khali ya nakaam downloaded.')

        await sendVN(sock, jid, source)
        return reply(`Kamyab bhej raha VN ke:\n${jid}`)
    } catch (e) {
        console.error(e)
        return reply(`Bhejne mein nakami hui ${vn ? 'VN' : 'Message'}.\n\n${e.message}`)
    }
}

handler.command = ['send', 'sendvn']
handler.hide = ['sendvn']
handler.help = ['send <nomor>|<pesan>', 'send vn <nomor>|<link>']
handler.tags = ['owner']
handler.owner = true

export default handler
