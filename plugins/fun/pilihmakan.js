// cr: Abdul MD
const { pick, shuffle } = require('../../lib/fx')
const FOOD = { berat: ['Nasi Padang', 'Fried Rice Spesial', 'Chicken Geprek', 'Rawon', 'Soto Chicken', 'Gado-gado', 'Meatball Urat', 'Mie Chicken', 'Rice Uduk', 'Satay Chicken', 'Pecel Lele', 'Rendang', 'Rice Liwet', 'Gudeg', 'Coto Makassar'], ringan: ['Roti Bakar', 'Batagor', 'Siomay', 'Martabak Mini', 'Banana Fried', 'Porridge Chicken', 'Lontong Vegetable', 'Cilok', 'Potato Fried', 'Dimsum'], minum: ['Es Teh Manis', 'Coffee Milk', 'Boba', 'Es Orange', 'Matcha Latte', 'Wedang Jahe', 'Es Campur', 'Jus Avocado', 'Tea Withdraw karein', 'Coklat Panas'] }
module.exports = {
  name: 'pilihmakan', command: ['pilihmakan', 'makanapa', 'laper'], category: 'fun', emoji: '🍽️', desc: 'Confused eat kya? Taake bot jo chunein', usage: '[berat|ringan|minum]',
  run: async ({ args, reply }) => {
    const k = (args[0] || '').toLowerCase()
    const m = FOOD[k] ? pick(FOOD[k]) : pick(FOOD.berat)
    const alt = shuffle([...FOOD.berat, ...FOOD.ringan]).filter((x) => x !== m).slice(0, 2)
    await reply(`🍽️ *EAT KYA Din Ye?*\n\n🎯 *${m}*\n🥤 Minumnya: *${pick(FOOD.minum)}*\n\nCadangan: ${alt.join(' / ')}\n_Kategori: bhaari, halka, minum_`)
  }
}
