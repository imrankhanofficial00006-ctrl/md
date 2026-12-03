// cr: Abdul MD
/**
 * Panel Settings Extra Features ke zariye command (sirf owner) — sab kuch use karein Button.
 *
 * .setfitur Features List + status (select karein ke zariye Button)
 * .setfitur <fitur> detail & Button Settings ek Feature
 * .setfitur <fitur> on|off ON karein / OFF karein
 * .setfitur <fitur> reset wapas ke Settings start (Dead)
 * .setfitur tamam off OFF karein tamam Feature
 * .setfitur reset return karein tamam Settings ke start
 * .setfitur blacklist add karein|delete karein <nomor|grup|command|kata> <nilai>
 *
 * Tamam Feature shuru mein DEAD. Settings save hota hai database mein (global.kdb.Feature.cfg),
 * valid hai seedha baghair restart aur nahi missing waqt bot restart.
 * Auto backup database configured ke zariye .setbackup.
 */

import { fiturCfg, cfg as extraCfg } from '../../lib/engine/features.js'
import { X as extraFiturCfg } from '../../lib/rpg/extra.js'
import { buttonsToText } from '../../lib/platform/wa.js'
import { saveDB } from '../../lib/db/database.js'

const quick = (text, id) => ({ type: 'reply', text, id })

const HARI = ['minggu', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'sabtu']
const hariChoices = HARI.map((h) => ({ v: h, t: h[0].toUpperCase() + h.slice(1) }))
const boolChoices = (yes, no) => [{ v: true, t: yes }, { v: false, t: no }]
const numChoices = (arr, fmt) => arr.map((n) => ({ v: n, t: fmt(n) }))
const rp = (n) => (n ? `Rp ${n.toLocaleString('id-ID')}` : 'Free')
const jamFmt = (n) => `${String(n).padStart(2, '0')}:00 WIB`
const kirimChoices = [{ v: 'owner', t: 'Owner ko' }, { v: 'chat', t: 'Chat mein asal' }]

