// cr: Abdul MD
const { pick } = require('../../lib/fx')
const L = [
  'Kamu tau gak bedanya kamu sama kopi? Kopi bikin melek, kamu bikin aku susah tidur ☕',
  'Nahi jam jo banayein main telat, lekin mikirin aap 🕰️',
  'Aap zaroor WiFi ya? Soalnya har deket aap, main seedha connect 📶',
  'Agar aap toh Question exam, main rela remedial baar baar 📝',
  'Aaj bright, lekin nahi secerah muskurahat aap ☀️',
  'Main nahi fotografer, lekin Main kar sakta hoon bayangin hum berdua mein ek frame 📸',
  'Aap wo kayak password: mushkil guessed, lekin main nahi chahte hain change karein 🔐',
  'Kya Aapke paas hai Map? Main tersesat mein matamu 🗺️',
  'Aap zaroor pajak ya, soalnya nahi sakta main hindari 💸',
  'Kalau cinta itu bug, aku gak mau di-fix kalau itu soal kamu 🐛'
]
module.exports = {
  name: 'rizz', command: ['rizz', 'pickup', 'gombalan2'], category: 'fun', emoji: '😏', desc: 'Quotes rayuan receh', usage: '',
  run: async ({ reply }) => reply(`😏 *RIZZ MODE*\n\n${pick(L)}\n\n_Dipakai ke sath bijak ya!_`)
}
