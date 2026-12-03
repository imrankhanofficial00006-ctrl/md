// cr: Abdul MD
'use strict'
module.exports = {
  name: 'bmi',
  command: ['bmi', 'sehat'],
  category: 'tools',
  emoji: '⚖️',
  desc: 'Wazan aur qad ke hisab se apna BMI check karein',
  usage: '<wazan_kg> <qad_cm>',
  run: async ({ args, prefix, reply }) => {
    const w = parseFloat(args[0]), h = parseFloat(args[1])
    if (!w || !h || w <= 0 || h <= 0) {
      return reply(`Format ghalat hai.\nMisaal: *${prefix}bmi 70 175* (70 kg wazan, 175 cm qad)`)
    }
    const bmi = w / ((h / 100) ** 2)
    const status = bmi < 18.5 ? 'Kam Wazan (Underweight)' : bmi < 25 ? 'Bilkul Fit (Normal) ✅' : bmi < 30 ? 'Zyada Wazan (Overweight)' : 'Motapa (Obese)'
    return reply([
      '╭───「 ⚖️ *BMI REPORT* 」',
      `│ ▸ *Wazan*  : ${w} kg`,
      `│ ▸ *Qad*    : ${h} cm`,
      `│ ▸ *BMI*    : *${bmi.toFixed(1)}*`,
      `│ ▸ *Halat*  : ${status}`,
      '╰──────────────────────────'
    ].join('\n'))
  }
}
