// cr: Abdul MD
// Live Prayer Timings (Pakistan & Worldwide) + Islamic Hijri Date
'use strict'
const axios = require('axios')

module.exports = {
  name: 'namazpk',
  command: ['namazpk', 'islamicdate'],
  category: 'islam',
  emoji: '🕌',
  plain: true,
  desc: 'Pakistan ke kisi bhi shehar ke Live Namaz Timings (.namazpk) aur Hijri Date (.islamicdate) dekhein',
  usage: '[city]',
  run: async ({ command, text, reply }) => {
    const city = (text || 'Lahore').trim()
    try {
      const r = await axios.get(
        `https://api.aladhan.com/v1/timingsByCity?city=${encodeURIComponent(city)}&country=Pakistan&method=1`,
        { timeout: 15000 }
      )
      const data = r.data?.data
      if (!data) throw new Error('No data')
      const h = data.date?.hijri
      const g = data.date?.gregorian
      if (command === 'islamicdate') {
        return reply([
          '╭───「 🌙 *ISLAMIC HIJRI DATE* 」───╮',
          `│ 📅 *Hijri     :* ${h.day} ${h.month?.en} ${h.year} AH`,
          `│ 🕌 *Arabic    :* ${h.month?.ar || ''}`,
          `│ 📆 *Gregorian :* ${g.date} (${g.weekday?.en})`,
          '╰──────────────────────────────────╯'
        ].join('\n'))
      }
      const t = data.timings
      return reply([
        `╭───「 🕌 *NAMAZ TIMINGS — ${city.toUpperCase()}* 」───╮`,
        `│ 📅 *Date    :* ${h.day} ${h.month?.en} ${h.year} AH`,
        `│ 🌅 *Fajr    :* ${t.Fajr}`,
        `│ ☀️ *Sunrise :* ${t.Sunrise}`,
        `│ 🕛 *Dhuhr   :* ${t.Dhuhr}`,
        `│ 🌤️ *Asr     :* ${t.Asr}`,
        `│ 🌇 *Maghrib :* ${t.Maghrib}`,
        `│ 🌙 *Isha    :* ${t.Isha}`,
        '╰──────────────────────────────────────────╯'
      ].join('\n'))
    } catch {
      return reply('❌ Namaz timings load nahi ho sake. Shehar ka sahi naam likhein (e.g. `.namazpk Karachi`).')
    }
  }
}
