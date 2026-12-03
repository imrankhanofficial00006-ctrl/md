// cr: Abdul MD
// .adu — MUQABLA BRAIN: Quiz solo ya duel 2–4 Player, sakta hai bareng Partner 💕
//
//   .adu solo [category] main khud (3 Lives, kejar Score & streak)
//   .adu @tag | reply | number   tantang dost      (.adu Partner = tantang pasanganmu)
//   .adu banayein kholein lobi + code (.adu join karein CODE, host: .adu shuru karein)
// izafi mein end: gantian | rebutan | number 3-20 (Amount Question) | category
// jawab: type karein A/B/C/D seedha (baghair dot) ya press karein Button
//
// Mode:
// gantian (default) : bergiliran jaise sambung Word, har shakhs ke paas hai Lives
// rebutan : Question sama ke liye sab, jo sahi duluan sakta hai Points
//
// Har Player ijazat maujood hai chat mein jo different (mis. dua-duanya chat mein Private bot),
// bot meneruskan Question & nateeja chat mein har ek.
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'
import { adapt, rpgUser, persist, getCouple, partnerJid, toPN, tag } from '../../lib/engine/plugins.js'
import { cfg, beri } from '../../lib/engine/features.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const HURUF = ['A', 'B', 'C', 'D']

// global taake Session nahi missing waqt plugin mein-reload
const rooms = (global.__aduRooms ||= new Map()) // id -> room
const idx = (global.__aduIdx ||= new Map())     // jid Player -> id room

// ───────── util ─────────
const acak = (arr) => {
    const a = [...arr]
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1));[a[i], a[j]] = [a[j], a[i]] }
    return a
}
const wibHari = () => new Date(Date.now() + 7 * 3600e3).toISOString().slice(0, 10)
const nomor = (j) => String(j || '').split('@')[0].split(':')[0]
const hati = (n) => (n > 0 ? '❤️'.repeat(Math.min(n, 5)) : '💀')
const fmt = (n) => Number(n || 0).toLocaleString('id-ID')

let _bank
function bank() {
    if (_bank) return _bank
    const baca = (f) => { try { return JSON.parse(fs.readFileSync(path.join(__dirname, 'data', f), 'utf8')) } catch { return [] } }
    // buang Question kembar (sawal & jawab sama, farq Sign read karein sirf)
    const norm = (t) => String(t ?? '').toLowerCase().replace(/[^a-z0-9]/g, '')
    const seen = new Set()
    _bank = [...baca('adu.json'), ...baca('quiz.json')]
        .filter((x) => x?.q && Array.isArray(x.o) && x.o.length >= 2 && x.o[x.a] !== undefined)
        .filter((x) => { const k = norm(x.q) + '|' + norm(x.o[x.a]); return !seen.has(k) && seen.add(k) })
    return _bank
}
const kategori = () => [...new Set(bank().map((x) => x.k))]

const cariRoom = (jid) => { const id = idx.get(jid); return id ? rooms.get(id) : null }
const cariPemain = (room, jid) => room.players.find((p) => p.jid === jid)
const hidup = (room) => room.players.filter((p) => p.nyawa > 0)
const chatsOf = (room) => [...new Set(room.players.map((p) => p.chat))]
const mentionsOf = (room) => room.players.map((p) => p.jid)

async function kirim(room, text, chats = chatsOf(room)) {
    for (const chat of chats) await room.conn.sendMessage(chat, { text, mentions: mentionsOf(room) }).catch(() => null)
}
const bilang = (room, p, text) => room.conn.sendMessage(p.chat, { text, mentions: [p.jid] }).catch(() => null)

function hapusRoom(room) {
    clearTimeout(room.timer); clearTimeout(room.lobi)
    rooms.delete(room.id)
    for (const p of room.players) if (idx.get(p.jid) === room.id) idx.delete(p.jid)
}

const papan = (room) => room.players.map((p) => {
    const nyawa = room.mode === 'rebutan' ? '' : ` ${hati(p.nyawa)}`
    return `• ${tag(p.jid)} — *${p.skor}* Points${nyawa}${p.streak >= 2 ? ` 🔥${p.streak}` : ''}`
}).join('\n')

