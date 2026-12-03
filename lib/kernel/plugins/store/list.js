// cr: Abdul MD
/**
 * Feature List (ala bot store)
 * .addlist <nama> | <isi> add karein EK list per Command (fill karein ijazat bhi se reply Message / Row neeche Name)
 * .setlist <nama> | <isi> change karein fill karein list
 * .dellist <nama> delete karein list
 * .list show karein list Name list + Button "Select karein List"
 * .list <nama> show karein fill karein list khaas
 * Data per chat/Group mein global.kdb.listChat[chatJid] = { <key>: { name, text, by, at } }
 */

import { saveDB } from '../../lib/core/system.js'

const PER_PAGE = 10
const MAX_NAME = 40

const keyOf = (s) => String(s || '').trim().toLowerCase().replace(/\s+/g, ' ')
const store = (chat) => {
    if (!global.kdb.listChat) global.kdb.listChat = {}
    if (!global.kdb.listChat[chat]) global.kdb.listChat[chat] = {}
    return global.kdb.listChat[chat]
}
const persist = () => { try { saveDB(global.kdb) } catch {} }

// "naam | fill karein" ya "naam\nfill karein" ya "naam" (fill karein se reply)
function parseInput(raw) {
    const t = String(raw || '').trim()
    if (!t) return { name: '', body: '' }
    const bar = t.indexOf('|')
    const nl = t.indexOf('\n')
    let cut = -1
    if (bar !== -1 && (nl === -1 || bar < nl)) cut = bar
    else if (nl !== -1) cut = nl
    if (cut === -1) return { name: t, body: '' }
    return { name: t.slice(0, cut).trim(), body: t.slice(cut + 1).trim() }
}

let handler = async (m, { sock, text, command, prefix, isOwner, isAdmin, reply }) => {
    const p = prefix || '.'
    const chat = m.chat
    const data = store(chat)
    const names = () => Object.values(data).sort((a, b) => a.name.localeCompare(b.name, 'id'))
    const canEdit = m.isGroup ? (isAdmin || isOwner) : isOwner

    // ───── .list / .list <naam> ─────
    if (command === 'list') {
        const q = keyOf(text)
        if (q) {
            const it = data[q]
            if (!it) return reply(`List *${text.trim()}* nahi mila.\nType karein *${p}list* ke liye dekh raha hai sab list.`)
            return reply(it.text ? it.text : `_List *${it.name}* abhi nahi maujood hai isinya._${canEdit ? `\nFill karein ke sath: ${p}setlist ${it.name} | fill karein` : ''}`)
        }

        const all = names()
        if (!all.length) {
            return reply(`Abhi nahi maujood hai list.${canEdit ? `\nAdd karein ke sath: *${p}addlist Name | fill karein*` : ''}`)
        }

        const body =
            `haiii @${m.sender.split('@')[0]} ♡\n` +
            `▸ list\n\n` +
            `┌──────── ⌗ ────────\n` +
            all.map(i => `│ ⌘ ${i.name.toUpperCase()}`).join('\n') +
            `\n└──────── ⌗ ────────\n\n` +
            `note: type karein *${p}list <naam>* ya press karein Button neeche ke liye dekh raha hai isinya.`

        await sock.sendMessage(chat, { text: body, mentions: [m.sender] }, { quoted: m })

        const sections = []
        for (let i = 0; i < all.length; i += PER_PAGE) {
            const part = all.slice(i, i + PER_PAGE)
            sections.push({
                title: `List ${i + 1} - ${i + part.length}`,
                rows: part.map(it => ({
                    title: it.name,
                    description: `Dekhein fill karein list ${it.name}`,
                    id: `${p}list ${it.name}`
                }))
            })
        }
        try {
            return await sock.sendButtons(chat, {
                text: 'Ketuk Button neeche ke liye select kar raha hai list',
                footer: global.namebot || 'Bot',
                buttons: [{ type: 'list', text: 'Chunein List', sections }]
            }, { quoted: m })
        } catch {
            return // list text ho chuka Sent upar
        }
    }

    // ───── command kelola (admin group / owner) ─────
    if (!canEdit) return reply(m.isGroup ? 'Sirf Group Admin jo sakta mengelola list.' : 'Chat mein Private sirf owner jo sakta mengelola list.')

    const quotedText = m.quoted?.text || m.quoted?.body || ''
    const { name, body } = parseInput(text)
    const key = keyOf(name)

    if (command === 'addlist') {
        if (!key) return reply(`Format:\n*${p}addlist naam | fill karein*\n\nMisaal:\n${p}addlist amprem | fill karein list amprem\n${p}addlist Jualan Panel | fill karein\n\nSakta bhi reply paigham: ${p}addlist naam\nBaghair fill karein pun ijazat, isinya configured baad mein ke zariye *${p}setlist*.`)
        if (name.length > MAX_NAME) return reply(`Naam list Max ${MAX_NAME} karakter.`)
        if (data[key]) return reply(`List *${name}* ho chuka maujood hai. Istemal karein *${p}setlist ${name} | fill karein* ke liye change isinya.`)
        data[key] = { name, text: body || quotedText || '', by: m.sender, at: Date.now() }
        persist()
        const all = names()
        return reply(`✅ List *${name}* shamil kiya gaya.\n\n*list:*\n${all.map(i => i.name).join('\n')}`)
    }

    if (command === 'setlist') {
        if (!key) return reply(`Format: *${p}setlist naam | fill karein* (ya reply paigham)`)
        if (!data[key]) return reply(`List *${name}* abhi nahi maujood hai. Banayein pehle ke sath *${p}addlist ${name}*.`)
        const isi = body || quotedText
        if (!isi) return reply(`Isinya khali. Likhein baad Sign | ya reply paigham.`)
        data[key].text = isi
        data[key].at = Date.now()
        persist()
        return reply(`✅ Fill karein list *${data[key].name}* updated.`)
    }

    if (command === 'dellist') {
        const k = keyOf(text)
        if (!k) return reply(`Format: *${p}dellist naam*`)
        if (!data[k]) return reply(`List *${text.trim()}* nahi mila.`)
        const nm = data[k].name
        delete data[k]
        persist()
        const all = names()
        return reply(`🗑 List *${nm}* delete kiya gaya.\n\n*list:*\n${all.length ? all.map(i => i.name).join('\n') : '(kosong)'}`)
    }
}

handler.command = ['list', 'addlist', 'setlist', 'dellist']
handler.tags = ['store']
handler.help = ['list', 'addlist', 'setlist', 'dellist']

export default handler
