// cr: Abdul MD
import { dioRun, dioRegister } from '../../lib/engine/plugins.js'
import { oneCommand } from '../../lib/engine/plugins.js'

// ───────── logika feature (pehle wala mein lib/) ─────────
const feature = (module, exports, require) => {
        // Icebreaker & Riddle. Jawab Riddle recognized Automatic se chat normal (hook before), baghair zaroorat hai command.
        //   .topik [chill|mazedar|mein|Work] topik obrolan pemecah suasana
        //   .teka Riddle Random; jawab seedha ke zariye chat normal
        //   .tekamenyerah                      dikhayein jawabannya
        const { B } = require('../../lib/style')
        const pick = (a) => a[Math.floor(Math.random() * a.length)]
        const TOPIK = {
          santai: ['Makanan apa yang tidak pernah bikin kamu bosan?', 'Song kya jo dobara aksar aap play karein Week ye?', 'Agar aaj Holiday total, aap bakal ngapain?', 'Drink favoritmu waqt Rain kya?', 'Film ya series aakhri jo aap watch karein, worth it nahi?', 'Kebiasaan kecilmu yang aneh tapi bikin nyaman apa?'],
          seru: ['Kalau bisa punya satu kekuatan super, kamu pilih apa?', 'Aap zyada select karein sakta fly ya sakta disappeared? Kyun?', 'Agar zaroori Alive mein ek Country dauran setahun, select karein kahan?', 'Animal kya jo sab se cocok toh maskot is Group?', 'Agar aap toh Character anime, aap chahte hain toh kaun?', 'Makanan apa yang kamu rela makan seumur hidup, tapi cuma itu?'],
          dalam: ['Apa hal kecil yang akhir-akhir ini bikin kamu bersyukur?', 'Lesson Biggest jo Aapko mila Year ye kya?', 'Agar sakta de raha hai nasihat ke khud 5 Year phir, kya isinya?', 'Kya ek hal jo chahte hain aap try karein pehle Year ye habis?', 'Kaun log jo sab se berpengaruh mein hidupmu, aur kyun?', 'Apa definisi "cukup" menurutmu?'],
          kerja: ['Tools atau aplikasi apa yang paling menghemat waktumu?', 'Tips produktif sahi wala-sahi Success buatmu kya?', 'Job dream kecilmu Time SD wo kya?', 'Skill naya kya jo chahte hain aap pelajari Year ye?', 'Agar sakta change karein ek hal mein rutinitas Work/belajarmu, kya?', 'Kamu tim begadang atau tim bangun pagi?'],
        }
        const TEKA = [
          ['Apa yang makin diambil makin besar?', ['lubang']], ['Benda apa yang punya gigi tapi tidak bisa menggigit?', ['sisir']],
          ['Aku punya kota tanpa rumah, hutan tanpa pohon, dan sungai tanpa air. Apakah aku?', ['peta']], ['Apa yang bisa berlari tapi tidak punya kaki?', ['air', 'sungai']],
          ['Semakin dikeringkan semakin basah. Apa itu?', ['handuk']], ['Apa yang selalu datang tapi tidak pernah tiba?', ['besok', 'hari esok']],
          ['Punya kepala dan ekor tapi tidak punya badan. Apa itu?', ['koin', 'Money Coins', 'uang logam']], ['Apa yang ada di tengah-tengah kata "Paris"?', ['r', 'huruf r']],
          ['Semakin tinggi aku, semakin pendek aku. Apakah aku?', ['lilin']], ['Benda apa yang harus dipecahkan dulu baru bisa dipakai?', ['telur']],
          ['Apa yang bisa dipecahkan tanpa disentuh?', ['janji']], ['Punya jarum tapi tidak menjahit, punya angka tapi bukan buku. Apa itu?', ['jam']],
          ['Apa yang naik terus tapi tidak pernah turun?', ['umur', 'usia']], ['Aku selalu mengikutimu saat ada cahaya dan hilang saat gelap. Apakah aku?', ['bayangan']],
          ['Pagi berkaki empat, siang berkaki dua, sore berkaki tiga. Siapa dia?', ['manusia']], ['Apa yang bisa keliling dunia tapi tetap diam di pojok?', ['perangko', 'prangko']],
          ['Ringan seperti bulu, tapi orang kuat pun tak sanggup menahannya lebih dari beberapa menit. Apa itu?', ['napas', 'nafas']],
        ]
        const norm = (s) => String(s || '').toLowerCase().replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim()
        const live = new Map()   // chat -> { q, a, at }
        const TTL = 5 * 60000

        module.exports = {
          name: 'topik', alias: ['icebreaker', 'teka', 'tekamenyerah'], category: 'fun', noLimit: true, cmds: ['topik', 'riddle', 'tekamenyerah'],
          desc: 'Topik pemecah suasana aur Riddle (jawab ke zariye chat normal, baghair command)',
          run: async ({ m, command, args, prefix, reply }) => {
            if (command === 'tekamenyerah') {
              const s = live.get(m.chat); if (!s || Date.now() - s.at > TTL) return reply(`Nahi maujood hai Riddle on. Shuru karein ke sath ${prefix}riddle`)
              live.delete(m.chat); return reply(`🏳️ Jawabannya: *${s.a[0]}*`)
            }
            if (command === 'teka' || command === 'tekateki') {
              const old = live.get(m.chat); if (old && Date.now() - old.at <= TTL) return reply(`🧩 ${B('RIDDLE ACTIVE')}\n${old.q}\n\n_Jawab seedha ke zariye chat, ya ${prefix}tekamenyerah._`)
              const [q, a] = pick(TEKA); live.set(m.chat, { q, a, at: Date.now() })
              return reply(`🧩 ${B('RIDDLE')}\n${q}\n\n_Jawab seedha ke zariye chat (baghair command). Surrender? ${prefix}tekamenyerah_`)
            }
            const k = String(args[0] || '').toLowerCase(), key = TOPIK[k] ? k : pick(Object.keys(TOPIK))
            return reply(`💬 ${B('TOPIK OBROLAN')} — ${key}\n${pick(TOPIK[key])}\n\n_Kategori: ${Object.keys(TOPIK).join(' • ')}_`)
          },
          before: async ({ m, budy, sock }) => {
            const s = live.get(m.chat); if (!s) return false
            if (Date.now() - s.at > TTL) { live.delete(m.chat); return false }
            const t = norm(budy); if (!t || t.length > 40) return false
            if (!s.a.some(a => t === a || (a.length > 2 && new RegExp(`(^| )${a}( |$)`).test(t)))) return false
            live.delete(m.chat)
            await sock.sendMessage(m.chat, { text: `🎉 Sahi, @${m.sender.split('@')[0]}! Jawabannya *${s.a[0]}*.`, mentions: [m.sender] }, { quoted: m }).catch(() => {})
            return true
          },
        }
    }

