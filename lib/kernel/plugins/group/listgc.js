// cr: Abdul MD
// Command custom per group, banaya gaya admin.
//
//   .addlistgc <naam> <text> text sirf (text ijazat kuch Row)
//   .addlistgc <naam> <text> + bhejein / reply PHOTO -> Photo ke sath text ke taur par caption
//   .addlistgc <naam> + reply paigham text -> fill karein taken se paigham jo mein-reply
//   .dellistgc <naam>               delete karein command
//   .listgc                         list command custom group ye (sab member sakta hai dekhein)
//
// Misaal: .addlistgc qawaneen Forbidden spam & Promo! -> member type karein .qawaneen, bot reply kar raha hai text wo
// Naam command jo ho chuka istemal hota hai feature bot nahi sakta hai istemal hota hai. Bana raha naam jo sama = menimpa.
import { pickImage } from '../../lib/core/file.js'
import {
    NAME_RE, MAX_ENTRIES, MAX_TEXT, MAX_IMAGE,
    normName, isBuiltinCommand, getList, setEntry, delEntry, writeImage
} from '../../lib/group/sosial.js'

let handler = async (m, { sock, jid, text = '', command, prefix, reply, example, isAdmin, isOwner }) => {
    const p = prefix || '.'
    const list = getList(jid)
    const names = Object.keys(list).sort()

    // ───── .listgc ─────
    if (command === 'listgc') {
        if (!names.length) {
            return reply(`Abhi nahi maujood hai command custom Group mein ye.\n\nAdmin sakta hai membuatnya:\n*${p}addlistgc qawaneen Text qawaneen group*`)
        }
        const rows = names.map((n, i) => `${i + 1}. *${p}${n}*${list[n].image ? ' 📷' : ''}`)
        return reply(`📋 *COMMAND CUSTOM Group* (${names.length})\n\n${rows.join('\n')}\n\n_📷 = maujood hai foto_`)
    }

    // add / del sirf admin group (ya Bot Owner)
    if (!isAdmin && !isOwner) return reply(global.mess?.admin || 'Ye Feature sirf Admin ke liye hai Group.')

    // ───── .dellistgc ─────
    if (command === 'dellistgc') {
        const name = normName(text.split(/\s+/)[0])
        if (!name) {
            return example(`rules${names.length ? `\n\nJo maujood hai: ${names.join(', ')}` : ''}`)
        }
        if (!delEntry(jid, name)) return reply(`Command *${p}${name}* nahi maujood hai Group mein ye. Check karein daftarnya ke sath *${p}listgc*.`)
        return reply(`🗑️ Command *${p}${name}* delete kiya gaya.`)
    }

    // ───── .addlistgc ─────
    const match = /^(\S+)\s*([\s\S]*)$/.exec(text.trim())
    if (!match) return example('rules Forbidden spam & Promo! (ijazat send karein / reply Photo)')

    const name = normName(match[1])
    let body = (match[2] || '').trim()

    if (!NAME_RE.test(name)) {
        return reply('Naam command sirf ijazat Letter, number, _ aur - (Max 30 Character). Misaal: *qawaneen*, *info-group*')
    }
    if (isBuiltinCommand(name)) {
        return reply(`Naam *${name}* ho chuka istemal hota hai feature bot. Istemal karein naam doosra, mis. *${name}grup*.`)
    }

    // text: se command, agar khali lein se paigham text jo mein-reply
    if (!body && m.quoted) body = String(m.quoted.text || m.quoted.body || '').trim()

    // Photo: bheja gaya saath command (caption) ya paigham Photo jo mein-reply
    const img = pickImage(m)
    if (!body && !img) {
        return example('rules Forbidden spam & Promo! (ijazat send karein / reply Photo)')
    }
    if (body.length > MAX_TEXT) return reply(`Text bohot lamba hai (${body.length} Character, Max ${MAX_TEXT}).`)
    if (!list[name] && names.length >= MAX_ENTRIES) {
        return reply(`Limit command custom per group ${MAX_ENTRIES}. Delete karein jo nahi used ke sath *${p}dellistgc <naam>*.`)
    }

    let imagePath = null
    if (img) {
        let buffer
        try { buffer = await img.download() } catch (e) { console.error('[addlistgc] download karein Photo nakaam:', e?.message || e) }
        if (!buffer?.length) return reply('Photo nakaam downloaded, koshish karein bhejein repeat.')
        if (buffer.length > MAX_IMAGE) return reply(`Photo bohot bada hai (Max ${Math.round(MAX_IMAGE / 1024 / 1024)} MB).`)
        try { imagePath = writeImage(jid, name, buffer, img.mime) } catch (e) {
            console.error('[addlistgc] save karein Photo nakaam:', e?.message || e)
            return reply('Photo nakaam save hota hai server par.')
        }
    }

    const { created } = setEntry(jid, name, { text: body, image: imagePath, by: m.sender })
    return reply(
        `✅ Command *${p}${name}* ${created ? 'created' : 'updated (fill karein purana change kiya ja sakta hai)'}.\n` +
        `Isi: ${imagePath ? 'Photo + Text' : 'Text'}\n\n` +
        `Koshish karein type karein *${p}${name}*`
    )
}

handler.help = ['listgc', 'addlistgc <nama> <teks>', 'dellistgc <nama>']
handler.tags = ['group']
handler.command = ['addlistgc', 'dellistgc']
handler.group = true

export default handler
