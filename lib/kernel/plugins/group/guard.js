// cr: Abdul MD
import { updateGroupSetting, DEFAULT_TOXIC, getMeta, botIsAdmin } from '../../lib/platform/wa.js'
import { PLUS_FEATURES, PLUS_OPT_IN, PLUS_WARNABLE, PLUS_TITLE, PLUS_ALIAS, PLUS_HELP, plusStatusExtra, plusHandle } from '../../lib/group/guardplus.js'

// antilink, antitoxic, antispam, antidelete, autoreply, antisticker, antiswgc, antitagsw,
// antiviewonce, antiedit, notiflevel: settings per group.
// Pengecekan paigham- maujood hai mein lib/platform/wa.js (groupGuard). Taake sakta hai delete kar raha paigham
// aur removing member, akunmu zaroori hai admin Group mein wo.

const get = (jid, type) => global.kdb.groups?.[jid]?.[type] || {}
const flag = (v) => (v ? 'ON' : 'OFF')
const ON = ['on', 'Active', 'enable']
const OFF = ['off', 'Inactive', 'disable', 'mati']
const TEST_MS = 10 * 60_000 // purana mode tes

const TITLE = {
    antilink: 'ANTILINK',
    antitoxic: 'ANTITOXIC',
    antispam: 'ANTISPAM',
    antidelete: 'ANTIDELETE',
    autoreply: 'AUTOREPLY',
    antisticker: 'ANTISTICKER',
    antiswgc: 'ANTISWGC',
    antitagsw: 'ANTITAGSW',
    antiviewonce: 'ANTIVIEWONCE',
    antiedit: 'ANTIEDIT',
    notiflevel: 'NOTIFLEVEL',
    notifmakan: 'NOTIFMAKAN'
}

const HELP = {
    antilink: (p) => `${p}antilink on\n${p}antilink off\n${p}antilink kick (delete karein paigham + remove karein Sender, sakta hai mein-toggle)\n${p}antilink all (block karein sab Type link, Included www. aur domain baghair http, sakta hai mein-toggle)\n_Bawaan memblokir sab link starts with https:// (aur http://) aur link group / channel WhatsApp. Ke liye catching bhi www. aur domain baghair http (domain.com) on karein ${p}antilink all._`,
    antitoxic: (p) => `${p}antitoxic on\n${p}antitoxic off\n${p}antitoxic add <kata>\n${p}antitoxic del <kata>\n${p}antitoxic list\n${p}antitoxic reset`,
    antispam: (p) => `${p}antispam on\n${p}antispam off\n${p}antispam set <jumlah> <second> (default 5 paigham / 6 second)\n_Melebihi limit dianggap spam._`,
    antidelete: (p) => `${p}antidelete on\n${p}antidelete off\n_Pesan jo delete kiya gaya member bheja gaya repeat ki taraf se bot: text, Photo, video, audio, VN, sticker, aur Document. Media zyada se 12MB sirf diteruskan agar abhi bhi Available._`,
    antisticker: (p) => `${p}antisticker on\n${p}antisticker off\n${p}antisticker kick (delete karein sticker + remove karein Sender, sakta hai mein-toggle)\n_Sticker se member delete kiya gaya. Admin dikecualikan._`,
    antiswgc: (p) => `${p}antiswgc on\n${p}antiswgc off\n${p}antiswgc kick (delete karein + remove karein Sender, sakta hai mein-toggle)\n_Status group se member delete kiya gaya. Admin dikecualikan._`,
    antitagsw: (p) => `${p}antitagsw on\n${p}antitagsw off\n${p}antitagsw kick (delete karein + remove karein Sender, sakta hai mein-toggle)\n_Pesan "group ye kaha jata hai mein status" delete kiya gaya. Admin dikecualikan._`,
    antiedit: (p) => `${p}antiedit on\n${p}antiedit off\n_Pesan text jo diedit member bheja gaya repeat ki taraf se bot Complete ke sath text pehle aur sesudahnya._`,
    antiviewonce: (p) => `${p}antiviewonce on\n${p}antiviewonce off\n${p}antiviewonce delete karein  (delete karein bhi paigham aslinya, sakta hai di-toggle)\n_Foto, video, aur audio bohot dekhein bheja gaya repeat ke taur par media normal._`,
    notifmakan: (p) => `${p}enable notifmakan / ${p}disable notifmakan\n${p}eat (dekhein Schedule, tabdeel karein ghanta, tes notif)\n_Bot mengingatkan ghanta sarapan, eat afternoon, aur eat night Group mein (WIB). Default: Dead._`,
    notiflevel: (p) => `${p}notiflevel on\n${p}notiflevel off\n_Bot bhej raha Notification Group mein waqt member up level (EXP sirf). Default: Dead._`,
    autoreply: (p) => `${p}autoreply on\n${p}autoreply off\n${p}autoreply add <pemicu> | <balasan>\n${p}autoreply del <pemicu>\n${p}autoreply list`
}

