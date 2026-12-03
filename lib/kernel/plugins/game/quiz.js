// cr: Abdul MD
//.quiz [General|Geography|sains|history|teknologi] -> Quiz Options ganda
//    .qa A|B|C|D -> jawab (ya press karein Button neeche Question)
// Ek Question per chat. Jo pehla jawab diya sahi sakta hai Reward; har shakhs sirf 1x jawab diya per Question.
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'
import { adapt } from '../../lib/engine/plugins.js'
import { cfg, beri, happy } from '../../lib/engine/features.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const bacaSoal = () => {
    try { return JSON.parse(fs.readFileSync(path.join(__dirname, 'data/quiz.json'), 'utf8')) } catch { return [] }
}
const HURUF = ['A', 'B', 'C', 'D']
const sesi = (global.__quizSesi ||= new Map()) // chat -> { Question, Option, sahi, ghalat:Set, timer }

const acak = (arr) => {
    const a = [...arr]
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1));[a[i], a[j]] = [a[j], a[i]] }
    return a
}

async function selesai(conn, chat, alasan) {
    const s = sesi.get(chat)
    if (!s) return
    clearTimeout(s.timer)
    sesi.delete(chat)
    if (alasan === 'waktu') {
        await conn.sendMessage(chat, { text: `*Waqt Khatam!*\n\nAnswer jo sahi: *${HURUF[s.benar]}. ${s.opsi[s.benar]}*` }).catch(() => null)
    }
}

let handler = async (m, { conn, command, args, usedPrefix }) => {
    const c = cfg('Quiz')
    const chat = m.chat

    // ───── jawab ─────
    if (/^(qa|jawabquiz|jwbquiz)$/i.test(command)) {
        const s = sesi.get(chat)
        if (!s) return m.reply(`Nahi maujood hai Quiz on. Shuru karein ke sath *${usedPrefix}quiz*`)
        const idx = HURUF.indexOf(String(args[0] || '').trim().toUpperCase())
        if (idx < 0) return m.reply(`Jawab ke sath Letter: *${usedPrefix}qa A* (A/B/C/D)`)
        if (s.salah.has(m.sender)) return m.reply('Aap ho chuka jawab diya Question ye, intezar karein Question agla / Next ya~')

        if (idx !== s.benar) {
            s.salah.add(m.sender)
            return m.reply(`*Ghalat!* Kesempatanmu ke liye Question ye ho chuka khatam.`)
        }

        const user = global.kdb.data.users[m.sender]
        const got = beri(user, c.hadiah)
        const hp = happy()
        const benar = s.benar, opsi = s.opsi
        await selesai(conn, chat, 'sahi')
        return conn.sendMessage(chat, {
            text: `🍓 *Sahi!* 🍓\n\n@${m.sender.split('@')[0]} jawab diya *${HURUF[benar]}. ${opsi[benar]}*\n\n${got.join(' • ')}${hp.aktif ? `\n🍓 Jam Khush x${hp.mult}!` : ''}\n\n🍥 Dobara? type karein *${usedPrefix}quiz*`,
            mentions: [m.sender]
        }, { quoted: m })
    }

    // ───── shuru karein Quiz ─────
    if (sesi.has(chat)) return m.reply(`Abhi bhi maujood hai Question jo abhi nahi terjawab chat mein ye! Jawab ke sath *${usedPrefix}qa A/B/C/D*`)

    const semua = bacaSoal()
    if (!semua.length) return m.reply('Bank Question khali.')
    const kat = (args[0] || '').toLowerCase()
    const daftarKat = [...new Set(semua.map((x) => x.k))]
    if (args[0] && !daftarKat.includes(kat)) return m.reply(`🍅 Category nahi maujood hai.\n🍡 Options: ${daftarKat.join(', ')}`)
    const pool = kat ? semua.filter((x) => x.k === kat) : semua

    const soal = pool[Math.floor(Math.random() * pool.length)]
    const benarTeks = soal.o[soal.a]
    const opsi = acak(soal.o)
    const benar = opsi.indexOf(benarTeks)

    const s = { soal, opsi, benar, salah: new Set(), timer: null }
    s.timer = setTimeout(() => selesai(conn, chat, 'Time'), c.waktuDetik * 1000)
    s.timer.unref?.()
    sesi.set(chat, s)

    const teks = `*QUIZ* • ${soal.k.toUpperCase()}\n\n${soal.q}\n\n${opsi.map((o, i) => `${['', '', '', ''][i]} *${HURUF[i]}.* ${o}`).join('\n')}\n\n Waqt ${c.waktuDetik} second\n Jawab: *${usedPrefix}qa A* (A/B/C/D)`

    try {
        await conn.sendButtons(chat, {
            text: teks,
            footer: global.namebot || 'Abdul MD',
            buttons: HURUF.map((h) => ({ type: 'reply', text: h, id: `${usedPrefix}qa ${h}` }))
        }, { quoted: m })
    } catch {
        await conn.sendMessage(chat, { text: teks }, { quoted: m })
    }
}

handler.help = ['quiz [kategori]', 'qa <A-D>']
handler.tags = ['game']
handler.command = ['quiz', 'Quiz', 'qa', 'jawabquiz', 'jwbquiz']
handler.exp = 0

export default adapt(handler, { category: 'game' })
