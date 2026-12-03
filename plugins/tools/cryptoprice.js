// cr: Abdul MD
// Live Crypto Price Tracker (USD & PKR) — BTC, ETH, SOL, BNB, TON, DOGE, USDT, etc.
'use strict'
const axios = require('axios')

const MAP = {
  btc: 'bitcoin', bitcoin: 'bitcoin',
  eth: 'ethereum', ethereum: 'ethereum',
  sol: 'solana', solana: 'solana',
  bnb: 'binancecoin', ton: 'the-open-network',
  doge: 'dogecoin', xrp: 'ripple', ada: 'cardano',
  trx: 'tron', matic: 'matic-network', usdt: 'tether',
  ltc: 'litecoin', avax: 'avalanche-2', shib: 'shiba-inu', pepe: 'pepe'
}

module.exports = {
  name: 'cryptoprice',
  command: ['cryptoprice', 'coinrate'],
  category: 'tools',
  emoji: '🪙',
  plain: true,
  desc: 'Kisi bhi Crypto coin ka live rate USD aur PKR mein check karein (BTC, ETH, SOL, BNB, TON)',
  usage: '<coin>',
  run: async ({ args, prefix, reply }) => {
    const p = prefix || '.'
    const raw = (args[0] || 'btc').toLowerCase().trim()
    const id = MAP[raw] || raw
    try {
      const r = await axios.get(
        `https://api.coingecko.com/api/v3/simple/price?ids=${encodeURIComponent(id)}&vs_currencies=usd,pkr&include_24hr_change=true`,
        { timeout: 15000 }
      )
      const d = r.data?.[id]
      if (!d) return reply(`❌ Coin *${raw.toUpperCase()}* nahi mila.\n*Example:* \`${p}cryptoprice btc\`, \`${p}cryptoprice sol\`, \`${p}cryptoprice ton\``)
      const chg = Number(d.usd_24h_change || 0)
      const arrow = chg >= 0 ? '🟢 +' : '🔴 '
      return reply([
        `╭───「 🪙 *CRYPTO LIVE PRICE — ${raw.toUpperCase()}* 」───╮`,
        `│ 💵 *USD Price:* $${Number(d.usd).toLocaleString()}`,
        `│ 🇵🇰 *PKR Price:* Rs. ${Math.round(Number(d.pkr)).toLocaleString()}`,
        `│ 📊 *24h Change:* ${arrow}${chg.toFixed(2)}%`,
        '╰──────────────────────────────────────────╯'
      ].join('\n'))
    } catch {
      return reply('❌ *API Error:* Crypto server abhi busy hai, thori der baad dobara try karein.')
    }
  }
}
