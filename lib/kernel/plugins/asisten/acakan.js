// cr: Abdul MD
// Tool Random & pengundian: Wheel keputusan, Winner draw karein, ke liye tim, order Random.
//   .spin a, b, c • .undi <n> a, b, c • .bagitim <jumlah> naam... • .urutan naam... (Group mein baghair list → use karta hai member group)
import { B } from '../../lib/core/data.js'
import { fromSpec } from '../../lib/platform/wa.js'
const shuffle = (a) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]] } return a }
const items = (s) => String(s || '').split(/[,\n|]/.test(s) ? /[,\n|]/ : /\s+/).map(x => x.trim()).filter(Boolean)
const dedupe = (a) => [...new Set(a)]

const spec = {
  name: 'acakan', alias: ['spin', 'undi', 'bagitim', 'urutan'], category: 'asisten', noLimit: true, cmds: ['acakan'],
  desc: 'Wheel keputusan, Winner draw karein, ke liye tim, aur order Random',
  run: async ({ sock, m, command, text, args, prefix, reply, isGroup, groupMetadata }) => {
    const cmd = command === 'roda' ? 'spin' : command === 'acakan' ? 'spin' : command
    const members = () => ((groupMetadata && groupMetadata.participants) || []).map(p => p.id).filter(Boolean)
    const label = (x) => (/@(s\.whatsapp\.net|lid)$/.test(x) ? '@' + x.split('@')[0] : x)
    const send = (t, list) => sock.sendMessage(m.chat, { text: t, mentions: list.filter(x => /@(s\.whatsapp\.net|lid)$/.test(x)) }, { quoted: m })
    const needMsg = { spin: `${prefix}spin Fried Rice, mie Chicken, Meatball`, undi: `${prefix}draw karein 2 Ani, Budi, Citra, Dedi\n_Di group, ${prefix}draw karein 2 select kar raha hai se member._`, bagitim: `${prefix}bagitim 3 Ani Budi Citra Dedi Eka Fani\n_Di group, ${prefix}bagitim 2 membagi member._`, urutan: `${prefix}order Ani, Budi, Citra` }

    if (cmd === 'undi' || cmd === 'bagitim') {
      const n = parseInt(args[0], 10); if (!(n >= 1)) return reply(`☾ ${B(cmd.toUpperCase())}\n${needMsg[cmd]}`)
      let list = dedupe(items(args.slice(1).join(' ') || (m.quoted && (m.quoted.text || m.quoted.caption)) || '')); if (!list.length && isGroup) list = members().slice(0, 200)
      if (!list.length) return reply(`✕ List khali.\n${needMsg[cmd]}`)
      if (cmd === 'undi') {
        if (n > list.length) return reply(`✕ Winner (${n}) zyada bohot se Participant (${list.length}).`)
        const win = shuffle(list).slice(0, Math.min(n, 30))
        return send(`🎉 ${B('RESULT LUCKY DRAW')}\nPeserta: ${list.length} • Winner: ${win.length}\n\n${win.map((w, i) => `${i + 1}. ${label(w)}`).join('\n')}`, win)
      }
      if (n < 2 || n > list.length || n > 20) return reply(`✕ Amount tim zaroori hai 2–${Math.min(20, list.length)} (peserta: ${list.length}).`)
      const teams = Array.from({ length: n }, () => []); shuffle(list).forEach((x, i) => teams[i % n].push(x))
      return send(`🧩 ${B('PEMBAGIAN TIM')}\n${list.length} Participant → ${n} tim\n\n${teams.map((t, i) => `*Tim ${i + 1}* (${t.length})\n${t.map(x => '• ' + label(x)).join('\n')}`).join('\n\n')}`, list)
    }
    const list = items(text || (m.quoted && (m.quoted.text || m.quoted.caption)) || '')
    if (cmd === 'spin') {
      if (list.length < 2) return reply(`☾ ${B('WHEEL KEPUTUSAN')}\n${needMsg.spin}`)
      return reply(`🎡 ${B('WHEEL KEPUTUSAN')}\n${list.slice(0, 20).map(x => '• ' + x).join('\n')}\n\n➤ Hasilnya: *${list[Math.floor(Math.random() * list.length)]}*`)
    }
    if (list.length < 2) return reply(`☾ ${B('ORDER RANDOM')}\n${needMsg.urutan}`)
    return reply(`🔀 ${B('ORDER RANDOM')}\n${shuffle(list).slice(0, 40).map((x, i) => `${i + 1}. ${x}`).join('\n')}`)
  },
}

export default fromSpec(spec)