// feature jo sakta hai use karta hai System warn (dekhein plugins/group/warn.js)
const WARNABLE = ['antilink', 'antitoxic', 'antispam', 'antisticker', 'antiswgc', 'antitagsw']

function status(type, p, jid) {
    const cfg = get(jid, type)
    const extra = {
        antilink: `\n┃ ✦ Remove karein : ${flag(cfg.kick)}\n┃ ✦ Sab link : ${flag(cfg.all)}`,
        antitoxic: `\n┃ ✦ List Word : ${(cfg.words || DEFAULT_TOXIC).length}${cfg.words ? ' (custom)' : ' (bawaan)'}`,
        autoreply: `\n┃ ✦ Qawaneen : ${Object.keys(cfg.rules || {}).length}`,
        antisticker: `\n┃ ✦ Remove karein : ${flag(cfg.kick)}`,
        antiswgc: `\n┃ ✦ Remove karein : ${flag(cfg.kick)}`,
        antitagsw: `\n┃ ✦ Remove karein : ${flag(cfg.kick)}`,
        antiviewonce: `\n┃ ✦ Delete karein asli : ${flag(cfg.del)}`
    }[type] ?? plusStatusExtra(type, cfg)

    const warnLine = WARNABLE.includes(type) ? `\n┃ ✦ System warn : ${flag(cfg.warn)}` : ''
    const warnHelp = WARNABLE.includes(type) ? `\n${p}${type} warn  (pelanggar sakta hai warning, nikala gaya waqt mencapai limit ${p}setwarn; menggantikan kick)` : ''
    return `╭─▣「 *${TITLE[type]}* 」▣─╮\n┃ ✦ Status : *${flag(cfg.on)}*${extra}${warnLine}\n╰─────────────➤\n\n${HELP[type](p)}${warnHelp}`
}

const FEATURES = ['antilink', 'antitoxic', 'antispam', 'antidelete', 'autoreply', 'antisticker', 'antiswgc', 'antitagsw', 'antiviewonce', 'antiedit', 'notiflevel', 'notifmakan']
const ALIAS = {
    link: 'antilink', toxic: 'antitoxic', spam: 'antispam', delete: 'antidelete', del: 'antidelete', reply: 'autoreply',
    sticker: 'antisticker', stiker: 'antisticker', antistiker: 'antisticker',
    swgc: 'antiswgc', statusgrup: 'antiswgc', tagsw: 'antitagsw', tagstatus: 'antitagsw',
    edit: 'antiedit',
    makan: 'notifmakan', jadwalmakan: 'notifmakan', notifmkn: 'notifmakan',
    levelup: 'notiflevel', naiklevel: 'notiflevel', lvlup: 'notiflevel', notiflvl: 'notiflevel',
    viewonce: 'antiviewonce', vo: 'antiviewonce', antivo: 'antiviewonce', antiv1: 'antiviewonce', antisekalilihat: 'antiviewonce'
}
// feature izafi (lib/group/guardplus.js)
Object.assign(TITLE, PLUS_TITLE)
Object.assign(HELP, PLUS_HELP)
WARNABLE.push(...PLUS_WARNABLE)
FEATURES.push(...PLUS_FEATURES)
Object.assign(ALIAS, PLUS_ALIAS)
PLUS_OPT_IN.push('notifmakan') // nahi shamil hon menyala ke zariye `enable all` (bot bhejein paigham terjadwal, zaroori hai Options admin)

const pickFeature = (v) => {
    const k = String(v || '').toLowerCase()
    return FEATURES.includes(k) ? k : ALIAS[k]
}

function featureList(p, jid) {
    const rows = FEATURES.map((f) => `┃ ${get(jid, f).on ? '🟢' : '🔴'} ${f.padEnd(13)} : *${flag(get(jid, f).on)}*`).join('\n')
    return `╭─▣「 *Feature Group* 」▣─╮\n${rows}\n╰─────────────➤\n\n` +
        `${p}enable <feature>  → on karein\n${p}disable <feature> → band karein\n` +
        `${p}enable all / ${p}disable all → sab kuch\n\n` +
        `Feature: ${FEATURES.join(', ')}\n_Pengaturan detail: ${p}antilink, ${p}antitoxic, ${p}autoreply, wagera._`
}

