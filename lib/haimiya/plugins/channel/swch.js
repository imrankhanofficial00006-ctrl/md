// cr: Abdul MD
/**
 * © Kureza MD — Abdul MD V1
 * .swch — Status Channel WhatsApp (diadaptasi se Abdul MD)
 *
 * .swch Text -> status Text (Color Random)
 * .swch Text | Blue -> status Text Color Blue
 * send karein/reply Image ya video + .swch caption
 *   reply audio + .swch            -> voice note
 *   .swch <link/ID saluran> Text -> ke Channel doosra (default: global.swchConfig.idSaluran)
 * .swch check karein -> check karein Skill bot & Permission Channel
 *
 * Settings (settings.js → global.swchConfig) Fixed used: requireAdmin, postToFeed,
 * statusAttribution, resolveServerId, ackTimeoutMs, defaultBgColor, randomColor (false = use karein defaultBgColor).
 */
const cs = require('../../lib/channelstatus.cjs')

let handler = async (m, { KUREZA, isCreator, Reply, args, text, prefix, command, example }) => {
    if (!isCreator) return Reply(global.mess.owner)
    const conf = global.swchConfig || {}
    const defaultJid = conf.idSaluran || global.idSaluran || ''
    const rawArgs = String(text || '').trim()
    const first = (args[0] || '').toLowerCase()

    try {
        // ───────── .swch check karein ─────────
        if (first === 'cek' || first === 'check') {
            const cap = cs.capabilities(KUREZA)
            let t = null, izin = 'nahi checked'
            try {
                const ref = cs.parseRef(args[1]) || (defaultJid ? { type: 'jid', jid: defaultJid } : null)
                if (ref) t = await cs.metadata(KUREZA, ref)
                if (t && cap.canPost) {
                    const p = await cs.check(KUREZA, t.id)
                    izin = p?.error ? `nakaam check karein: ${p.error}` : p?.canPost ? 'ijazat' : 'ijazat nahi hai'
                }
            } catch (e) { izin = `gagal: ${cs.explain(e)}` }
            return Reply(
                `\`⌜ Check karein Status Channel ⌟\`\n` +
                `> ◦ Bhejein status : *${cap.status ? 'maujood hai' : 'MAUJOOD NAHI HAI'}*\n` +
                `> ◦ Check karein Permission status : *${cap.canPost ? 'maujood hai' : 'maujood nahi hai'}*\n` +
                `> ◦ Read karein metadata : *${cap.metadata ? 'maujood hai' : 'maujood nahi hai'}*\n` +
                `> ◦ Channel : *${t ? t.name : (defaultJid || 'abhi set nahi hua')}*\n` +
                (t ? `> ◦ Role bot : *${t.role ? t.role.toLowerCase() : 'nahi known'}*\n> ◦ Permission status : *${izin}*\n` : '') +
                `\n💡 ${cap.status ? 'Ready memposting status Channel.' : 'Update Package baileys taake status Channel sakta sent.'}`
            )
        }

        // ───────── tentukan Channel Destination ─────────
        let target = { id: defaultJid, name: conf.namaSaluran || defaultJid, role: '' }
        let body = rawArgs
        const ref = cs.parseRef(args[0])
        if (ref) {
            target = await cs.metadata(KUREZA, ref)
            body = args.slice(1).join(' ')
        } else if (!/@newsletter$/i.test(defaultJid)) {
            return Reply(
                `\`⌜ Target Channel Nahi Mila ⌟\`\n` +
                `> ◦ Info : *Set global.idSaluran settings.js mein ya sertakan link/ID Channel*\n` +
                `> ◦ Example : ${prefix + command} https://whatsapp.com/channel/xxxx Halo`
            )
        }

        // ───────── media / text ─────────
        const q = m.quoted ? m.quoted : m
        const mime = (q.msg || q).mimetype || ''
        const isImg = /image/.test(mime), isVid = /video/.test(mime), isAud = /audio/.test(mime)

        // broken "text | Color"
        let caption = '', colorName = ''
        for (const part of body.split('|').map((v) => v.trim()).filter(Boolean)) {
            if (!colorName && cs.COLORS[part.toLowerCase()] && caption) colorName = part.toLowerCase()
            else caption = caption ? `${caption} | ${part}` : part
        }
        if (!caption && m.quoted && !isImg && !isVid && !isAud) caption = m.quoted.text || m.quoted.caption || ''
        if (!caption && (isImg || isVid) && m.quoted) caption = m.quoted.caption || m.quoted.text || ''

        if (!mime && !caption) {
            return Reply(
                `\`⌜ Status Channel ⌟\`\n` +
                `> ◦ ${prefix}swch <text> → status text\n` +
                `> ◦ ${prefix}swch <text> | Blue → chunein Color\n` +
                `> ◦ Bhejein/reply tasveer ya video + ${prefix}swch <caption>\n` +
                `> ◦ Reply audio + ${prefix}swch → awaz note\n` +
                `> ◦ ${prefix}swch <link saluran> <text> → Channel doosra\n` +
                `> ◦ ${prefix}swch check karein → check karein Skill & Permission\n\n` +
                `🎨 Color: ${cs.colorNames().join(', ')}`
            )
        }
        if (!isImg && !isVid && !isAud && caption.length > 2000) return Reply('Text bohot lamba hai (Max 2000 Character).')

        // ───────── check karein Permission admin ─────────
        if (conf.requireAdmin !== false) {
            let role = target.role
            if (!role && /@newsletter$/i.test(target.id) && typeof KUREZA.newsletterMetadata === 'function') {
                try { role = (await cs.metadata(KUREZA, { type: 'jid', jid: target.id })).role } catch (e) {
                    if (/403|401|not-authorized|forbidden/i.test(String(e))) role = 'NOT_AUTHORIZED'
                }
            }
            if (role && !cs.isAdminRole(role)) {
                return Reply(
                    `\`⌜ Access Channel Rejected ⌟\`\n` +
                    `> ◦ Status : *Bot Nahi hai Admin Channel*\n` +
                    `> ◦ Channel : *${target.name}*\n` +
                    `> ◦ Target JID : *${target.id}*\n` +
                    `> ◦ Role Account Bot : *${role === 'NOT_AUTHORIZED' ? 'Subscriber / Guest' : role.toLowerCase()}*\n\n` +
                    `⚠️ Account bot *mandatory* dipromosikan ban gaya *Admin* ya *Owner* mein Channel wo.`
                )
            }
        }

        Reply(global.mess.wait)

        // ───────── susun payload ─────────
        let payload, feed, label
        if (isImg || isVid || isAud) {
            let buf
            try { buf = await q.download() } catch (e) { return Reply('Failed! Download nahi ho saka media. Try karein send karein repeat Image/videonya.') }
            if (isImg) { payload = { image: buf, caption }; feed = { image: buf, caption }; label = 'Image' }
            else if (isVid) { payload = { video: buf, caption }; feed = { video: buf, caption }; label = 'Video' }
            else {
                let vn = buf
                try { vn = await cs.toVN(buf) } catch (e) { console.warn('swch toVN:', e.message) }
                payload = { audio: vn }; feed = { audio: vn, mimetype: 'audio/ogg; codecs=opus', ptt: true }; label = 'Audio (voice note)'
            }
        } else {
            const useRandom = conf.randomColor !== false
            const bg = cs.pickColor(colorName, useRandom ? null : (conf.defaultBgColor || '#25D366'))
            payload = { text: caption, background: bg, backgroundColor: bg }
            feed = { text: caption }
            label = 'Text'
        }

        // ───────── bhejein status ─────────
        const opts = {
            statusAttribution: conf.statusAttribution ?? true,
            resolveServerId: conf.resolveServerId ?? true,
            ackTimeoutMs: conf.ackTimeoutMs || 15000
        }
        let res = null, statusSent = false, statusErr = null
        try { res = await cs.sendStatus(KUREZA, target.id, payload, opts); statusSent = true }
        catch (e) { statusErr = e; console.warn('swch status error:', e?.message || e) }

        // ───────── terbitkan bhi ke feed Channel ─────────
        let feedSent = false
        if (conf.postToFeed !== false) {
            try { await KUREZA.sendMessage(target.id, feed); feedSent = true }
            catch (e) { console.warn('swch feed post error:', e?.message || e) }
        }

        if (!statusSent && !feedSent) throw statusErr || new Error('Bhejne mein nakami hui ke status ya feed Channel.')

        const serverId = res?.newsletterStatusServerId || res?.newsletterStatusAck?.serverId || res?.serverId || res?.id || 'Sent'
        return Reply(
            `\`⌜ SWCH Kamyab ⌟\`\n` +
            `> ◦ Channel : *${target.name}*\n` +
            `> ◦ Target JID : *${target.id}*\n` +
            `> ◦ Story Channel : *${statusSent ? 'Sent' : 'Dilewati (' + cs.explain(statusErr) + ')'}*\n` +
            (statusSent ? `> ◦ Server ID : *${serverId}*\n` : '') +
            (feedSent ? `> ◦ Feed Channel : *Terbit (Seedha Appeared)*\n` : '') +
            `> ◦ Type Content : *${label}*` +
            (!isImg && !isVid && !isAud && statusSent ? `\n> ◦ Color : *${colorName || 'Random'}*` : '')
        )
    } catch (e) {
        console.error('swch error:', e)
        return Reply(`\`⌜ SWCH Nakaam ⌟\`\n> ◦ Error : *${cs.explain(e)}*`)
    }
}

handler.command = ['swch', 'upswch', 'statusch', 'statussaluran', 'postch', 'updatech']
handler.help = ['swch <teks> | warna']
handler.tags = ['channel']

module.exports = handler
