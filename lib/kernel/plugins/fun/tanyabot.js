// cr: Abdul MD
import { dioRegister, dioRun, dioSave, dioStore } from '../../lib/engine/plugins.js'
import { oneCommand } from '../../lib/engine/plugins.js'

// ───────── logika feature (pehle wala mein lib/) ─────────
const feature = (module, exports, require) => {
        // Ask Bot: jawab hiburan ke liye sawal iseng. Jawab konsisten ke liye sawal jo sama par din jo sama.
        //   .apakah <sawal> • .kapankah <sawal> • .siapakah <sawal> (group) • .berapakah <sawal> • .8ball <sawal>
        const K = require('../../lib/praktis'), { B } = require('../../lib/style')
        const hash = (s) => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619) } return h >>> 0 }
        const seeded = (arr, seed) => arr[hash(seed) % arr.length]
        const YN = ['Ya, pasti.', 'Lagta hai iya.', 'Ho sakta hai.', 'Peluangnya bada.', 'Kemungkinannya chota.', 'Tidak.', 'Mat bohot zyada umeed hai.', 'Zaroor sirf nahi.', 'Hmm, main shak...', '100% yaqeen!', 'Poochein dobara baad mein ya.', 'Menurut perhitunganku: iya.']
        const BALL = ['Pasti begitu.', 'Baghair keraguan.', 'Ya, zaroor sirf.', 'Aap kar sakte hain mengandalkannya.', 'Lagta hai accha.', 'Sign-tandanya mengarah ke ya.', 'Jawabannya blur, dobara try karein.', 'Poochein dobara baad mein.', 'Zyada accha nahi kukatakan abhi.', 'Konsentrasi aur Ask dobara.', 'Mat umeed hai waise.', 'Jawabanku: nahi.', 'Sumberku kaha nahi.', 'Prospeknya kam accha.', 'Sangat meragukan.']
        const WHEN = (seed) => { const n = 2 + (hash(seed + 'n') % 88); return ['Besok.', 'Week samne.', `${n} din dobara.`, `${1 + (n % 11)} mahina dobara.`, `${1 + (n % 9)} saal dobara.`, 'Sebentar dobara.', 'Baad mein agar ready hai.', 'Nahi hoga kabhi.', 'Aaj bhi!', 'Setelah kamu berhenti menunda-nunda.'] }

        module.exports = {
          name: 'apakah', alias: ['kapankah', 'siapakah', 'berapakah', '8ball', 'bolasihir'], category: 'fun', noLimit: true, cmds: ['apakah', 'kab', 'kaun hai', 'kitna', '8ball'],
          desc: 'Ask Bot: .apakah / .kapankah / .siapakah / .berapakah / .8ball — jawab hiburan',
          run: async ({ sock, m, command, text, prefix, reply, isGroup, groupMetadata }) => {
            const c = command === 'bolasihir' ? '8ball' : command, q = String(text || K.quotedText(m)).trim().replace(/\?+$/, '')
            if (!q) return reply(`🔮 ${B('ASK BOT')}\n${prefix}kya wo pasand main\n${prefix}kab main Rich\n${prefix}kaun hai jo sab se handsome _(group)_\n${prefix}kitna umurku baad mein\n${prefix}8ball main lulus?`)
            const seed = c + '|' + q.toLowerCase() + '|' + K.dayKey(), head = `🔮 ${B('ASK BOT')}\n❓ ${c} ${q}?\n💬 `
            if (c === 'siapakah') {
              if (!isGroup) return reply('✕ .siapakah sirf sakta hai istemal hota hai Group mein.')
              const ps = ((groupMetadata && groupMetadata.participants) || []).map(p => p.id).filter(Boolean)
              if (!ps.length) return reply('✕ List member group nahi terbaca.')
              const who = seeded(ps, seed)
              return sock.sendMessage(m.chat, { text: `${head}*@${String(who).split('@')[0]}*`, mentions: [who] }, { quoted: m })
            }
            const ans = c === 'apakah' ? seeded(YN, seed) : c === '8ball' ? seeded(BALL, seed) : c === 'kapankah' ? seeded(WHEN(seed), seed)
              : `${hash(seed) % 101}${/persen|%|kemungkinan|peluang|yakin/i.test(q) ? '%' : ''}`
            return reply(`${head}*${ans}*`)
          },
        }
    }

const libs = {
    praktis: (module) => {
        const get = (jid, key, fb) => { const d = dioStore().praktis[jid]; return d && d[key] !== undefined ? d[key] : fb }
        const set = (jid, key, val) => { const s = dioStore().praktis; (s[jid] ||= {})[key] = val; dioSave(); return val }
        const all = () => dioStore().praktis
        const TZ = 'Asia/Jakarta'
        const dayKey = (d = new Date()) => new Intl.DateTimeFormat('en-CA', { timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit' }).format(d)
        const addDays = (k, n) => { const d = new Date(k + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10) }
        const BULAN = ['Januari', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'Desember']
        const HARI = ['Minggu', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Sabtu']
        const fmtTanggal = (k) => { const d = new Date(k + 'T00:00:00Z'); return `${HARI[d.getUTCDay()]}, ${d.getUTCDate()} ${BULAN[d.getUTCMonth()]} ${d.getUTCFullYear()}` }
        const rupiah = (n) => 'Rp' + Math.round(n).toLocaleString('id-ID')
        const bar = (f, len = 10) => { const on = Math.round(Math.max(0, Math.min(1, f)) * len); return '█'.repeat(on) + '░'.repeat(len - on) }
        const quotedText = (m) => ((m.quoted && (m.quoted.text || m.quoted.caption)) || '').trim()
        const mentions = (m) => [...new Set([...(m.msg?.contextInfo?.mentionedJid || []), ...(m.mentionedJid || [])])]
        module.exports = { get, set, all, dayKey, addDays, fmtTanggal, rupiah, bar, quotedText, mentions, BULAN, HARI }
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

dioRegister("fun/tanyabot", feature, libs)

let handler = (m, ctx) => dioRun("fun/tanyabot", m, ctx)

handler.command = ['berapakah', '8ball', 'bolasihir']
handler.hide = ["bolasihir"]
handler.help = ["berapakah", "8ball"]
handler.tags = ['fun']

const __plugin = handler

// ek command = naam file; command purana toh sub-command
export default oneCommand(__plugin, 'tanyabot', { as: 'kitna' })
