// cr: Abdul MD
import { dioRun, dioRegister } from '../../lib/engine/plugins.js'
import { oneCommand } from '../../lib/engine/plugins.js'

// ───────── logika feature (pehle wala mein lib/) ─────────
const feature = (module, exports, require) => {
        // Hiburan tez: suit Opponent bot, lempar Dice, lempar Coins, chunein Random, Ball ajaib
        //   .suit <batu|gunting|kertas>   .dadu [Amount 1-6] .koin   .chunein a | b | c   .tanya <sawal>
        const ST = require('../../lib/style')
        const pick = (a) => a[Math.floor(Math.random() * a.length)]
        const H = (t) => `${ST.B(t)}\n━━━━━━━━━━━━━━━━━━━━\n`

        const SUIT = { batu: 'Stone', gunting: 'Scissors', kertas: 'Paper' }
        const WIN = { batu: 'Scissors', gunting: 'Paper', kertas: 'Stone' }   // key defeat score
        const FACE = ['⚀', '⚁', '⚂', '⚃', '⚄', '⚅']
        const BALL = ['Tentu saja.', 'Bohot shayad.', 'Sign-tandanya mengarah ke ya.', 'Ho sakta hai.', 'Ask dobara baad mein.', 'Abhi nahi clear, dobara try karein.', 'Mat bohot zyada umeed hai.', 'Jawabanku nahi.', 'Bohot diragukan.', 'Takdir berkata lain.']

        module.exports = {
          name: 'suit', alias: ['koin', 'pilih', 'tanya'],   // .dadu dimiliki generatorlive
          category: 'fun', cmds: ['suit', 'Coins', 'select karein', 'tanya'],
          desc: 'Mini hiburan: suit Opponent bot, Dice, Coins, chunein Random, Ball ajaib',
          run: async ({ reply, text, command, prefix }) => {
            const t = String(text || '').trim()
            if (command === 'suit') {
              const me = t.toLowerCase()
              if (!SUIT[me]) return reply(`Chunein: Stone, Scissors, ya Paper.\nMisaal: ${prefix}suit Stone`)
              const bot = pick(Object.keys(SUIT))
              const res = me === bot ? 'SERI' : WIN[me] === bot ? 'AAP WIN KAR GAYE' : 'BOT WIN'
              return reply(`${H('SUIT')}Aap : ${SUIT[me]}\nBot  : ${SUIT[bot]}\n\n*${res}*`)
            }
            if (command === 'dadu') {
              const n = Math.min(6, Math.max(1, parseInt(t) || 1)), r = Array.from({ length: n }, () => Math.floor(Math.random() * 6))
              return reply(`${H('DICE')}${r.map(x => FACE[x]).join(' ')}\nHasil: ${r.map(x => x + 1).join(' + ')}${n > 1 ? ' = *' + r.reduce((a, b) => a + b + 1, 0) + '*' : ''}`)
            }
            if (command === 'koin') return reply(`${H('COINS')}Nateeja: *${Math.random() < 0.5 ? 'IMAGE' : 'NUMBER'}*`)
            if (command === 'pilih') {
              const opts = t.split(/[|,]/).map(x => x.trim()).filter(Boolean)
              if (opts.length < 2) return reply(`Dein Min dua Options, pisahkan ke sath | ya koma.\nMisaal: ${prefix}chunein eat | sleep | main`)
              return reply(`${H('SELECT KAREIN')}Se ${opts.length} Options, bot select kar raha hai:\n*${pick(opts)}*`)
            }
            if (command === 'tanya') {
              if (!t) return reply(`Likhein pertanyaannya.\nMisaal: ${prefix}Ask kya kal Rain?`)
              return reply(`${H('BALL AJAIB')}${t}\n\n*${pick(BALL)}*`)
            }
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

dioRegister("fun/acak", feature, libs)

let handler = (m, ctx) => dioRun("fun/acak", m, ctx)

handler.command = ['koin', 'select karein', 'tanya']
handler.help = ["koin", "select karein", "tanya"]
handler.tags = ['fun']

const __plugin = handler

// ek command = naam file; command purana toh sub-command
export default oneCommand(__plugin, 'Random', { as: 'Coins' })
