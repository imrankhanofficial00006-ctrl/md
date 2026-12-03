// cr: Abdul MD
// Notif eat group: bot mengingatkan ghanta sarapan, eat afternoon, aur eat night (WIB) Group mein ye.
// Data per group: global.kdb.groups[jid].notifmakan (database/bot.json). Switch on/off bhi maujood hai di .enable notifmakan / .disable notifmakan (plugins/group/guard.js).
// .makan (status) • .makan on/off • .makan set <sarapan|siang|malam> <ghanta> • .makan delete karein <waqt> • .makan tes
import { B, MEAL_DEFAULT, MEAL_LABEL, mealText } from '../../lib/core/data.js'
import { saveDB } from '../../lib/core/system.js'

const KINDS = { sarapan: 'sarapan', pagi: 'sarapan', siang: 'afternoon', malam: 'night' }
const parseJam = (s) => {
    const m = /^(\d{1,2})[:.](\d{2})$/.exec(String(s || '').trim())
    if (!m || +m[1] > 23 || +m[2] > 59) return null
    return `${m[1].padStart(2, '0')}:${m[2]}`
}

let handler = async (m, { text, prefix, jid, reply, isAdmin, isOwner }) => {
    const args = String(text || '').trim().split(/\s+/).filter(Boolean)
    const sub = (args[0] || 'status').toLowerCase()
    const group = ((global.kdb.groups ||= {})[jid] ||= {})
    const cfg = (group.notifmakan ||= { on: false })
    const times = () => (cfg.times ||= { ...MEAL_DEFAULT })
    const save = () => saveDB(global.kdb)
    const jadwal = () => Object.keys(MEAL_DEFAULT).map(k => `${(cfg.times || MEAL_DEFAULT)[k] ? '◆' : '◇'} ${MEAL_LABEL[k]} : ${(cfg.times || MEAL_DEFAULT)[k] ? (cfg.times || MEAL_DEFAULT)[k] + ' WIB' : 'Dead'}`).join('\n')

    if (['status', 'check karein', 'info'].includes(sub)) {
        return reply(`☾ ${B('NOTIF EAT GROUP')}\nStatus: *${cfg.on ? 'ACTIVE' : 'DEAD'}*\n\n${jadwal()}\n\n_${prefix}eat tes • Admin: ${prefix}eat on/off • ${prefix}eat set <waqt> <ghanta> • ${prefix}eat delete karein <waqt>_`)
    }
    if (['tes', 'test', 'coba'].includes(sub)) {
        return reply(mealText(KINDS[(args[1] || 'afternoon').toLowerCase()] || 'afternoon'))
    }

    // sisanya change settings group: sirf admin
    if (!isAdmin && !isOwner) return reply(global.mess.admin)

    if (['on', 'Active', 'nyala'].includes(sub)) {
        cfg.on = true; times(); save()
        return reply(`✓ Notif eat ${B('ACTIVE')} Group mein ye.\n\n${jadwal()}\n\n_Ubah ghanta: ${prefix}eat set afternoon 12:30_`)
    }
    if (['off', 'Dead', 'nonaktif'].includes(sub)) {
        cfg.on = false; save()
        return reply('Notif eat group turned OFF. On karein dobara ke sath .makan on')
    }
    if (sub === 'set') {
        const kind = KINDS[(args[1] || '').toLowerCase()], jam = parseJam(args[2])
        if (!kind || !jam) return reply(`✕ Format ghalat hai.\nMisaal: ${prefix}eat set afternoon 12:30\nTime: sarapan, afternoon, night`)
        times()[kind] = jam
        cfg.sent = { ...cfg.sent, [kind]: '' }
        save()
        return reply(`✓ ${MEAL_LABEL[kind]} configured ghanta *${jam} WIB*.${cfg.on ? '' : `\n_Notif abhi bhi Dead, ON karein: ${prefix}eat on_`}`)
    }
    if (['hapus', 'del', 'skip'].includes(sub)) {
        const kind = KINDS[(args[1] || '').toLowerCase()]
        if (!kind) return reply(`✕ Chunein waqt: sarapan, afternoon, ya night.\nMisaal: ${prefix}eat delete karein sarapan`)
        delete times()[kind]; save()
        return reply(`✓ Notif ${MEAL_LABEL[kind]} delete kiya gaya. Return karein: ${prefix}eat set ${kind} ${MEAL_DEFAULT[kind]}`)
    }
    return reply(`✕ Command nahi known. Type karein ${prefix}eat ke liye dekh raha hai status.`)
}

handler.command = ['makan', 'jadwalmakan']
handler.help = ['makan']
handler.tags = ['group']
handler.group = true

export default handler
