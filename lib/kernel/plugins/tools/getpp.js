// cr: Abdul MD
// Lein Profile Photo WhatsApp (sakta hai bohot shakhs sekaligus, bheja gaya ke taur par album)
//   .getpp @user1 @user2 ... -> Profile Photo sab jo mein-tag
//   .getpp (reply paigham) -> Profile Photo Sender paigham wo
//   .getpp -> Profile Photo aap khud
// Taruh di plugins/tools/getpp.js
import { toPN } from '../../lib/engine/plugins.js'

const MAX = 10
const num = (jid) => String(jid || '').split('@')[0]

// lein buffer Profile Photo; null agar nahi ke paas hai Photo / locked hai privasi
async function fetchPP(sock, jid) {
    const tries = [jid]
    try { const pn = await toPN(sock, jid); if (pn && pn !== jid) tries.push(pn) } catch {}
    for (const j of tries) {
        try {
            const url = await sock.profilePictureUrl(j, 'image')
            if (!url) continue
            const res = await fetch(url, { signal: AbortSignal.timeout(20000) })
            if (!res.ok) continue
            return Buffer.from(await res.arrayBuffer())
        } catch {}
    }
    return null
}

let handler = async (m, { sock, reply }) => {
    const chat = m.chat
    let targets = [...(m.mentionedJid || [])]
    if (!targets.length && m.quoted?.sender) targets.push(m.quoted.sender)
    if (!targets.length) targets.push(m.sender)
    targets = [...new Set(targets)]

    const over = targets.length > MAX
    if (over) targets = targets.slice(0, MAX)

    const results = await Promise.all(targets.map(async (jid) => ({ jid, buf: await fetchPP(sock, jid) })))
    const ok = results.filter(r => r.buf)
    const fail = results.filter(r => !r.buf)

    if (!ok.length) {
        return reply(`❌ Nahi maujood hai Profile Photo jo sakta hai taken (khali ya disembunyikan):\n${fail.map(f => '• @' + num(f.jid)).join('\n')}`)
    }

    const cap = (r) => `Profile Photo @${num(r.jid)}`
    const mentions = ok.map(r => r.jid)

    if (ok.length === 1) {
        await sock.sendMessage(chat, { image: ok[0].buf, caption: cap(ok[0]), mentions }, { quoted: m })
    } else {
        try {
            // album (kuch Photo digabung mein ek paigham)
            await sock.sendMessage(chat, {
                album: ok.map(r => ({ image: r.buf, caption: cap(r), mentions: [r.jid] }))
            }, { quoted: m })
        } catch (e) {
            console.error('[getpp] album nakaam, bhejein ek-ek:', e?.message || e)
            for (const r of ok) {
                await sock.sendMessage(chat, { image: r.buf, caption: cap(r), mentions: [r.jid] }, { quoted: m }).catch(() => {})
            }
        }
    }

    const notes = []
    if (fail.length) notes.push(`⚠️ Baghair Photo / disembunyikan: ${fail.map(f => '@' + num(f.jid)).join(', ')}`)
    if (over) notes.push(`ℹ️ Max ${MAX} shakhs bohot lein.`)
    if (notes.length) await sock.sendMessage(chat, { text: notes.join('\n'), mentions: fail.map(f => f.jid) }, { quoted: m })
}

handler.command = ['getpp']
handler.help = ['getpp @user1 @user2 ...']
handler.tags = ['tools']

export default handler
