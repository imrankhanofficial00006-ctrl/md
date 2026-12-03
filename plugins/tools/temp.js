// cr: Abdul MD
'use strict'
module.exports = {
  name: 'temp',
  command: ['temp', 'darja'],
  category: 'tools',
  emoji: '🌡️',
  desc: 'Temperature ko Celsius, Fahrenheit aur Kelvin mein tabdeel karein',
  usage: '<number> <c|f|k>',
  run: async ({ args, prefix, reply }) => {
    const v = parseFloat(args[0])
    const u = (args[1] || 'c').toLowerCase()
    if (isNaN(v) || !['c', 'f', 'k'].includes(u)) {
      return reply(`Format ghalat hai.\nMisaal: *${prefix}temp 37 c* ya *${prefix}temp 98.6 f*`)
    }
    const c = u === 'c' ? v : u === 'f' ? (v - 32) * 5 / 9 : v - 273.15
    const f = c * 9 / 5 + 32
    const k = c + 273.15
    return reply([
      '╭───「 🌡️ *TEMPERATURE CONVERTER* 」',
      `│ ▸ *Celsius*    : ${c.toFixed(2)} °C`,
      `│ ▸ *Fahrenheit* : ${f.toFixed(2)} °F`,
      `│ ▸ *Kelvin*     : ${k.toFixed(2)} K`,
      '╰──────────────────────────'
    ].join('\n'))
  }
}