// group: feature -> global.feature | extra -> global.extra | extraFitur -> global.extraFitur
// path : Location section mein mein group (default [key])
const FEATURES = [
    // ── Economy & RPG ──
    { key: 'marketplace', group: 'Feature', cat: 'Economy & RPG', emoji: '🛒', label: 'Marketplace', desc: 'Bechein-khareedein item deliver user (.market .mjual .mbeli)',
        opts: [
            { field: 'pajakPersen', label: '💸 Pajak', choices: numChoices([0, 2, 5, 10], (n) => `${n}%`) },
            { field: 'maxListing', label: '📦 Max Listing', choices: numChoices([3, 5, 10], (n) => `${n} per user`) },
            { field: 'durasiHari', label: '⏳ Duration', choices: numChoices([3, 7, 14], (n) => `${n} Day`) }
        ] },
    { key: 'eventshop', group: 'Feature', path: ['eventShop'], cat: 'Economy & RPG', emoji: '🎪', label: 'Shop Event', desc: 'Discount & Item event (.eventshop .eventbuy). List event filled ke zariye code, bawaannya khali.', opts: [] },
    { key: 'streak', group: 'Feature', path: ['reward', 'streak'], cat: 'Economy & RPG', emoji: '🔥', label: 'Streak Reward', desc: 'Bonus streak ke liye .harian aur .mingguan', opts: [] },
    { key: 'jambahagia', group: 'extra', path: ['jamBahagia'], cat: 'Economy & RPG', emoji: '🎉', label: 'Ghanta Khush', desc: 'Reward dikali pengali par ghanta khaas',
        opts: [
            { field: 'pengali', label: '✖️ Pengali', choices: numChoices([2, 3, 5], (n) => `×${n}`) },
            { field: 'jam', label: '🕐 Ghanta', choices: [
                { v: [[12, 13], [19, 21]], t: '12-13 & 19-21' },
                { v: [[19, 21]], t: '19-21 sirf' },
                { v: [[12, 14], [18, 22]], t: '12-14 & 18-22' },
                { v: [[0, 24]], t: 'Sepanjang Day' }
            ] }
        ] },
    { key: 'misi', group: 'extra', cat: 'Economy & RPG', emoji: '📋', label: 'Daily Quest', desc: 'Daily Quest ke sath bonus (.misi)', opts: [] },
    { key: 'referral', group: 'extra', cat: 'Economy & RPG', emoji: '🤝', label: 'Referral', desc: 'Invite dost sakta hai Reward (.invite .kodeinvite)',
        opts: [{ field: 'maxUndangan', label: '👥 Max Invitation', choices: numChoices([10, 25, 50, 100], (n) => `${n} log`) }] },

    // ── Clan & Sosial ──
    { key: 'clan', group: 'Feature', cat: 'Clan & Sosial', emoji: '🏰', label: 'Clan & War', desc: 'Clan, Donate, aur war deliver clan (.clan)',
        opts: [
            { field: 'biayaBuat', label: '💰 Fee Banayein', choices: numChoices([0, 50000, 100000, 250000], rp) },
            { field: 'maxAnggota', label: '👥 Max Member', choices: numChoices([10, 20, 30, 50], (n) => `${n} Member`) },
            { field: 'wajibGuild', label: '🛡 Mandatory Guild', choices: boolChoices('Mandatory shamil hon guild', 'Nahi mandatory') }
        ] },
    { key: 'turnamen', group: 'extraFitur', cat: 'Clan & Sosial', emoji: '🏆', label: 'Tournament Clan', desc: 'Tournament Weekly deliver clan, announced Group mein',
        opts: [
            { field: 'hariReset', label: '📅 Din Band karein', choices: hariChoices },
            { field: 'jamReset', label: '🕐 Ghanta Band karein', choices: numChoices([18, 20, 21, 22], jamFmt) },
            { field: 'minAnggota', label: '👥 Min Member', choices: numChoices([2, 3, 5], (n) => `${n} Member`) }
        ] },
    { key: 'lbmingguan', group: 'Feature', path: ['lbMingguan'], cat: 'Clan & Sosial', emoji: '🥇', label: 'Leaderboard Weekly', desc: 'Rank Weekly + Reward, announced Group mein',
        opts: [
            { field: 'mode', label: '📊 Mode', choices: [{ v: 'up', t: 'Kenaikan' }, { v: 'total', t: 'Total' }] },
            { field: 'hariReset', label: '📅 Din Reset', choices: hariChoices },
            { field: 'jamReset', label: '🕐 Ghanta Reset', choices: numChoices([18, 20, 21, 22], jamFmt) }
        ] },
    { key: 'badge', group: 'extraFitur', cat: 'Clan & Sosial', emoji: '🎖', label: 'Badge', desc: 'Badge pencapaian user', opts: [] },
    { key: 'trial', group: 'extraFitur', cat: 'Clan & Sosial', emoji: '🎁', label: 'Trial Premium', desc: 'Trial premium Free, bohot per user',
        opts: [{ field: 'Day', label: '📆 Purana Trial', choices: numChoices([1, 3, 7, 14], (n) => `${n} Day`) }] },

    // ── System ──
    { key: 'antidelete', group: 'Feature', cat: 'System', emoji: '🗑', label: 'Anti Delete (global)', desc: 'Paigham jo delete kiya gaya diteruskan Owner ko / chat asal',
        opts: [
            { field: 'kirimKe', label: '📤 Bhejein', choices: kirimChoices },
            { field: 'Group', label: '👥 Group', choices: boolChoices('Valid hai Group mein', 'Nahi Group mein') },
            { field: 'Private', label: '👤 Private', choices: boolChoices('Valid hai mein Private', 'Nahi mein Private') }
        ] },
    { key: 'antiedit', group: 'Feature', cat: 'System', emoji: '✏️', label: 'Anti Edit (global)', desc: 'Paigham jo diedit diteruskan Owner ko / chat asal',
        opts: [
            { field: 'kirimKe', label: '📤 Bhejein', choices: kirimChoices },
            { field: 'Group', label: '👥 Group', choices: boolChoices('Valid hai Group mein', 'Nahi Group mein') },
            { field: 'Private', label: '👤 Private', choices: boolChoices('Valid hai mein Private', 'Nahi mein Private') }
        ] },
    { key: 'antiviewonce', group: 'Feature', cat: 'System', emoji: '👁', label: 'Anti Bohot Dekhein (global)', desc: 'Media bohot dekhein diteruskan Owner ko / chat asal',
        opts: [
            { field: 'kirimKe', label: '📤 Bhejein', choices: kirimChoices },
            { field: 'Group', label: '👥 Group', choices: boolChoices('Valid hai Group mein', 'Nahi Group mein') },
            { field: 'Private', label: '👤 Private', choices: boolChoices('Valid hai mein Private', 'Nahi mein Private') }
        ] },
    { key: 'logcommand', group: 'Feature', path: ['logCommand'], cat: 'System', emoji: '📜', label: 'Log Command', desc: 'Catat command jo istemal hota hai aur bhejein ringkasannya Owner ko',
        opts: [
            { field: 'intervalMenit', label: '⏱ Interval', choices: [{ v: 0, t: 'Har command' }, { v: 10, t: 'Har 10 minute' }, { v: 30, t: 'Har 30 minute' }, { v: 60, t: 'Har 1 jam' }] },
            { field: 'simpanFile', label: '💾 Save karein File', choices: boolChoices('Save karein file mein', 'Mat save karein') },
            { field: 'abaikanOwner', label: '👑 Abaikan Owner', choices: boolChoices('Abaikan owner', 'Catat owner') }
        ] },
    { key: 'laporanharian', group: 'Feature', path: ['laporanHarian'], cat: 'System', emoji: '🗒', label: 'Report Daily', desc: 'Summary Activity bot bheja gaya Owner ko har din',
        opts: [{ field: 'jam', label: '🕐 Ghanta Bhejein', choices: numChoices([6, 12, 18, 21], jamFmt) }] },
    { key: 'blacklist', group: 'Feature', cat: 'System', emoji: '🚫', label: 'Blacklist', desc: 'Abaikan number, group, command, ya Word khaas (owner hamesha lolos). Fill karein list: .setfitur blacklist add karein <number|group|command|kata> <nilai>',
        opts: [{ field: 'reply karein', label: '💬 Reply karein User', choices: boolChoices('Dein pata hai user', 'Chup sirf') }] }
]

