// cr: Abdul MD
const { pick } = require('../../lib/fx')
const W = ['Maaf, tadi sinyalku hilang total', 'Main ketiduran, alarm nahi bunyi', 'HP-ku Dead kehabisan Battery', 'Ban Motorcycle bocor mein Road', 'Kucingku sick mendadak', 'Electricity padam jab se morning', 'Main bhool gaya agar aaj maujood hai Event', 'Dobara antre lamba bohot Bank mein', 'Perutku sick achanak', 'Maujood hai Guest dadakan ghar mein', 'Heavy Rain, Street Flood', 'Laptop-ku restart sendiri waktu update']
const E = ['Percayalah, ini kejadian beneran 🙏', 'Sumpah, nahi Reason created-ke liye 😭', 'Kal zaroor kuganti ya!', 'Mohon dimaklumi 🙇']
module.exports = {
  name: 'alasan', command: ['alasan', 'excuse', 'ngeles'], category: 'fun', emoji: '🙇', desc: 'Generator Reason kreatif (telat, nahi sakta hai aaya, wagera)', usage: '',
  run: async ({ reply }) => reply(`🙇 *GENERATOR REASON*\n\n"${pick(W)}. ${pick(E)}"\n\n_Gunakan ke sath tanggung jawab._`)
}