const totalSoal = (room, c) => room.mode === 'solo' ? c.soloMaks
    : room.mode === 'gantian' ? (room.rounds || c.soalPerPemain) * room.players.length
    : (room.rounds || c.soalRebutan)

// ───────── Question ─────────
function soalBaru(room) {
    const semua = bank().filter((x) => !room.kat || x.k === room.kat)
    let pool = semua.filter((x) => !room.used.has(x.q))
    if (!pool.length) { room.used.clear(); pool = semua }
    const s = pool[Math.floor(Math.random() * pool.length)]
    room.used.add(s.q)
    const benarTeks = s.o[s.a]
    const lain = acak(s.o.filter((_, i) => i !== s.a)).slice(0, 3)
    const opsi = acak([benarTeks, ...lain])
    return { k: s.k, q: s.q, opsi, benar: opsi.indexOf(benarTeks), salah: new Set(), mulai: Date.now(), selesai: false }
}

async function tampil(room) {
    const c = cfg('adu')
    const s = room.q = soalBaru(room)
    room.no++
    const giliran = room.mode === 'rebutan' ? null : room.players[room.cur]
    const total = room.mode === 'solo' ? '' : `/${room.total}`
    const teks =
        `🧠 *MUQABLA BRAIN* • Question ${room.no}${total} • ${s.k.toUpperCase()}\n` +
        (room.mode === 'solo' ? '🎮 Mode solo' : giliran ? `🎯 Turn ${tag(giliran.jid)}` : '⚡ REBUTAN! Sahi wala duluan sakta Points') + '\n\n' +
        `${s.q}\n\n${s.opsi.map((o, i) => `*${HURUF[i]}.* ${o}`).join('\n')}\n\n` +
        `⏱️ ${c.waktuDetik} second • type karein *A/B/C/D*\n──────────\n${papan(room)}`

    for (const chat of chatsOf(room)) {
        const boleh = room.mode === 'rebutan' || (giliran && giliran.chat === chat)
        if (boleh && typeof room.conn.sendButtons === 'function') {
            try {
                await room.conn.sendButtons(chat, {
                    text: teks, mentions: mentionsOf(room), footer: global.namebot || 'Abdul MD',
                    buttons: s.opsi.map((_, i) => ({ type: 'reply', text: HURUF[i], id: `${room.prefix}adu ${HURUF[i]}` }))
                })
                continue
            } catch { /* fall ke Text normal */ }
        }
        await room.conn.sendMessage(chat, { text: teks, mentions: mentionsOf(room) }).catch(() => null)
    }
    clearTimeout(room.timer)
    room.timer = setTimeout(() => waktuHabis(room, s).catch((e) => console.error('[ADU]', e?.message || e)), c.waktuDetik * 1000)
    room.timer.unref?.()
}

const kunci = (s) => `Jawab: *${HURUF[s.benar]}. ${s.opsi[s.benar]}*`

async function lanjut(room) {
    if (rooms.get(room.id) !== room || room.status !== 'play') return
    const c = cfg('adu')
    let akhir = null
    if (room.mode === 'solo') {
        if (room.players[0].nyawa <= 0) akhir = 'Lives'
        else if (room.no >= room.total) akhir = 'Max'
    } else if (room.mode === 'gantian') {
        if (hidup(room).length <= 1) akhir = 'Lives'
        else if (room.no >= room.total) akhir = 'Question'
    } else if (room.no >= room.total) akhir = 'Question'
    else if (room.sepi >= 3) akhir = 'khamosh'
    if (akhir) return selesai(room, akhir)

    if (room.mode !== 'rebutan') {
        let n = room.cur
        do { n = (n + 1) % room.players.length } while (room.players[n].nyawa <= 0)
        room.cur = n
    }
    await new Promise((r) => setTimeout(r, 1500))
    if (rooms.get(room.id) !== room || room.status !== 'play') return
    await tampil(room)
}