// note neeche list feature: bot admin ya abhi nahi, aur kaun jo dikecualikan
async function guardNotes(sock, p, jid) {
    const lines = []
    try {
        const meta = await getMeta(sock, jid, true)
        if (!botIsAdmin(sock, meta)) lines.push('⚠️ *Bot abhi nahi toh Group Admin*, toh Message nahi kar sakte deleted aur member nahi kar sakte removed. Jadikan bot admin pehle.')
    } catch {}
    lines.push(`ℹ️ Owner aur admin group *dikecualikan* se sab penjaga. Ke liye trying ke sath akunmu khud type karein ${p}guardtest on (10 minute).`)
    return `\n\n${lines.join('\n')}`
}

async function toggle(sock, command, text, p, jid, reply) {
    const turnOn = command === 'enable'
    const arg = (text || '').trim().split(/\s+/)[0].toLowerCase()
    if (!arg) return reply(featureList(p, jid))

    if (['all', 'semua'].includes(arg)) {
        // feature jo zaroorat hai settings pehle (antimedia, slowmode, antiasing, antipromote) nahi shamil hon menyala ke zariye `enable all`
        for (const f of FEATURES) if (!(turnOn && PLUS_OPT_IN.includes(f))) updateGroupSetting(jid, f, { on: turnOn })
        return reply(`Sab feature group ${turnOn ? 'enabled' : 'turned OFF'}.\n\n${featureList(p, jid)}${turnOn ? await guardNotes(sock, p, jid) : ''}`)
    }

    const feature = pickFeature(arg)
    if (!feature) return reply(`Feature *${arg}* nahi maujood hai.\n\n${featureList(p, jid)}`)
    updateGroupSetting(jid, feature, { on: turnOn })
    return reply(`*${TITLE[feature]}* ${turnOn ? 'enabled' : 'turned OFF'} Group mein ye.\n\n${featureList(p, jid)}${turnOn ? await guardNotes(sock, p, jid) : ''}`)
}

