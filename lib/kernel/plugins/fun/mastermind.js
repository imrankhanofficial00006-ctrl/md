// cr: Abdul MD
import { dioRegister, dioRun, dioWib, persist, rpgUser } from '../../lib/engine/plugins.js'
import { oneCommand } from '../../lib/engine/plugins.js'

// ───────── logika feature (pehle wala mein lib/) ─────────
const feature = (module, exports, require) => {
        // .mastermind — Guess karein 4 number khufiya (number nahi maujood hai jo kembar). Bot de raha hai Hint exact / ghalat jagah.
        // Sab shakhs chat mein ijazat guessing: bhejein 4 number sirf (example 4271). 10 chance, 5 minute. Jeet gaye = Paise.
        const R = require('../../lib/rpg')
        const ST = require('../../lib/style')
        const games = new Map() // chat -> { secret, tries[], timer }
        const rnd = (n) => Math.floor(Math.random() * n)
        const secret = () => { const d = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]; for (let i = 9; i > 0; i--) { const j = rnd(i + 1);[d[i], d[j]] = [d[j], d[i]] } return d.slice(0, 4).join('') }
        const score = (s, g) => { let hit = 0, near = 0; for (let i = 0; i < 4; i++) { if (g[i] === s[i]) hit++; else if (s.includes(g[i])) near++ } return { hit, near } }
        const MAX = 10
        const board = (g) => g.tries.map((t, i) => `${String(i + 1).padStart(2)}. ${t.g}  →  ${t.hit} tepat, ${t.near} ghalat jagah`).join('\n')
        const stop = (chat) => { const g = games.get(chat); if (g) clearTimeout(g.timer); games.delete(chat) }

        module.exports = {
          name: 'mastermind', alias: ['bullcow', 'tebakangka4'], category: 'fun', cmds: ['mastermind'],
          desc: 'Guess karein 4 number khufiya ke sath Hint exact/ghalat jagah (jeet gaye sakta hai Paise)',
          run: async ({ sock, m, reply, args, prefix }) => {
            const sub = String(args[0] || '').toLowerCase(), g = games.get(m.chat)
            if (sub === 'nyerah' || sub === 'stop') { if (!g) return reply('Nahi maujood hai Game jo walking.'); stop(m.chat); return reply(`Surrender? Angkanya hai *${g.secret}*`) }
            if (sub === 'papan' && g) return reply(`${ST.B('MASTERMIND')}\n━━━━━━━━━━━━━━━━━━━━\n${g.tries.length ? board(g) : 'Abhi maujood nahi hai tebakan.'}\n\nRemaining chance: ${MAX - g.tries.length}`)
            if (g) return reply(`Game abhi bhi walking (${MAX - g.tries.length} chance dobara). Bhejein 4 number ke liye guessing, ya ${prefix}mastermind Surrender`)
            const ng = { secret: secret(), tries: [] }
            ng.timer = setTimeout(() => { if (games.get(m.chat) === ng) { games.delete(m.chat); sock.sendMessage(m.chat, { text: `Waqt khatam! Angkanya hai *${ng.secret}*` }).catch(() => {}) } }, 300000)
            games.set(m.chat, ng)
            reply(`${ST.B('MASTERMIND')}\n━━━━━━━━━━━━━━━━━━━━\nMain save kar raha hai *4 number different* (0-9).\n\n• *exact* = number sahi mein jagah sahi\n• *ghalat jagah* = number maujood hai, posisinya keliru\n\nSend karein 4 number ke liye guessing, misaal: *4271*\n${MAX} chance • 5 minute • ${prefix}mastermind Board / Surrender`)
          },
          before: async ({ sock, m, budy }) => {
            const g = games.get(m.chat); if (!g || !budy) return false
            const t = String(budy).trim()
            if (!/^\d{4}$/.test(t) || new Set(t).size !== 4) return false
            if (g.tries.some(x => x.g === t)) { await sock.sendMessage(m.chat, { text: `Number *${t}* ho chuka kabhi guessed.` }, { quoted: m }); return true }
            const { hit, near } = score(g.secret, t); g.tries.push({ g: t, hit, near })
            if (hit === 4) {
              stop(m.chat)
              const reward = 60 * (MAX - g.tries.length + 1) + 100, u = R.get(m.sender)
              let bonus = '\n_(Ke liye Character ke sath .rpgstart ke liye mila Reward gold)_'
              if (u) { const got = R.addGold(u, reward); R.save(); bonus = `\n+${R.fmt(got)} Paise` }
              await sock.sendMessage(m.chat, { text: `Sahi! @${m.sender.split('@')[0]} guessing *${g.secret}* mein ${g.tries.length} kali.${bonus}\n\n${board(g)}`, mentions: [m.sender] }, { quoted: m })
              return true
            }
            if (g.tries.length >= MAX) { stop(m.chat); await sock.sendMessage(m.chat, { text: `Chance khatam! Angkanya hai *${g.secret}*\n\n${board(g)}` }, { quoted: m }); return true }
            await sock.sendMessage(m.chat, { text: `${board(g)}\n\nRemaining chance: ${MAX - g.tries.length}` }, { quoted: m })
            return true
          },
        }
    }

const libs = {
    rpg: (module) => {
        const fmt = (n) => Math.floor(n).toLocaleString('id-ID')
        const user = (jid) => rpgUser(jid)
        module.exports = {
            fmt, today: dioWib, save: () => persist(),
            get: (jid) => (jid ? user(jid) : null),
            addGold: (u, n) => { const v = Math.floor(Number(n) || 0); u.money = (Number(u.money) || 0) + v; return v },
            addExp: (u, n) => { const v = Math.floor(Number(n) || 0); u.exp = (Number(u.exp) || 0) + v; return { amt: v, up: false, lvl: u.level || 1 } }
        }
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

dioRegister("fun/mastermind", feature, libs)

let handler = (m, ctx) => dioRun("fun/mastermind", m, ctx)

handler.command = ['mastermind', 'bullcow', 'tebakangka4']
handler.hide = ["bullcow", "tebakangka4"]
handler.help = ["mastermind"]
handler.tags = ['fun']

const __plugin = handler

// ek command = naam file; command purana dibuang (alias)
export default oneCommand(__plugin, 'mastermind', { subs: false })
