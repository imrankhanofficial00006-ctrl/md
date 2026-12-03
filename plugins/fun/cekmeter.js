// cr: Abdul MD
// Collection "check karein" hiburan: nateeja konsisten per shakhs per din (seed), show ke sath bar
const { dayRand, bar, pick, targetOf, userOf } = require('../../lib/fx')

const ITEMS = {
  cekiq: { ic: '🧠', t: 'IQ', unit: '', min: 60, max: 180, line: (v) => (v > 140 ? 'Jenius sejati! 🤯' : v > 110 ? 'Upar average 😎' : v > 90 ? 'Normal, stabil 👍' : 'Abhi bhi sakta study dobara 😅'), scale: [60, 180] },
  cekrezeki: { ic: '💸', t: 'REZEKI AAJ', unit: '%', min: 10, max: 100, line: (v) => (v > 80 ? 'Rezeki deras, siapin Wallet! 🤑' : v > 50 ? 'Sirf lancar 👌' : 'Aahista aahista, Fixed himmmat 🌱') },
  cekmood: { ic: '🌈', t: 'MOOD AAJ', unit: '%', min: 5, max: 100, line: (v) => (v > 80 ? 'Ceria bohot! 😄' : v > 50 ? 'Normal sirf 🙂' : 'Zaroorat hai Ice Cream 🍦') },
  cekcuan: { ic: '🤑', t: 'AURA SULTAN', unit: '%', min: 0, max: 100, line: (v) => (v > 80 ? 'Sultan Andara! 👑' : v > 40 ? 'Menengah upar 💼' : 'Sultan Date boodha 🍜') },
  cekaura: { ic: '🔮', t: 'AURA AAJ', unit: '%', min: 5, max: 100, line: (v) => (v > 80 ? 'Aura bersinar roshan ✨' : v > 45 ? 'Aura stabil 🌤️' : 'Aura redup, zaroorat hai rest 🌙') },
  cekenergi: { ic: '⚡', t: 'ENERGY AAJ', unit: '%', min: 5, max: 100, line: (v) => (v > 80 ? 'Ready tempur seharian 💪' : v > 45 ? 'Sirf bertenaga ☕' : 'Low battery, fill karein Power pehle 🔋') },
  cekkarisma: { ic: '👑', t: 'KARISMA', unit: '%', min: 10, max: 100, line: (v) => (v > 80 ? 'Magnet Attention 🧲' : v > 45 ? 'Sirf berkarisma 🙂' : 'Kalem lekin mein 🌊') }
}

module.exports = {
  name: 'cekmeter',
  command: Object.keys(ITEMS),
  category: 'fun',
  emoji: '📊',
  desc: 'Check karein IQ, kecantikan, jomblo, rezeki, mood, hoki, wagera (hiburan, nateeja Daily)',
  usage: '[@user]',
  run: async ({ sock, msg, from, sender, command, args }) => {
    const it = ITEMS[command]
    if (!it) return
    const t = targetOf(msg, args, sender)
    const v = dayRand(`${command}|${userOf(t)}`, it.min, it.max)
    const pct = it.scale ? Math.round(((v - it.scale[0]) / (it.scale[1] - it.scale[0])) * 100) : v
    const text = [
      `${it.ic} *Check karein ${it.t}*`,
      '',
      `▬ *Naam:* @${userOf(t)}`,
      `▬ *Nateeja:* ${v}${it.unit}`,
      `${bar(pct, 12)} ${pct}%`,
      '',
      `_${it.line(v)}_`,
      '_Hanya hiburan — hasil berubah setiap hari._'
    ].join('\n')
    await sock.sendMessage(from, { text, mentions: [t] }, { quoted: msg })
  }
}
