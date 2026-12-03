// cr: Abdul MD
import { adapt } from '../../lib/engine/plugins.js'
import { kartu, gagal, contoh } from '../../lib/core/data.js'

let handler = async (m, { args, usedPrefix, command }) => {
  const user = global.kdb.data.users[m.sender]
  const jumlah = Math.floor(Number(args[0]))

  if (!user.atm) return m.reply(gagal('Aapne abhi nahi ke paas hai ATM 💳'))
  if (!jumlah || jumlah < 1) return m.reply(contoh(`${usedPrefix + command} 5000`))
  if (user.bank < jumlah) return m.reply(gagal('Balance bank kaafi nahi hai 🏦'))

  user.bank -= jumlah
  user.money += jumlah

  m.reply(kartu('Penarikan Success', [
    ['Ditarik', jumlah],
    ['Sisa saldo bank', user.bank],
    ['Uang di dompet', user.money],
  ], 'Mat boros ya~'))
}

handler.help = ['withdraw <jumlah>']
handler.tags = ['economy']
handler.command = /^withdraw$/i

export default adapt(handler, { category: 'economy' })