const BY_KEY = Object.fromEntries(FEATURES.map((f) => [f.key, f]))
const CATS = [...new Set(FEATURES.map((f) => f.cat))]
const BL_LISTS = ['nomor', 'Group', 'command', 'kata']

// ───────── read karein & likhein settings ─────────
const pathOf = (f) => f.path || [f.key]

const section = (f) => {
    if (f.group === 'fitur') return pathOf(f).reduce((o, k) => o?.[k], fiturCfg()) || {}
    if (f.group === 'extra') return extraCfg(f.key) || {}
    return extraFiturCfg()[f.key] || {}
}

const root = () => {
    if (!global.kdb) throw new Error('Database abhi nahi Ready')
    const fitur = (global.kdb.fitur ||= {})
    const c = (fitur.cfg ||= {})
    for (const g of ['fitur', 'extra', 'extraFitur']) c[g] ||= {}
    return c
}

const setVal = (f, field, value) => {
    let node = root()[f.group]
    for (const k of pathOf(f)) node = (node[k] ||= {})
    node[field] = value
    saveDB(global.kdb)
}

const clearFeature = (f) => {
    let node = root()[f.group]
    const p = pathOf(f)
    for (const k of p.slice(0, -1)) { node = node?.[k]; if (!node) return }
    delete node[p[p.length - 1]]
    saveDB(global.kdb)
}

const same = (a, b) => JSON.stringify(a) === JSON.stringify(b)
const curIdx = (f, o) => o.choices.findIndex((c) => same(c.v, section(f)[o.field]))
const curLabel = (f, o) => {
    const i = curIdx(f, o)
    return i >= 0 ? o.choices[i].t : String(section(f)[o.field] ?? '-')
}
const isOn = (f) => !!section(f).on

