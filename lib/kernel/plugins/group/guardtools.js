// cr: Abdul MD
import { getMeta, resolveTargets, botIsAdmin, waError, updateGroupSetting } from '../../lib/platform/wa.js'
import { memberIds } from '../../lib/core/data.js'
import {
    addEntry, delEntry, listEntries, applyPreset, PRESETS, saveBackup, restoreBackup, dashboard, parseHM, fmtHM, installGuardPlus
} from '../../lib/group/guardplus.js'

// Command pendukung penjaga & setting group (sirf admin):
//   .gsetting                          dasbor sab settings group
//   .preset ketat|ho raha|longgar|off Package Security bohot click karein
//   .trusted add|del|list @user        member tepercaya (dikecualikan se sab penjaga)
//   .blmember add|del|list @user       blacklist: automatic nikala gaya waqt join
//   .hukuman on|off|mute <warn-ke> <minute> Penalty bertingkat: warn -> mute -> kick
//   .jadwalgc kholein 06:00 band karein 22:00 Schedule kholein/band karein group Daily (WIB)
//   .gsetbackup / .gsetrestore [code] save karein, pulihkan, ya copy karein setting Group mein doosra
//   .autoclear on|off|<second>          delete karein automatic paigham welcome/goodbye/promote/demote bot

installGuardPlus()

const num = (j) => String(j || '').split('@')[0].split(':')[0]
const ON = ['on', 'aktif']
const OFF = ['off', 'Dead', 'nonaktif']

