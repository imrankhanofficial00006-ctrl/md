// cr: Abdul MD
import fs from 'fs'
import path from 'path'
import { getMeta, isGroupAdmin, updateGroupSetting, formatGroupText } from '../../lib/platform/wa.js'

// .intro -> sab member sakta hai dekh raha hai intro group (text, ya Photo + text)
// .setintro   -> sirf admin group & owner:
//   .setintro <text> : badlein text sirf (Photo purana Fixed istemal hota hai)
// bhejein/reply karein PHOTO + .setintro <text>: badlein Photo (aur text agar filled)
// reply karein PHOTO + .setintro (baghair text): badlein Photo sirf
//   reply karein Paigham Text + .setintro       : jadikan paigham wo text intro
// Intro Saved PER Group mein global.kdb.groups[jid].intro = { text, image }.
// Text jo diset admin menggantikan tamam text (default sirf istemal hota hai agar group abhi nahi ke paas hai text).
// Photo save hota hai ke taur par file mein ./database/media/intro (nahi hai Bot mein.json taake nahi membengkak).

const DIR = './database/kernel/media/intro'
const MAX_TEXT = 8000
// limit Safe caption Photo mein WhatsApp; text zyada lamba bheja gaya ke taur par paigham Separate baad Photo
const MAX_CAPTION = 1000

// Text default maujood hai mein plugins/group/data/intro-default.txt (freely diedit, nahi zaroorat hai restart
// agar plugin mein-reload; file read kiya gaya har baar .intro dipanggil).
const DEFAULT_FILE = new URL('./data/intro-default.txt', import.meta.url)
const FALLBACK_TEXT = '📌 *INTRO @group*\n\nSalam @user 👋\nAbhi maujood nahi hai intro jo configured is Group mein.\n\nAdmin sakta mengaturnya ke sath .setintro <teks>'
const defaultText = () => {
    try { return fs.readFileSync(DEFAULT_FILE, 'utf-8').trim() || FALLBACK_TEXT } catch { return FALLBACK_TEXT }
}

const fileOf = (jid) => path.join(DIR, `${String(jid).replace(/[^a-z0-9-]/gi, '_')}.jpg`)
const getIntro = (jid) => global.kdb?.groups?.[jid]?.intro || {}

const hasImage = (intro) => !!intro.image && fs.existsSync(intro.image)

const removeImage = (intro) => {
    if (intro.image) fs.rm(intro.image, { force: true }, () => {})
}

async function render(sock, jid, sender, intro) {
    const meta = await getMeta(sock, jid).catch(() => null)
    const text = formatGroupText(intro.text || defaultText(), {
        user: `@${String(sender).split('@')[0]}`,
        group: meta?.subject || 'is Group',
        count: meta?.participants?.length || '-',
        desc: meta?.desc
    })
    return text
}

async function sendIntro(sock, m, jid, sender) {
    const intro = getIntro(jid)
    const text = await render(sock, jid, sender, intro)
    const mentions = [sender]
    if (hasImage(intro)) {
        const image = fs.readFileSync(intro.image)
        if (text.length <= MAX_CAPTION) return sock.sendMessage(jid, { image, caption: text, mentions }, { quoted: m })
        await sock.sendMessage(jid, { image }, { quoted: m })
        return sock.sendMessage(jid, { text, mentions })
    }
    return sock.sendMessage(jid, { text, mentions }, { quoted: m })
}

const isImage = (msg) => !!msg?.isMedia && msg.mtype === 'imageMessage'

let handler = async (m, { sock, text, command, prefix, jid, sender, isOwner, isAdmin, reply }) => {
    const p = prefix || '.'
    const raw = (text || '').trim()
    const sub = (raw.split(/\s+/)[0] || '').toLowerCase()

    // dekhein intro: sab member
    if (command === 'intro' && !raw) return sendIntro(sock, m, jid, sender)

    // is ke ilawa dekh raha hai intro, sab sirf owner & admin group
    if (!isOwner && !isAdmin) {
        isAdmin = await isGroupAdmin(sock, jid, sender, m.sender, m.key?.participant, m.key?.participantAlt, m.key?.participantPn)
    }
    if (!isOwner && !isAdmin) return reply(global.mess.admin)

    const intro = getIntro(jid)

    if (command === 'intro' && ['reset', 'delete karein', 'delete'].includes(sub)) {
        removeImage(intro)
        updateGroupSetting(jid, 'intro', { text: undefined, image: undefined })
        return reply('Intro group returned ke default (text aur Photo delete kiya gaya).')
    }
    if (command === 'intro' && ['hapusfoto', 'delfoto', 'nofoto', 'delimg'].includes(sub)) {
        if (!hasImage(intro)) return reply('Intro group ye abhi nahi use karta hai Photo.')
        removeImage(intro)
        updateGroupSetting(jid, 'intro', { image: undefined })
        return reply('Photo intro delete kiya gaya. Intro abhi sirf text.')
    }
    if (command === 'intro' && ['set', 'edit'].includes(sub)) {
        text = raw.slice(sub.length).trim()
    } else if (command === 'intro') {
        // .intro <sesuatu jo nahi hai subperintah> -> dikhayein madad
        return reply(help(p, intro))
    } else {
        text = raw
    }

    // ───── .setintro ─────
    const source = isImage(m) ? m : (isImage(m.quoted) ? m.quoted : null)
    let newText = (text || '').trim()

    // reply karein paigham text baghair fill karein -> istemal karein text paigham jo replied
    if (!newText && !source && m.quoted?.text) newText = m.quoted.text.trim()

    if (!newText && !source) return reply(help(p, intro))
    if (newText.length > MAX_TEXT) return reply(`Text intro bohot lamba hai (${newText.length}/${MAX_TEXT} karakter).`)

    const patch = {}
    if (newText) patch.text = newText

    if (source) {
        const buf = await source.download().catch(() => null)
        if (!buf?.length) return reply('Nakaam download kar raha fotonya. Koshish karein bhejein repeat fotonya.')
        fs.mkdirSync(DIR, { recursive: true })
        const file = fileOf(jid)
        fs.writeFileSync(file, buf)
        patch.image = file
    }

    updateGroupSetting(jid, 'intro', patch)

    const parts = []
    if (patch.text) parts.push('Text')
    if (patch.image) parts.push('Photo')
    await reply(`Intro group kamyab tabdeel kiya gaya (${parts.join(' + ')}). Ye hasilnya:`)
    return sendIntro(sock, m, jid, sender)
}

function help(p, intro) {
    return `╭─▣「 *INTRO Group* 」▣─╮
┃ ✦ Text : ${intro.text ? 'custom' : 'default'}
┃ ✦ Photo : ${hasImage(intro) ? 'maujood hai' : 'maujood nahi hai'}
╰─────────────➤

${p}intro → dekhein intro (sab member)

*Sirf admin ke liye hai group & owner:*
${p}setintro <text> → badlein text sirf
Bhejein / reply karein PHOTO ke sath ${p}setintro <text> → badlein Photo + text
Reply karein PHOTO ke sath ${p}setintro (baghair text) → badlein Photo sirf
Paigham ko reply karein text ke sath ${p}setintro → istemal karein paigham wo ke taur par text
${p}intro hapusfoto → delete karein Photo, toh text sirf
${p}intro reset → return karein ke default

Variable text: @user @group @count @desc`
}

handler.command = ['intro', 'setintro']
handler.tags = ['group']
handler.group = true

export default handler