async function waktuHabis(room, s) {
    if (rooms.get(room.id) !== room || room.q !== s || s.selesai) return
    s.selesai = true
    let teks = `⏰ *Waqt Khatam!*\n${kunci(s)}`
    if (room.mode === 'rebutan') {
        room.sepi = s.salah.size ? 0 : room.sepi + 1
        room.players.forEach((p) => { p.streak = 0 })
    } else {
        const p = room.players[room.cur]
        p.nyawa--; p.streak = 0
        teks += `\n${tag(p.jid)} kehilangan 1 Lives ${hati(p.nyawa)}${p.nyawa <= 0 ? '\n💀 Tereliminasi!' : ''}`
    }
    await kirim(room, teks)
    await lanjut(room)
}

// ───────── jawab ─────────
async function proses(room, p, i) {
    const s = room.q
    if (room.status !== 'play' || !s || s.selesai) return false
    if (room.mode !== 'rebutan' && room.players[room.cur] !== p) {
        await bilang(room, p, `⏳ ${tag(p.jid)} nahi hai giliranmu, sabar ya~`)
        return true
    }
    if (s.salah.has(p.jid)) { await bilang(room, p, 'Aap pehle hi jawab diya Question ye 😉'); return true }
    if (i < 0 || i >= s.opsi.length) return false
    const c = cfg('adu')

    if (i === s.benar) {
        s.selesai = true
        clearTimeout(room.timer)
        const detik = (Date.now() - s.mulai) / 1000
        const cepat = Math.max(0, Math.round(5 * (1 - detik / c.waktuDetik)))
        p.streak++; p.benar++
        const bonus = p.streak >= 2 ? Math.min(p.streak - 1, 5) : 0
        const poin = 10 + cepat + bonus
        p.skor += poin
        room.sepi = 0
        await kirim(room, `✅ *Sahi!* ${tag(p.jid)} +${poin} Points (${detik.toFixed(1)} dtk${bonus ? ` • streak ${p.streak} 🔥` : ''})\n${kunci(s)}`)
        await lanjut(room)
        return true
    }

    p.streak = 0
    if (room.mode === 'rebutan') {
        s.salah.add(p.jid)
        if (s.salah.size >= room.players.length) {
            s.selesai = true
            clearTimeout(room.timer)
            room.sepi = 0
            await kirim(room, `❌ Sab ghalat!\n${kunci(s)}`)
            await lanjut(room)
        } else {
            await kirim(room, `❌ ${tag(p.jid)} ghalat & Locked mein Question ye. Jo doosra abhi bhi sakta hai jawab!`)
        }
        return true
    }

    s.selesai = true
    clearTimeout(room.timer)
    p.nyawa--
    await kirim(room, `❌ *Ghalat!* ${tag(p.jid)} kehilangan 1 Lives ${hati(p.nyawa)}\n${kunci(s)}${p.nyawa <= 0 ? '\n💀 Tereliminasi!' : ''}`)
    await lanjut(room)
    return true
}

// ───────── shuru karein & khatam ─────────
async function mulai(room) {
    const c = cfg('adu')
    clearTimeout(room.lobi)
    room.status = 'play'
    room.no = 0; room.sepi = 0
    room.total = totalSoal(room, c)
    room.cur = Math.floor(Math.random() * room.players.length)
    room.players.forEach((p) => {
        Object.assign(p, { nyawa: room.mode === 'rebutan' ? 99 : c.nyawa, skor: 0, streak: 0, benar: 0 })
    })
    const info = room.mode === 'solo'
        ? `🎮 *SOLO* • ${c.nyawa} Lives • jawab sebanyak shayad!`
        : room.mode === 'gantian'
            ? `🔁 *GANTIAN* • ${room.total} Question • ${c.nyawa} Lives per shakhs\nGalat / telat = Lives kam ho gaya. Lives khatam = haar gaye.`
            : `⚡ *REBUTAN* • ${room.total} Question • Question sama ke liye sab\nSahi duluan = Points. Ghalat = Locked mein Question wo.`
    await kirim(room, `🧠 *MUQABLA BRAIN STARTED!*\n\n${info}\nKategori: ${room.kat || 'campur'}\n\n${papan(room)}`)
    await new Promise((r) => setTimeout(r, 1200))
    if (rooms.get(room.id) === room) await tampil(room)
}

