// cr: Abdul MD
const { createStore } = require('../../lib/store')
const { rp, parseAmount } = require('../../lib/game')
const { userOf } = require('../../lib/utils')

const store = createStore('Money', { users: {} })
const MAX = 500
const tx = (sender) => (store.data.users[userOf(sender)] ||= [])
const monthKey = (t) => new Date(t).toLocaleDateString('en-CA', { timeZone: 'Asia/Jakarta' }).slice(0, 7)
const BULAN = ['Januari', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'Desember']

module.exports = {
  name: 'uang',
  command: ['money', 'keuangan', 'catatuang'],
  category: 'tools',
  desc: 'Pencatat keuangan Private: pemasukan, pengeluaran, summary Monthly',
  usage: 'bahir niklein <jumlah> <note> | dakhil hon <jumlah> <note> | delete karein <no>',
  run: async ({ sender, args, prefix, reply }) => {
    const items = tx(sender)
    const sub = (args[0] || '').toLowerCase()

    if (['keluar', 'enter karein', 'out', 'in'].includes(sub)) {
      const amount = parseAmount(args[1], null)
      if (!amount || amount < 1) return reply(`Format: ${prefix}Money ${sub} <jumlah> <note>\nMisaal: ${prefix}Money ${sub} ${sub.startsWith('m') || sub === 'in' ? '5jt Salary' : '25rb eat afternoon'}`)
      if (items.length >= MAX) items.shift()
      const type = sub === 'masuk' || sub === 'in' ? 'in' : 'out'
      items.push({ type, amount, note: args.slice(2).join(' ').slice(0, 80) || '-', at: Date.now() })
      store.save()
      return reply(`${type === 'in' ? '📥 Pemasukan' : '📤 Pengeluaran'} dicatat: ${rp(amount)} — ${items[items.length - 1].note}\nDekhein summary: ${prefix}Money`)
    }

    if (sub === 'hapus' || sub === 'del') {
      const n = parseInt(args[1], 10)
      const thisMonth = items.map((x, i) => ({ x, i })).filter(({ x }) => monthKey(x.at) === monthKey(Date.now()))
      if (!thisMonth[n - 1]) return reply(`Number ghalat hai. Number maujood hai di list ${prefix}Money`)
      const [gone] = items.splice(thisMonth[n - 1].i, 1)
      store.save()
      return reply(`🗑️ Delete kiya gaya: ${gone.type === 'in' ? 'enter karein' : 'exit'} ${rp(gone.amount)} — ${gone.note}`)
    }

    // summary mahina ye
    const key = monthKey(Date.now())
    const month = items.filter((x) => monthKey(x.at) === key)
    if (!month.length) return reply(`Abhi nahi maujood hai note mahina ye.\n${prefix}paise bahir niklein 25rb eat afternoon\n${prefix}paise dakhil hon 5jt Salary`)
    const inn = month.filter((x) => x.type === 'in').reduce((a, b) => a + b.amount, 0)
    const out = month.filter((x) => x.type === 'out').reduce((a, b) => a + b.amount, 0)
    const [y, m] = key.split('-').map(Number)
    const day = (t) => new Date(t).toLocaleDateString('id-ID', { timeZone: 'Asia/Jakarta', day: 'numeric', month: 'short' })
    await reply(
      [
        `💰 *KEUANGAN ${BULAN[m - 1].toUpperCase()} ${y}*`,
        '',
        `📥 Pemasukan : ${rp(inn)}`,
        `📤 Pengeluaran: ${rp(out)}`,
        `⚖️ Balance      : ${inn - out < 0 ? '-' : ''}${rp(Math.abs(inn - out))}`,
        '',
        '*Transaction aakhri*',
        ...month.slice(-8).map((x, i, a) => `${month.length - a.length + i + 1}. ${x.type === 'in' ? '📥' : '📤'} ${rp(x.amount)} • ${x.note} (${day(x.at)})`),
        '',
        `${prefix}paise delete karein <no> ke liye delete kar raha`
      ].join('\n')
    )
  }
}
