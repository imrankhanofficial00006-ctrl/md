// cr: Abdul MD
import { dioRun, dioRegister } from '../../lib/engine/plugins.js'
import { oneCommand } from '../../lib/engine/plugins.js'

// ───────── logika feature (pehle wala mein lib/) ─────────
const feature = (module, exports, require) => {
        // Hiburan halka: roast (bercanda, nahi khurdura), puji, would-you-rather, number khufiya
        const { targets, tag } = require('../../lib/grouputil'), ST = require('../../lib/style')
        const pick = (a) => a[Math.floor(Math.random() * a.length)]
        const ROAST = ['{x} itu orangnya konsisten: konsisten bilang "sebentar lagi" padahal sudah 2 jam.', 'Battery {x} aksar habis, milta julta himmmat Monday morning.', '{x} kaha chahte hain sleep fast, phir scroll pahunch gaya Sunrise.', 'Agar patience {x} diukur, hasilnya sama ke sath Signal mein lift: missing.', '{x} hamesha "OTW", halanke abhi nahi bath.', 'Fridge {x} isinya sirf Hope aur Water.', '{x} sakta find kiya chat purana mein 3 second, lekin key Motorcycle zaroorat hai 30 minute.', 'Notification {x} zyada busy se Life sosialnya (aur wo Group promo).', '{x} wo multitasking: panik, rebahan, aur Bhook lagi hai sekaligus.', 'Alarm {x} ada 9, yang bangun tetap yang ke-10: ibunya.']
        const PUJI = ['{x} itu seperti Wi-Fi gratis: bikin semua orang senang saat hadir.', '{x} ke paas hai aura jo banayein is Group zyada halka garam. Shukriya maujood hai!', 'Agar maujood hai award Dost Best, {x} ho chuka enter karein nominasi Fixed.', '{x} hai proof ke log accha wo real.', 'Tawa {x} menular, aur wo aset langka.', '{x} hamesha maujood hai waqt needed. Salut!', 'Brain {x} encer, hatinya zyada encer dobara (maksudnya accha).', 'Dunia butuh lebih banyak orang seperti {x}.']
        const WYR = [['punya kemampuan terbang', 'punya kemampuan menghilang'], ['selalu telat 10 menit', 'selalu kecepatan 20 menit lebih awal'], ['makan nasi terus seumur hidup', 'makan mi terus seumur hidup'], ['tinggal di pantai', 'tinggal di pegunungan'], ['bisa baca pikiran', 'bisa melihat masa depan'], ['tidak pernah bosan', 'tidak pernah lelah'], ['liburan ke luar angkasa', 'liburan ke dasar laut'], ['jadi orang paling pintar', 'jadi orang paling beruntung'], ['hidup tanpa musik', 'hidup tanpa film'], ['bisa bicara dengan hewan', 'bisa bicara semua bahasa manusia'], ['kerja dari rumah selamanya', 'kerja sambil keliling dunia'], ['selalu hujan di akhir pekan', 'selalu panas terik di hari kerja']]
        const secret = new Map()   // chat -> { n, tries, t }

        module.exports = {
          name: 'roast', alias: ['puji', 'wyr', 'pilihan', 'angka', 'tebakangka'], category: 'fun', cmds: ['roast', 'puji', 'wyr', 'tebakangka'], noLimit: true,
          desc: 'Roast bercanda, puji, would-you-rather, aur Guess karein number 1-100',
          run: async ({ sock, m, text, command, prefix, reply }) => {
            const send = (t, mentions = []) => sock.sendMessage(m.chat, { text: t, mentions }, { quoted: m })
            if (command === 'roast' || command === 'puji') {
              const t = targets(m, text)[0] || m.sender
              return send(`${ST.B(command.toUpperCase())}\n━━━━━━━━━━━━━━━━━━━━\n` + pick(command === 'roast' ? ROAST : PUJI).replace(/\{x\}/g, tag(t)) + (command === 'roast' ? '\n\n_Bercanda ya, mat emotional._' : ''), [t])
            }
            if (command === 'wyr' || command === 'pilihan') { const [a, b] = pick(WYR); return reply(`${ST.B('WOULD YOU RATHER')}\n━━━━━━━━━━━━━━━━━━━━\nSelect karein ek:\n\n🅰️ ${a}\n\n🅱️ ${b}\n\n_Balas A ya B beserta alasanmu!_`) }
            // Guess karein number: .tebakangka (shuru karein) phir .number <n>
            const n = parseInt(text, 10), g = secret.get(m.chat)
            if (command === 'tebakangka' || !g) {
              if (command === 'angka' && !g && !Number.isNaN(n)) return reply(`Abhi nahi maujood hai Game. Shuru karein: ${prefix}tebakangka`)
              const ng = { n: 1 + Math.floor(Math.random() * 100), tries: 0 }; secret.set(m.chat, ng)
              setTimeout(() => { if (secret.get(m.chat) === ng) secret.delete(m.chat) }, 10 * 60 * 1000)
              return reply(`${ST.B('GUESS KAREIN NUMBER')}\n━━━━━━━━━━━━━━━━━━━━\nMain select kar raha hai number 1-100.\nGuess karein ke sath: ${prefix}number <number>\nTime 10 minute, sab member chat ijazat guessing.`)
            }
            if (!(n >= 1 && n <= 100)) return reply(`Guess karein number 1-100: ${prefix}number <number>`)
            g.tries++
            if (n === g.n) { secret.delete(m.chat); return send(`Sahi! Angkanya *${g.n}*. @${m.sender.split('@')[0]} jeet gaye baad ${g.tries} tebakan.`, [m.sender]) }
            return reply(`${n} bohot zyada ${n < g.n ? 'CHOTA ⬆️' : 'BADA ⬇️'}  (tebakan ke-${g.tries})`)
          },
        }
    }

const libs = {
    grouputil: (module) => {
        const clean = (s) => String(s || '').replace(/[^0-9]/g, '')
        const targets = (m, text) => {
            const set = new Set()
            for (const j of m.mentionedJid || []) set.add(j)
            if (m.quoted && m.quoted.sender) set.add(m.quoted.sender)
            for (const w of String(text || '').split(/[\s,]+/)) {
                const n = clean(w)
                if (n.length >= 8 && n.length <= 15) set.add(n + '@s.whatsapp.net')
            }
            return [...set]
        }
        module.exports = { targets, tag: (jid) => '@' + String(jid).split('@')[0], clean }
    },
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

dioRegister("fun/roast", feature, libs)

let handler = (m, ctx) => dioRun("fun/roast", m, ctx)

handler.command = ['roast', 'Number', 'Options', 'puji', 'tebakangka', 'wyr']
handler.hide = ["pilihan", "angka"]
handler.help = ["roast", "puji", "wyr", "tebakangka"]
handler.tags = ['fun']

const __plugin = handler

// ek command = naam file; command purana toh sub-command
export default oneCommand(__plugin, 'roast')
