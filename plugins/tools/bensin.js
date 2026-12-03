// cr: Abdul MD
const { rp, num } = require('../../lib/fx')
module.exports = {
  name: 'bensin', command: ['bensin', 'bbm', 'biayaperjalanan'], category: 'tools', emoji: '⛽', desc: 'Calculate karein Fee BBM Journey', usage: '<jarak km> <km per liter> <qeemat per liter>',
  run: async ({ args, prefix, reply }) => {
    const [d, k, p] = args.map((x) => Number(String(x).replace(',', '.').replace(/\.(?=\d{3})/g, '')))
    if (!(d > 0 && k > 0 && p > 0)) return reply(`Format: ${prefix}Petrol <jarak km> <km/liter> <qeemat/liter>\nMisaal: ${prefix}Petrol 120 12 10000`)
    const l = d / k
    await reply(`⛽ *FEE BBM*\n\n▬ *Distance:* ${num(d)} km\n▬ *Konsumsi:* ${num(k)} km/L\n▬ *BBM needed:* ${num(l)} liter\n▬ *Fee bohot Road:* ${rp(l * p)}\n▬ *Ghar wapas-gaya:* ${rp(l * p * 2)}\n▬ *Per km:* ${rp(p / k)}`)
  }
}
