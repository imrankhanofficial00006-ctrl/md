// cr: Abdul MD
// Card BIN Checker (First 6-8 digits -> Bank, Brand, Type, Country)
'use strict'
const axios = require('axios')

module.exports = {
  name: 'bincheck',
  command: ['bincheck'],
  category: 'tools',
  emoji: '💳',
  plain: true,
  desc: 'Kisi bhi Debit/Credit Card ke pehle 6 digits (BIN) se Bank aur Country check karein',
  usage: '<6_digits>',
  run: async ({ args, prefix, reply }) => {
    const p = prefix || '.'
    const bin = (args[0] || '').replace(/\D/g, '').slice(0, 8)
    if (bin.length < 6) return reply(`⚠️ Kam az kam 6 digits ka BIN likhein.\n*Example:* \`${p}bincheck 457173\``)
    try {
      const r = await axios.get(`https://lookup.binlist.net/${bin}`, {
        headers: { 'Accept-Version': '3', 'User-Agent': 'AbdulMD-Bot' },
        timeout: 12000
      })
      const d = r.data || {}
      return reply([
        `╭───「 💳 *BIN CHECK — ${bin}* 」───╮`,
        `│ 🏷️ *Scheme  :* ${(d.scheme || 'N/A').toUpperCase()}`,
        `│ 💳 *Type    :* ${(d.type || 'N/A').toUpperCase()}`,
        `│ ⭐ *Brand   :* ${d.brand || 'N/A'}`,
        `│ 🏦 *Bank    :* ${d.bank?.name || 'N/A'}`,
        `│ 🌍 *Country :* ${d.country?.emoji || ''} ${d.country?.name || 'N/A'}`,
        '╰──────────────────────────────────╯'
      ].join('\n'))
    } catch {
      return reply(`❌ BIN \`${bin}\` ka record nahi mila ya rate-limit ho gaya.`)
    }
  }
}