// ───────── plugin ─────────
let handler = async (m, { sock, jid, text, reply, usedPrefix, prefix }) => {
    if (m.fromMe && m.isGroup) return
    const p = usedPrefix ?? prefix ?? '.'
    const args = String(text || '').trim().split(/\s+/).filter(Boolean)
    const id = (s = '') => `${p}setfitur${s ? ' ' + s : ''}`

    const sendBtn = async (body, buttons) => {
        try {
            return await sock.sendButtons(jid, { text: body, footer: global.namebot || 'Abdul MD', buttons }, { quoted: m })
        } catch {
            const extra = buttonsToText(buttons)
            return reply(extra ? `${body}\n\n${extra}` : body)
        }
    }

    // ── Display: list sab feature ──
    const showList = (note = '') => {
        const aktif = FEATURES.filter(isOn).length
        const lines = CATS.map((c) =>
            `*${c}*\n` + FEATURES.filter((f) => f.cat === c).map((f) => `${isOn(f) ? '✅' : '❌'} ${f.emoji} ${f.label}`).join('\n')
        ).join('\n\n')
        const body = `${note ? note + '\n\n' : ''}*[ Settings Feature ]*\n\nActive: ${aktif} se ${FEATURES.length} feature\n\n${lines}\n\n_Auto backup database configured ke zariye ${p}setbackup._`
        return sendBtn(body, [
            {
                type: 'single_select',
                text: '⚙️ Chunein Feature',
                sections: CATS.map((c) => ({
                    title: c,
                    rows: FEATURES.filter((f) => f.cat === c).map((f) => ({
                        title: `${f.emoji} ${f.label}`,
                        description: isOn(f) ? '✅ Active' : '❌ Dead',
                        id: id(f.key)
                    }))
                }))
            },
            quick('💾 Auto Backup', `${p}setbackup`),
            quick('🔴 OFF karein Tamam', id('tamam off')),
            quick('↩️ Reset Tamam', id('reset'))
        ])
    }

    // ── Display: detail ek feature ──
    const showFeature = (f, note = '') => {
        const s = section(f)
        let body = `${note ? note + '\n\n' : ''}*[ ${f.emoji} ${f.label.toUpperCase()} ]*\n\n${f.desc}\n\nStatus: ${s.on ? '✅ Active' : '❌ Dead'}`
        for (const o of f.opts) body += `\n${o.label}: ${curLabel(f, o)}`
        if (f.key === 'blacklist') body += '\n' + BL_LISTS.map((l) => `List ${l}: ${(s[l] || []).length ? s[l].join(', ') : '-'}`).join('\n')

        const buttons = [quick(s.on ? '⏸ OFF karein' : '▶️ ON karein', id(`${f.key} ${s.on ? 'off' : 'on'}`))]
        for (const o of f.opts) {
            const ci = curIdx(f, o)
            buttons.push({
                type: 'single_select',
                text: o.label,
                sections: [{
                    title: o.label.replace(/^\S+\s/, ''),
                    rows: o.choices.map((c, i) => ({
                        title: c.t,
                        description: i === ci ? 'ho raha used' : '',
                        id: id(`${f.key} set ${o.field} ${i}`)
                    }))
                }]
            })
        }
        buttons.push(quick('⬅️ Features List', id()))
        return sendBtn(body, buttons)
    }

    const sub = (args[0] || '').toLowerCase()

    if (!sub || sub === 'status' || sub === 'list') return showList()

    if (sub === 'reset' || (sub === 'semua' && (args[1] || '').toLowerCase() === 'reset')) {
        root(); delete global.kdb.fitur.cfg; saveDB(global.kdb)
        return showList('Tamam Settings returned ke start (tamam Feature Dead) ↩️')
    }

    if (sub === 'semua') {
        const v = (args[1] || '').toLowerCase()
        if (v !== 'off') return reply(`Misaal: *${id('tamam off')}* ya *${id('reset')}*`)
        for (const f of FEATURES) setVal(f, 'on', false)
        return showList('Tamam Feature turned OFF ❌')
    }

    const f = BY_KEY[sub]
    if (!f) return reply(`Feature *${sub}* nahi maujood hai. Chunein ke zariye Button mein *${id()}*.`)

    const act = (args[1] || '').toLowerCase()
    if (!act) return showFeature(f)

    if (act === 'on' || act === 'off') {
        setVal(f, 'on', act === 'on')
        return showFeature(f, `${f.label} ${act === 'on' ? 'ON kiya gaya ✅' : 'turned OFF ❌'}`)
    }

    if (act === 'reset') {
        clearFeature(f)
        return showFeature(f, `Settings ${f.label} returned ke start ↩️`)
    }

    if (act === 'set') {
        const o = f.opts.find((x) => x.field.toLowerCase() === (args[2] || '').toLowerCase())
        const i = Number(args[3])
        if (!o || !Number.isInteger(i) || !o.choices[i]) return showFeature(f, 'Options valid nahi hai, use karein Button neeche.')
        setVal(f, o.field, o.choices[i].v)
        return showFeature(f, `${o.label.replace(/^\S+\s/, '')}: ${o.choices[i].t} ✅`)
    }

    // list blacklist (akela jo zaroorat hai text, kyunke isinya freely)
    if (f.key === 'blacklist' && (act === 'tambah' || act === 'hapus')) {
        const list = (args[2] || '').toLowerCase()
        let val = args.slice(3).join(' ').trim()
        if (!BL_LISTS.includes(list) || !val) return reply(`Misaal:\n*${id('blacklist add karein Number 628123456789')}*\n*${id('blacklist delete karein Word spam')}*\nJenis: ${BL_LISTS.join(' | ')}`)
        if (list === 'nomor') val = val.replace(/\D/g, '').replace(/^0/, '62')
        if (list === 'command') val = val.replace(/^[^\w]+/, '').toLowerCase()
        if (!val) return reply('Nilainya ghalat hai.')
        const cur = [...(section(f)[list] || [])]
        const has = cur.map((x) => String(x).toLowerCase()).includes(val.toLowerCase())
        if (act === 'tambah' && has) return showFeature(f, `${val} ho chuka maujood hai di list ${list}.`)
        if (act === 'hapus' && !has) return showFeature(f, `${val} nahi maujood hai di list ${list}.`)
        const next = act === 'tambah' ? [...cur, val] : cur.filter((x) => String(x).toLowerCase() !== val.toLowerCase())
        setVal(f, list, next)
        return showFeature(f, `${val} ${act === 'tambah' ? 'added ke' : 'deleted se'} list ${list} ✅`)
    }

    return showFeature(f)
}

handler.help = ['setfitur']
handler.tags = ['owner']
handler.command = ['setfitur', 'aturfitur']
handler.owner = true

export default handler