let handler = async (m, ctx) => {
    const { sock, text = '', command, jid, prefix, reply, example } = ctx
    const p = prefix || '.'
    const raw = text.trim()
    const sub = (raw.split(/\s+/)[0] || '').toLowerCase()
    const value = raw.slice(sub.length).trim()
    const g = () => global.kdb.groups?.[jid] || {}

    try {
        // ───────── dasbor ─────────
        if (command === 'gsetting') return reply(await dashboard(sock, jid, p))

        // ───────── preset ─────────
        if (command === 'preset') {
            if (sub === 'off' || PRESETS[sub]) {
                applyPreset(jid, sub)
                const meta = await getMeta(sock, jid, true).catch(() => null)
                const warn = meta && !botIsAdmin(sock, meta) ? '\n\n⚠️ Bot abhi nahi toh admin, penjaga nahi kar sakte delete kar raha hai Message / removing member.' : ''
                return reply(sub === 'off'
                    ? '🛡️ Tamam penjaga proteksi turned OFF.'
                    : `🛡️ Preset *${sub}* applied.\n${Object.keys(PRESETS[sub]).join(', ')}\n+ Penalty bertingkat (mute mein warn ke-2, kick mein limit warn).\n\nDekhein hasilnya: ${p}gsetting${warn}`)
            }
            return reply(`🛡️ *PRESET SECURITY*\n${p}preset longgar → antilink, antitoxic, antivirtex\n${p}preset ho raha → + antispam, antiphishing, antiswgc\n${p}preset ketat → + antilink sab, forward, tag massal, Promo, bot doosra, anti-raid, tag status\n${p}preset off → band karein sab penjaga\n\n_Fitur jaise antimedia, slowmode, antiasing, antipromote nahi disentuh preset._`)
        }

        // ───────── trusted & blacklist ─────────
        if (command === 'trusted' || command === 'blmember') {
            const field = command === 'trusted' ? 'trusted' : 'blacklist'
            const title = command === 'trusted' ? 'TRUSTED' : 'BLACKLIST'
            if (sub === 'list') {
                const rows = listEntries(jid, field)
                if (!rows.length) return reply(`${title} khali.`)
                return reply(`*▢ ${title}* (${rows.length})\n${rows.map(e => `-▢ @${num(e.jid || e.ids[0])}${e.reason ? ` (${e.reason})` : ''}`).join('\n')}`, { mentions: rows.map(e => e.jid).filter(Boolean) })
            }
            if (!['add', 'del'].includes(sub)) {
                return reply(command === 'trusted'
                    ? `⭐ *TRUSTED*\nMember tepercaya dikecualikan se sab penjaga (antilink, antispam, wagera).\n\n${p}trusted add @user\n${p}trusted del @user\n${p}trusted list`
                    : `🚫 *BLACKLIST MEMBER*\nMember di list ye automatic nikala gaya waqt dakhil hon group.\n\n${p}blmember add @user [Reason]\n${p}blmember del @user\n${p}blmember list`)
            }
            const meta = await getMeta(sock, jid, true)
            const found = resolveTargets(m, value, meta)
            const nums = (value.match(/\d{8,15}/g) || []).map(n => n.replace(/^0/, '62'))
            if (!found.length && !nums.length) return example(`${sub} @user (ya reply pesannya)`)

            const reason = value.replace(/@\d+/g, '').replace(/\d{8,15}/g, '').trim().slice(0, 60)
            const lines = [], mentions = []
            const targets = found.map(t => ({ ids: memberIds(t), jid: t.id, admin: !!t.admin }))
            for (const n of nums) if (!targets.some(t => t.ids.includes(n))) targets.push({ ids: [n], jid: `${n}@s.whatsapp.net`, admin: false })

            for (const t of targets) {
                mentions.push(t.jid)
                const tag = `@${num(t.jid)}`
                if (sub === 'del') {
                    lines.push(`-▢ ${tag} ${delEntry(jid, field, t.ids) ? 'deleted se list' : 'maujood nahi hai mein list'}`)
                    continue
                }
                if (field === 'blacklist' && t.admin) { lines.push(`-▢ ${tag} (admin) dilewati`); continue }
                addEntry(jid, field, t.ids, t.jid, reason ? { reason } : {})
                let extra = ''
                if (field === 'blacklist' && found.some(f => f.id === t.jid)) {
                    if (botIsAdmin(sock, meta)) {
                        const ok = await sock.groupParticipantsUpdate(jid, [t.jid], 'remove').then(() => true).catch(() => false)
                        extra = ok ? ' aur removed' : ' (Failed removed)'
                    } else extra = ' (bot abhi nahi admin, nahi kar sakte removing)'
                }
                lines.push(`-▢ ${tag} added${extra}`)
            }
            return reply(lines.join('\n'), { mentions })
        }

        // ───────── Penalty bertingkat ─────────
        if (command === 'hukuman') {
            const cfg = g().hukuman || {}
            if (ON.includes(sub)) { updateGroupSetting(jid, 'Penalty', { on: true, muteAt: cfg.muteAt || 2, muteMin: cfg.muteMin || 10 }); return reply(`Penalty bertingkat *ON*.\nPelanggar: warn → di warn ke-${cfg.muteAt || 2} di-mute ${cfg.muteMin || 10} minute → nikala gaya di limit ${p}setwarn.`) }
            if (OFF.includes(sub)) { updateGroupSetting(jid, 'Penalty', { on: false }); return reply('Penalty bertingkat *OFF*.') }
            if (sub === 'mute') {
                const [a, b] = value.split(/\s+/).map(Number)
                if (!Number.isInteger(a) || a < 1 || a > 19 || !Number.isInteger(b) || b < 1 || b > 1440) return reply(`Format: ${p}Penalty mute <warn ke 1-19> <minute 1-1440>\nMisaal: ${p}Penalty mute 2 10`)
                updateGroupSetting(jid, 'Penalty', { on: true, muteAt: a, muteMin: b })
                return reply(`Di warn ke-*${a}* pelanggar di-mute *${b} minute*.`)
            }
            return reply(`⚖️ *PENALTY BERTINGKAT*: ${cfg.on ? 'ON' : 'OFF'}\nWarn ke-${cfg.muteAt || 2} → mute ${cfg.muteMin || 10} minute\nLimit warn → bahir niklein (${p}setwarn)\n\n${p}Penalty on|off\n${p}Penalty mute <warn ke> <minute>\n_Berlaku ke liye sab penjaga (antilink, antitoxic, antispam, wagera), agarche feature wo abhi nahi use karta hai mode warn._`)
        }

        // ───────── Schedule kholein/band karein group ─────────
        if (command === 'jadwalgc') {
            const j = g().jadwalgc
            if (OFF.includes(sub) || sub === 'hapus') { updateGroupSetting(jid, 'jadwalgc', { open: undefined, close: undefined, last: undefined }); return reply('Schedule kholein/band karein group delete kiya gaya.') }
            const open = raw.match(/(?:buka|open)\s+(\d{1,2}[:.]\d{2})/i)?.[1]
            const close = raw.match(/(?:tutup|close)\s+(\d{1,2}[:.]\d{2})/i)?.[1]
            if (open || close) {
                if ((open && parseHM(open) === null) || (close && parseHM(close) === null)) return reply('Ghanta ghalat hai. Istemal karein format 24 ghanta, example 06:00 ya 22:30.')
                updateGroupSetting(jid, 'jadwalgc', { ...(open ? { open: fmtHM(open) } : {}), ...(close ? { close: fmtHM(close) } : {}) })
                const now = g().jadwalgc
                return reply(`🕒 *SCHEDULE Group* (WIB)\n🔓 Kholein : ${now.open || '-'}\n🔒 Band karein : ${now.close || '-'}\n\n_Bot zaroori hai admin. Delete karein: ${p}jadwalgc off_`)
            }
            return reply(`🕒 *SCHEDULE Group* (WIB)\n🔓 Kholein : ${j?.open || '-'}\n🔒 Band karein : ${j?.close || '-'}\n\n${p}jadwalgc kholein 06:00 band karein 22:00\n${p}jadwalgc band karein 23:00 (tabdeel karein ghalat ek)\n${p}jadwalgc off\n_Tiap din, waqt WIB. Ke liye band karein temporary istemal karein ${p}closegc 30m._`)
        }

        // ───────── backup / restore ─────────
        if (command === 'gsetbackup') {
            const meta = await getMeta(sock, jid).catch(() => null)
            const { code, count } = saveBackup(jid, meta?.subject)
            return reply(`💾 Backup setting Saved (${count} kelompok setting).\nCode: *${code}*\n\nPulihkan Group mein ye: ${p}gsetrestore\nCopy karein Group mein doosra: bhejein *${p}gsetrestore ${code}* Group mein Destination (zaroori hai admin).\n_Daftar member (trusted, blacklist, warn, mute) nahi shamil hon copied._`)
        }
        if (command === 'gsetrestore') {
            const code = (sub || g().lastBackup || '').toLowerCase()
            if (!code) return reply(`Abhi nahi maujood hai backup. Banayein pehle ke sath ${p}gsetbackup`)
            const b = restoreBackup(jid, code)
            if (!b) return reply(`Code backup *${code}* nahi mila.`)
            return reply(`✅ Setting dipulihkan se backup *${code}*${b.name ? ` (${b.name})` : ''}.\nDekhein hasilnya: ${p}gsetting`)
        }

        // ───────── delete karein automatic Notification bot ─────────
        if (command === 'autoclear') {
            const cfg = g().autoclear || {}
            const n = parseInt(sub, 10)
            if (Number.isInteger(n)) {
                if (n < 5 || n > 3600) return reply('Duration 5-3600 second.')
                updateGroupSetting(jid, 'autoclear', { on: true, sec: n })
                return reply(`🧹 Paigham welcome / goodbye / promote / demote se bot delete kiya gaya automatic baad *${n} second*.`)
            }
            if (ON.includes(sub)) { updateGroupSetting(jid, 'autoclear', { on: true, sec: cfg.sec || 60 }); return reply(`🧹 Autoclear *ON* (${cfg.sec || 60} second).`) }
            if (OFF.includes(sub)) { updateGroupSetting(jid, 'autoclear', { on: false }); return reply('🧹 Autoclear *OFF*.') }
            return reply(`🧹 *AUTOCLEAR*: ${cfg.on ? `ON (${cfg.sec || 60} detik)` : 'OFF'}\nDelete kar raha hai automatic paigham welcome, goodbye, promote, aur demote se bot taake group nahi bhara hua.\n\n${p}autoclear on|off\n${p}autoclear <second>  (5-3600)\n_Notifikasi System WhatsApp khud ("X join ho gaya") nahi sakta hai delete kiya gaya bot._`)
        }
    } catch (e) {
        return reply(`[ ! ] ${waError(e)}`)
    }
}

handler.command = ['gsetting', 'preset', 'trusted', 'blmember', 'Penalty', 'jadwalgc', 'gsetbackup', 'gsetrestore', 'autoclear']
handler.tags = ['group']
handler.group = true
handler.admin = true

export default handler
