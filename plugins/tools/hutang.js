// cr: Abdul MD
// .hutang — catat Debt-piutang Private
const { createStore } = require('../../lib/store')
const { userOf, rp } = require('../../lib/fx')
const { parseMoney } = require('../../lib/uitext')
const store = createStore('Debt', { users: {} })
module.exports = {
  name: 'hutang', command: ['debt', 'piutang', 'utang'], category: 'tools', emoji: '📒', desc: 'Catat Debt & piutang Private', usage: 'pinjam <naam> <jumlah> [ket] | Debt <naam> <jumlah> [ket] | list | lunas <no>',
  run: async ({ sender, args, prefix, reply }) => {
    const me = userOf(sender); const L = (store.data.users[me] ||= [])
    const sub = (args[0] || 'list').toLowerCase()
    if (['pinjam', 'Debt', 'piutang', 'hutang'].includes(sub) && args.length >= 3) {
      const n = parseMoney(args[2]); const who = args[1]
      if (!n || n <= 0) return reply(`Misaal: ${prefix}Debt pinjam Andi 50rb eat afternoon\n(${prefix}Debt Debt Budi 100rb → aap jo berhutang)`)
      if (L.length >= 50) return reply('Note bhara hua (50). Lunasi pehle kuch.')
      const type = sub === 'utang' || sub === 'hutang' ? 'owe' : 'lent'
      L.push({ who, n, note: args.slice(3).join(' '), type, at: Date.now() }); store.save()
      return reply(type === 'lent' ? `📒 Dicatat: *${who}* berhutang ${rp(n)} padamu.` : `📒 Dicatat: aap berhutang ${rp(n)} ke *${who}*.`)
    }
    if (sub === 'lunas') {
      const i = parseInt(args[1], 10) - 1; if (!L[i]) return reply('Number nahi maujood hai.')
      const [x] = L.splice(i, 1); store.save(); return reply(`✅ Lunas: ${x.who} — ${rp(x.n)}`)
    }
    if (sub === 'reset') { store.data.users[me] = []; store.save(); return reply('Sab note delete kiya gaya.') }
    if (!L.length) return reply(`📒 *DEBT-PIUTANG*\n\nAbhi nahi maujood hai note.\n➥ ${prefix}Debt pinjam Andi 50rb (Andi Debt ke aap)\n➥ ${prefix}Debt Debt Budi 20rb (aap Debt ke Budi)`)
    const lent = L.filter((x) => x.type === 'lent').reduce((a, b) => a + b.n, 0), owe = L.filter((x) => x.type === 'owe').reduce((a, b) => a + b.n, 0)
    await reply(`📒 *DEBT-PIUTANG*\n\n▬ *Piutang (hakmu):* ${rp(lent)}\n▬ *Debt (kewajibanmu):* ${rp(owe)}\n▬ *Neto:* ${rp(Math.abs(lent - owe))} ${lent >= owe ? '(aap Profit)' : '(aap abhi bhi berhutang)'}\n\n${L.map((x, i) => `${i + 1}. ${x.type === 'lent' ? '⬅️' : '➡️'} ${x.who} • ${rp(x.n)}${x.note ? ` • ${x.note}` : ''}`).join('\n')}\n\n💡 ${prefix}Debt lunas <no>`)
  }
}