function dayCap(u, jenis, max) {
    if (!u.aduDay || u.aduDay.t !== wibHari()) u.aduDay = { t: wibHari(), duel: 0, solo: 0 }
    return u.aduDay[jenis] < max
}

async function selesai(room, alasan, penyerah = null) {
    if (rooms.get(room.id) !== room) return
    room.status = 'complete'
    hapusRoom(room)
    const c = cfg('adu')

    if (room.mode === 'solo') {
        const p = room.players[0]
        const u = rpgUser(p.jid)
        let hadiah = ''
        if (p.benar > 0 && dayCap(u, 'solo', c.maxSoloPerHari)) {
            const n = Math.min(p.benar, c.soloMaksHadiah)
            const got = beri(u, Object.fromEntries(Object.entries(c.hadiahSoloPerBenar).map(([k, v]) => [k, v * n])))
            u.aduDay.solo++
            hadiah = `\n🎁 ${got.join(' • ')}`
        } else if (p.benar > 0) hadiah = '\n🎁 Limit Reward solo aaj ho chuka Achieved (Score Fixed Recorded).'
        const rekor = p.skor > (u.aduSoloBest || 0)
        if (rekor) u.aduSoloBest = p.skor
        persist()
        return kirim(room, `🏁 *SOLO Khatam!*\n\n${tag(p.jid)}\n🧮 Score: *${p.skor}*${rekor ? ' 🏆 RECORD NAYA!' : ` (rekor ${u.aduSoloBest})`}\n✅ Sahi: ${p.benar} • ❌ Ghalat/telat: ${room.no - p.benar}${hadiah}\n\nMain dobara: *${room.prefix}adu solo*`)
    }

    // ranking
    const nilai = (p) => (p === penyerah ? -1e9 : 0) + (alasan === 'nyawa' && p.nyawa > 0 ? 1e6 : 0) + p.skor * 1000 + Math.max(0, room.mode === 'gantian' ? p.nyawa : 0)
    const urut = [...room.players].sort((a, b) => nilai(b) - nilai(a))
    const juara = urut.filter((p) => nilai(p) === nilai(urut[0]))
    const seri = juara.length > 1
    const layak = room.no >= c.minSoalHadiah

    const baris = []
    for (const [n, p] of urut.entries()) {
        const u = rpgUser(p.jid)
        const menang = juara.includes(p)
        let got = ''
        if (layak && p !== penyerah) {
            if (dayCap(u, 'duel', c.maxHadiahPerHari)) {
                const h = menang ? (seri ? c.hadiahSeri : c.hadiahMenang) : c.hadiahKalah
                got = ` → 🎁 ${beri(u, h).join(' • ')}`
                u.aduDay.duel++
            } else got = ' → Limit Daily Reward Achieved'
        }
        if (layak) {
            u.aduSkor = (u.aduSkor || 0) + p.skor
            if (seri && menang) u.aduSeri = (u.aduSeri || 0) + 1
            else if (menang) u.aduMenang = (u.aduMenang || 0) + 1
            else u.aduKalah = (u.aduKalah || 0) + 1
        }
        baris.push(`${n + 1}. ${tag(p.jid)} — *${p.skor}* Points • ✅${p.benar}${p === penyerah ? ' • 🏳️ Surrender' : ''}${got}`)
    }

    // bonus Love Point agar do Players ye hai Partner
    let lpTeks = ''
    if (layak && !penyerah && room.players.length === 2 && c.lpPasangan > 0) {
        try {
            const cp = getCouple({ sender: room.players[0].jid }, { touch: false })
            if (cp && cp.pNum === nomor(room.players[1].jid)) {
                if (!cp.rec.aduDay || cp.rec.aduDay.t !== wibHari()) cp.rec.aduDay = { t: wibHari(), n: 0 }
                if (cp.rec.aduDay.n < c.lpMaksPerHari) {
                    cp.rec.aduDay.n++
                    cp.rec.love = (Number(cp.rec.love) || 0) + c.lpPasangan
                    lpTeks = `\n💕 Saath khelein Partner: Love Point +${c.lpPasangan}`
                }
            }
        } catch { /* abaikan */ }
    }
    persist()

    const judul = penyerah ? `🏳️ ${tag(penyerah.jid)} Surrender.\n🏆 Winner: ${juara.map((p) => tag(p.jid)).join(' & ')}`
        : seri ? `🤝 *SERI!* ${juara.map((p) => tag(p.jid)).join(' & ')}`
            : `🏆 Winner: ${tag(juara[0].jid)}`
    const catatan = layak ? '' : `\n\n_(Reward & aadad-o-shumar sirf ke liye game Min ${c.minSoalHadiah} soal.)_`
    await kirim(room, `🏁 *MUQABLA BRAIN Khatam!*\n\n${judul}\n──────────\n${baris.join('\n')}${lpTeks}${catatan}\n\nMain dobara: *${room.prefix}adu*`)
}

