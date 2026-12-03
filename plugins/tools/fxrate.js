// cr: Abdul MD
// Live Currency Converter (USD, USDT, EUR, GBP, SAR, AED -> PKR)
'use strict'
const axios = require('axios')

module.exports = {
  name: 'fxrate',
  command: ['usdtpkr', 'fxrate', 'pkrconvert'],
  category: 'tools',
  emoji: '💱',
  plain: true,
  desc: 'Live Currency Rate & Converter (USD, SAR, AED, GBP, EUR se PKR)',
  usage: '[amount] [FROM] [TO]',
  run: async ({ command, args, prefix, reply }) => {
    const p = prefix || '.'
    let amount = 1, from = 'USD', to = 'PKR'
    if (command === 'usdtpkr') {
      amount = Math.max(0.01, parseFloat(args[0]) || 1)
    } else if (args.length >= 2) {
      if (!isNaN(parseFloat(args[0]))) {
        amount = parseFloat(args[0])
        from = (args[1] || 'USD').toUpperCase()
        to = (args[2] || 'PKR').toUpperCase()
      } else {
        from = args[0].toUpperCase()
        to = (args[1] || 'PKR').toUpperCase()
      }
    } else if (args.length === 1 && isNaN(parseFloat(args[0]))) {
      from = args[0].toUpperCase()
    }
    if (from === 'USDT') from = 'USD'
    if (to === 'USDT') to = 'USD'
    try {
      const r = await axios.get(`https://open.er-api.com/v6/latest/${encodeURIComponent(from)}`, { timeout: 15000 })
      const rates = r.data?.rates
      if (!rates || !rates[to]) {
        return reply(`❌ Currency code ghalat hai.\n*Example:* \`${p}fxrate 100 USD PKR\` ya \`${p}usdtpkr 50\``)
      }
      const res = amount * rates[to]
      return reply([
        '╭───「 💱 *LIVE CURRENCY RATE* 」───╮',
        `│ 🔹 *Input :* ${amount.toLocaleString()} ${from}`,
        `│ ✅ *Result:* *${res.toLocaleString(undefined, { maximumFractionDigits: 2 })} ${to}*`,
        `│ 📈 *1 ${from} =* ${Number(rates[to]).toFixed(2)} ${to}`,
        '╰──────────────────────────────────╯'
      ].join('\n'))
    } catch {
      return reply('❌ *API Error:* Live exchange rate fetch nahi ho saka.')
    }
  }
}