let handler = async (m, { sock, text, command, prefix, jid, reply }) => {
    const p = prefix || '.'
    if (command === 'enable' || command === 'disable') return toggle(sock, command, text, p, jid, reply)

    // .guardtest [on|off] — koshish karein penjaga ke sath Account owner / admin
    if (command === 'guardtest') {
        const arg = (text || '').trim().split(/\s+/)[0].toLowerCase()
        const until = Number(global.kdb.groups?.[jid]?.guardtest?.until) || 0
        if (ON.includes(arg)) {
            updateGroupSetting(jid, 'guardtest', { until: Date.now() + TEST_MS })
            const active = FEATURES.filter(f => get(jid, f).on)
            return reply(
                `🧪 *MODE TES On* (${TEST_MS / 60_000} minute)\n\n` +
                `Owner aur admin abhi shamil hon checked. Pelanggar sirf delete kiya gaya pesannya aur ditegur (baghair kick / warn).\n\n` +
                `Feature on: ${active.length ? active.join(', ') : '-'}\n` +
                `Koshish karein bhejein: Word khurdura, Sticker, ya link (ke mutabiq feature jo on).\n\nOFF karein: ${p}guardtest off` +
                (await guardNotes(sock, p, jid))
            )
        }
        if (OFF.includes(arg)) {
            updateGroupSetting(jid, 'guardtest', { until: undefined })
            return reply('🧪 Mode tes turned OFF. Owner aur admin wapis dikecualikan.')
        }
        return reply(
            `🧪 *MODE TES*: ${until > Date.now() ? `Active, Remaining ${Math.ceil((until - Date.now()) / 60_000)} minute` : 'Dead'}\n\n` +
            `${p}guardtest on → owner & admin shamil hon checked dauran ${TEST_MS / 60_000} minute\n${p}guardtest off` +
            (await guardNotes(sock, p, jid))
        )
    }

    const raw = (text || '').trim()
    const sub = (raw.split(/\s+/)[0] || '').toLowerCase()
    const value = raw.slice(sub.length).trim()
    const cfg = get(jid, command)
    const set = (patch) => updateGroupSetting(jid, command, patch)

    if (ON.includes(sub)) {
        set({ on: true })
        return reply(`*${TITLE[command]}* enabled Group mein ye.`)
    }
    if (OFF.includes(sub)) {
        set({ on: false })
        return reply(`*${TITLE[command]}* turned OFF Group mein ye.`)
    }

    if (command === 'antilink' && sub === 'kick') {
        set({ on: true, kick: !cfg.kick })
        return reply(`Antilink ${!cfg.kick ? 'hoga delete kar raha hai Message aur removing Sender' : 'sirf delete kar raha hai Message'}.`)
    }
    if (command === 'antilink' && sub === 'all') {
        set({ on: true, all: !cfg.all })
        return reply(`Antilink abhi memblokir ${!cfg.all ? 'tamam link' : 'link WhatsApp sirf'}.`)
    }

    if (WARNABLE.includes(command) && sub === 'warn') {
        set({ on: true, warn: !cfg.warn })
        return reply(`${TITLE[command]} ${!cfg.warn ? `use karta hai System warn: pelanggar sakta Warning aur removed ke baad ${(global.kdb.groups?.[jid]?.warn?.limit) || 3}x` : 'nahi dobara use karta hai System warn'}.`)
    }
    if (['antisticker', 'antiswgc', 'antitagsw'].includes(command) && sub === 'kick') {
        set({ on: true, kick: !cfg.kick })
        return reply(`${TITLE[command]} ${!cfg.kick ? 'hoga delete kar raha hai Message aur removing Sender' : 'sirf delete kar raha hai Message'}.`)
    }
    if (command === 'antiviewonce' && ['hapus', 'del', 'delete'].includes(sub)) {
        set({ on: true, del: !cfg.del })
        return reply(`Antiviewonce ${!cfg.del ? 'bhi delete kar raha hai Message aslinya (bot zaroori admin)' : 'sirf send kar raha hai repeat medianya'}.`)
    }

    if (command === 'antitoxic') {
        const words = new Set(cfg.words || DEFAULT_TOXIC)
        const word = value.toLowerCase()
        if (sub === 'add' && word) {
            words.add(word)
            set({ words: [...words] })
            return reply(`Word *${word}* shamil kiya gaya (${words.size} kata).`)
        }
        if (sub === 'del' && word) {
            if (!words.delete(word)) return reply(`Word *${word}* nahi maujood hai di list.`)
            set({ words: [...words] })
            return reply(`Word *${word}* delete kiya gaya (${words.size} kata).`)
        }
        if (sub === 'list') return reply(`*▢ WORD TERLARANG* (${words.size})\n${[...words].join(', ')}`)
        if (sub === 'reset') {
            set({ words: undefined })
            return reply('List Word returned ke default.')
        }
    }

    if (command === 'autoreply') {
        const rules = { ...(cfg.rules || {}) }
        if (sub === 'add') {
            const [trigger, ...answer] = value.split('|')
            const key = (trigger || '').trim().toLowerCase()
            const body = answer.join('|').trim()
            if (!key || !body) return reply(`Format: ${p}autoreply add <pemicu> | <balasan>\nMisaal: ${p}autoreply add p | Assalamualaikum`)
            rules[key] = body
            set({ rules })
            return reply(`Qawaneen shamil kiya gaya.\n*${key}* → ${body}`)
        }
        if (sub === 'del') {
            const key = value.toLowerCase()
            if (!(key in rules)) return reply(`Pemicu *${key || '-'}* nahi maujood hai.`)
            delete rules[key]
            set({ rules })
            return reply(`Qawaneen *${key}* delete kiya gaya.`)
        }
        if (sub === 'list') {
            const entries = Object.entries(rules)
            if (!entries.length) return reply('Abhi nahi maujood hai qawaneen autoreply.')
            return reply(`*▢ AUTOREPLY* (${entries.length})\n${entries.map(([k, v]) => `-▢ ${k} → ${v}`).join('\n')}`)
        }
    }

    const extra = await plusHandle(command, sub, value, { cfg, set, reply, p, jid, sock, m, text })
    if (extra !== undefined) return extra

    return reply(status(command, p, jid))
}

handler.command = [
  'guard', 'antilink', 'antidelete', 'antiedit', 'antispam', 'antisticker', 'antiswgc', 'antitagsw',
  'antitoxic', 'antiviewonce', 'autoreply', 'disable', 'enable', 'guardtest', 'notiflevel'
]
handler.as = 'antilink'
// Fixed sakta hai dipanggil seedha, lekin nahi show kiya gaya Menu mein (sirf .enable / .disable)
handler.hide = ['antilink', 'antitoxic', 'antispam', 'antidelete', 'autoreply', 'antisticker', 'antiswgc', 'antitagsw', 'antiviewonce', 'antiedit', 'notiflevel', 'guardtest']
handler.tags = ['group']
handler.group = true
// settings penjaga sirf ke liye admin group (owner automatic lolos)
handler.admin = true

// feature izafi
handler.command.push(...PLUS_FEATURES)
handler.hide.push(...PLUS_FEATURES)

export default handler