// ───────── lobi ─────────
function kodeBaru() {
    const h = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
    let k
    do { k = Array.from({ length: 4 }, () => h[Math.floor(Math.random() * h.length)]).join('') }
    while ([...rooms.values()].some((r) => r.kode === k))
    return k
}

function buatRoom(conn, m, prefix, opt, host, extra = {}) {
    const room = {
        id: `adu_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        kode: kodeBaru(), mode: opt.mode, kat: opt.kat, rounds: opt.rounds, prefix,
        status: 'wait', players: [{ jid: host, chat: m.chat }], used: new Set(),
        q: null, no: 0, cur: 0, sepi: 0, total: 0, timer: null, lobi: null, conn, ...extra
    }
    rooms.set(room.id, room)
    idx.set(host, room.id)
    return room
}

function jadwalLobi(room, detik, pesan) {
    room.lobi = setTimeout(async () => {
        if (rooms.get(room.id) !== room || room.status !== 'wait') return
        hapusRoom(room)
        await kirim(room, pesan)
    }, detik * 1000)
    room.lobi.unref?.()
}

function parseOpt(tokens) {
    const c = cfg('adu')
    const opt = { mode: 'gantian', kat: '', rounds: 0 }
    const kats = kategori()
    for (const t of tokens.map((x) => x.toLowerCase())) {
        if (/^(gantian|giliran|turn)$/.test(t)) opt.mode = 'gantian'
        else if (/^(rebutan|cepat|race)$/.test(t)) opt.mode = 'rebutan'
        else if (/^\d{1,2}$/.test(t)) opt.rounds = Math.min(20, Math.max(3, parseInt(t)))
        else if (kats.includes(t)) opt.kat = t
        else if (/^(campur|acak|semua)$/.test(t)) opt.kat = ''
    }
    return { opt, c }
}

const bantuan = (p) =>
    `🧠 *MUQABLA BRAIN*\nQuiz mazedar banayein khud, berdua, ya bareng Partner!\n\n` +
    `🎮 *Solo*\n• ${p}adu solo [category]\n\n` +
    `⚔️ *Duel*\n• ${p}adu @tag — tantang dost (ya reply pesannya)\n• ${p}muqabla Partner — tantang pasanganmu 💕\n• ${p}muqabla 62812xxxx — tantang ke zariye number (sakta hai se chat Private)\n• ${p}adu banayein — kholein lobi berkode, dost: ${p}muqabla join karein CODE, host: ${p}adu shuru karein\n\n` +
    `🧩 *Izafi* (taruh mein end)\n• *gantian* (default): bergiliran, maujood hai Lives, milta julta sambung Word\n• *rebutan*: Question sama, Fastest & sahi sakta hai Points\n• number 3–20: Amount Question\n• category: ${kategori().join(', ')}\n\n` +
    `Misaal: ${p}muqabla Partner rebutan 10 anime\n\n` +
    `✍️ Jawab ke sath type karein *A/B/C/D* seedha, ya press karein Button.\n📊 ${p}adu top • 🏳️ ${p}adu stop`

// ───────── command ─────────
let handler = async (m, { conn, args, usedPrefix }) => {
    const p = usedPrefix
    const sub = String(args[0] || '').toLowerCase()
    const me = m.sender
    const room = cariRoom(me)

    // jawab ke zariye Button / command: .adu A
    if (/^[a-d]$/i.test(sub)) {
        if (!room || room.status !== 'play') return m.reply(`Nahi maujood hai Muqabla Brain jo on. Shuru karein ke sath *${p}adu*`)
        const pl = cariPemain(room, me)
        return void (await proses(room, pl, HURUF.indexOf(sub.toUpperCase())))
    }

    if (!sub || /^(help|bantuan|menu)$/.test(sub)) return m.reply(bantuan(p))

    if (/^(top|skor|rank|stat)$/.test(sub)) {
        const users = Object.entries(global.kdb?.data?.users || {})
            .filter(([, u]) => (u.aduMenang || 0) + (u.aduKalah || 0) + (u.aduSeri || 0) + (u.aduSoloBest || 0) > 0)
            .sort(([, a], [, b]) => (b.aduMenang || 0) - (a.aduMenang || 0) || (b.aduSoloBest || 0) - (a.aduSoloBest || 0))
        const top = users.slice(0, 10)
        const mine = rpgUser(me)
        const teks = `🏆 *TOP MUQABLA BRAIN*\n\n` +
            (top.length ? top.map(([j, u], i) => `${i + 1}. ${tag(j)} — ${u.aduMenang || 0}M ${u.aduSeri || 0}S ${u.aduKalah || 0}K • solo ${u.aduSoloBest || 0}`).join('\n') : '_Belum maujood hai data._') +
            `\n\n📊 *Aap:* ${mine.aduMenang || 0} jeet gaye • ${mine.aduSeri || 0} seri • ${mine.aduKalah || 0} haar gaye • record solo ${mine.aduSoloBest || 0}\n_(M=jeet gaye S=seri K=haar gaye)_`
        return conn.sendMessage(m.chat, { text: teks, mentions: top.map(([j]) => j) }, { quoted: m })
    }

    // ── henti / Surrender ──
    if (/^(stop|nyerah|menyerah|batal|keluar)$/.test(sub)) {
        if (!room) return m.reply('Aap nahi ho raha mein Session Muqabla Brain.')
        if (room.status === 'wait') {
            if (room.players[0].jid !== me) {
                room.players = room.players.filter((x) => x.jid !== me); idx.delete(me)
                return m.reply('Aap bahir niklein se lobi.')
            }
            hapusRoom(room)
            return kirim(room, '🧠 Lobi Muqabla Brain cancelled.')
        }
        if (room.mode === 'solo') { await kirim(room, '🏳️ Solo stopped.'); return selesai(room, 'stop') }
        if (room.players.length === 2) return selesai(room, 'Surrender', cariPemain(room, me))
        if (room.players[0].jid !== me) return m.reply('Mein Game zyada se 2 shakhs, sirf host jo sakta hai stop kar raha hai.')
        hapusRoom(room)
        return kirim(room, '🧠 Muqabla Brain stopped ki taraf se host (baghair Reward).')
    }

    // ── accept / reject karein challenge (ke zariye command) ──
    if (/^(terima|acc|gas)$/.test(sub)) return void (await balasTantangan(conn, m, true, p))
    if (/^(tolak)$/.test(sub)) return void (await balasTantangan(conn, m, false, p))

    // ho chuka maujood hai Session doosra?
    const sibuk = () => room && m.reply(`Aap abhi bhi mein Session Muqabla Brain (${room.status === 'wait' ? 'lobi' : 'walking'}). Type karein *${p}muqabla stop* pehle ya.`)

    // ── shuru karein lobi ──
    if (sub === 'mulai') {
        if (!room || room.status !== 'wait') return m.reply('Nahi maujood hai lobi jo sakta hai started.')
        if (room.players[0].jid !== me) return m.reply('Sirf host jo sakta hai start kar raha hai.')
        if (room.players.length < 2) return m.reply(`Zaroorat hai Min 2 Player. Share karein code *${room.kode}* (${p}muqabla join karein ${room.kode}).`)
        return mulai(room)
    }

    // ── join karein ──
    if (sub === 'gabung' || sub === 'join') {
        if (sibuk()) return
        const kode = String(args[1] || '').toUpperCase()
        const c = cfg('adu')
        let target = [...rooms.values()].find((r) => r.status === 'wait' && (kode ? r.kode === kode : (r.players.some((x) => x.chat === m.chat) && !r.undang)))
        if (!target) return m.reply(kode ? 'Code lobi nahi mila / start ho chuka hai.' : `Nahi maujood hai lobi chat mein ye. Istemal karein *${p}muqabla join karein CODE*.`)
        if (target.undang && target.undang !== me) return m.reply('Ye challenge privat ke liye shakhs doosra.')
        if (target.players.length >= (target.undang ? 2 : c.maxPemain)) return m.reply('Lobi ho chuka bhara hua.')
        target.players.push({ jid: me, chat: m.chat }); idx.set(me, target.id)
        if (target.undang) return mulai(target)
        return kirim(target, `✅ ${tag(me)} join ho gaya! (${target.players.length}/${c.maxPemain})\n\n${target.players.map((x, i) => `${i + 1}. ${tag(x.jid)}`).join('\n')}\n\nHost (${tag(target.players[0].jid)}) type karein *${p}adu shuru karein*`)
    }

    // ── solo ──
    if (sub === 'solo' || sub === 'sendiri') {
        if (sibuk()) return
        const { opt } = parseOpt(args.slice(1))
        const r = buatRoom(conn, m, p, { ...opt, mode: 'solo' }, me)
        return mulai(r)
    }

    // ── lobi Open ──
    if (sub === 'buat' || sub === 'lobi' || sub === 'room') {
        if (sibuk()) return
        const { opt, c } = parseOpt(args.slice(1))
        const r = buatRoom(conn, m, p, opt, me)
        jadwalLobi(r, c.lobiDetik, '⌛ Lobi Muqabla Brain closed kyunki maujood nahi hai jo start karein.')
        const grup = m.chat.endsWith('@g.us')
        return m.reply(`🧠 *LOBI MUQABLA BRAIN*\nMode: *${opt.mode}* • Category: ${opt.kat || 'campur'}${opt.rounds ? ` • ${opt.rounds} Question` : ''}\nCode: *${r.kode}*\n\n` +
            (grup ? `Jo chahte hain shamil hon type karein *${p}muqabla join karein* (ya ${p}muqabla join karein ${r.kode}).` : `Suruh Partner/temanmu type karein *${p}muqabla join karein ${r.kode}* ke bot ye.`) +
            `\nKe baad ≥2 shakhs, host type karein *${p}adu shuru karein*. (${c.lobiDetik} second)`)
    }

    // ── tantang koi shakhs (tag / reply / number / Partner) ──
    if (sibuk()) return
    const { opt, c } = parseOpt(args)
    let lawan = m.mentionedJid?.[0] || m.quoted?.sender
    const angka = args.find((a) => /^\+?\d{8,15}$/.test(a))
    if (!lawan && angka) lawan = `${angka.replace('+', '')}@s.whatsapp.net`
    if (!lawan && /^(pasangan|doi|pacar|ayang|sayang)$/.test(sub)) {
        const cp = getCouple(m)
        if (!cp) return m.reply(`💔 Aap abhi nahi ke paas hai Partner.\nSearch karein pehle ke sath *${p}shoot @tag*, ya tantang dost: *${p}adu @tag*`)
        lawan = await partnerJid(conn, cp).catch(() => null) || await toPN(conn, cp.partner)
    }
    if (!lawan) {
        if (/^(gantian|giliran|rebutan|cepat|race|campur|acak|semua)$/.test(sub) || kategori().includes(sub) || /^\d{1,2}$/.test(sub)) {
            return m.reply(`Chahte hain Opponent kaun? Tag orangnya: *${p}adu @tag ${args.join(' ')}*\nYa main khud: *${p}adu solo*`)
        }
        return m.reply(bantuan(p))
    }
    lawan = await toPN(conn, lawan)
    if (nomor(lawan) === nomor(me)) return m.reply('Nahi sakta hai menantang diri khud 😅 Koshish karein *' + p + 'adu solo*')
    if (nomor(lawan) === nomor(conn.user?.id)) return m.reply('Main sirf toh Jury 😌')
    if (cariRoom(lawan)) return m.reply('Shakhs wo ho raha playing Muqabla Brain ke sath shakhs doosra.')

    const r = buatRoom(conn, m, p, opt, me, { undang: lawan })
    jadwalLobi(r, c.undanganDetik, `⌛ Challenge Muqabla Brain ke liye ${tag(lawan)} kedaluwarsa.`)
    const info = `Mode: *${opt.mode}* • Category: ${opt.kat || 'campur'}${opt.rounds ? ` • ${opt.rounds} Question` : ''}`
    const teks = `⚔️ *CHALLENGE MUQABLA BRAIN*\n\n${tag(me)} menantang ${tag(lawan)}!\n${info}\n\n${tag(lawan)}, type karein *accept* ya *reject karein* (${c.undanganDetik} second).` +
        (m.chat.endsWith('@g.us') ? '' : `\n_(Agar paigham ye nahi pahunch gaya ke wo, suruh wo type karein ${p}muqabla join karein ${r.kode})_`)
    r.players[0].chat = m.chat
    await conn.sendMessage(m.chat, { text: teks, mentions: [me, lawan] }, { quoted: m })
    // chat mein Private: bhejein bhi Invitation ke DM Opponent
    if (!m.chat.endsWith('@g.us')) {
        await conn.sendMessage(lawan, { text: teks, mentions: [me, lawan] }).catch(() => null)
    }
}

async function balasTantangan(conn, m, terima, prefix) {
    const me = m.sender
    const room = [...rooms.values()].find((r) => r.status === 'wait' && r.undang === me)
    if (!room) return false
    if (!terima) {
        hapusRoom(room)
        await kirim(room, `😅 ${tag(me)} rejected challenge ${tag(room.players[0].jid)}.`, [...new Set([room.players[0].chat, m.chat])])
        return true
    }
    if (cariRoom(me)) { await m.reply(`Complete karein sesimu pehle: *${prefix}adu stop*`); return true }
    room.players.push({ jid: me, chat: m.chat }); idx.set(me, room.id)
    await mulai(room)
    return true
}

// jawab baghair prefix: A/B/C/D, aur accept/reject karein challenge
handler.before = async (m, ctx) => {
    if (m.fromMe || m.isBaileys) return false
    const txt = String(m.text ?? ctx?.text ?? '').trim().toLowerCase().replace(/[.!]+$/, '')
    const conn = ctx?.conn
    const prefix = ctx?.usedPrefix || '.'

    const undangan = [...rooms.values()].find((r) => r.status === 'wait' && r.undang === m.sender)
    if (undangan && /^(terima|acc|accept|gas|ok|oke|siap|ayo|mau)$/.test(txt)) return balasTantangan(conn, m, true, prefix)
    if (undangan && /^(tolak|gamau|nggak|enggak|gak|nanti|skip)$/.test(txt)) return balasTantangan(conn, m, false, prefix)

    if (!/^[a-d]$/.test(txt)) return false
    const room = cariRoom(m.sender)
    if (!room || room.status !== 'play') return false
    const p = cariPemain(room, m.sender)
    if (!p || p.chat !== m.chat) return false
    return proses(room, p, HURUF.indexOf(txt.toUpperCase()))
}

handler.help = ['adu', 'adu solo', 'adu @tag', 'muqabla Partner', 'muqabla ke liye', 'adu top']
handler.tags = ['game']
handler.command = ['adu', 'aduotak', 'kuisduel']
handler.exp = 0

export default adapt(handler, {
    category: 'game',
    customPrefix: /^\s*(?:[a-d]|terima|tolak|acc|accept|gas|ok|oke|siap|ayo|mau|gamau|nggak|enggak|gak|nanti|skip)\s*[.!]*\s*$/i
})