const libs = {
    style: (module) => {
        const B = (t) => String(t ?? '').replace(/[A-Za-z0-9]/g, (c) => {
            const k = c.charCodeAt(0)
            return String.fromCodePoint(k >= 97 ? 0x1D41A + k - 97 : k >= 65 ? 0x1D400 + k - 65 : 0x1D7CE + k - 48)
        })
        const plain = (t) => String(t ?? '').normalize('NFKC').replace(/[\u{13000}-\u{1342F}]/gu, '').replace(/\s+/g, ' ').trim()
        const cut = (t, n) => { const a = Array.from(String(t ?? '')); return a.length > n ? a.slice(0, n - 1).join('') + '…' : a.join('') }
        module.exports = { B, plain, cut, fx: (t) => t, ancientize: (t) => t, content: (c) => c, on: () => false }
    },
}

dioRegister("fun/icebreaker", feature, libs)

let handler = (m, ctx) => dioRun("fun/icebreaker", m, ctx)

handler.command = ['icebreaker', 'riddle', 'tekamenyerah', 'topik']
handler.hide = ["icebreaker"]
handler.help = ["topik", "riddle", "tekamenyerah"]
handler.tags = ['fun']

const __plugin = handler

// ek command = naam file; command purana toh sub-command
export default oneCommand(__plugin, 'icebreaker')
