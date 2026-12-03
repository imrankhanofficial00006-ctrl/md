// cr: Abdul MD
const { pick, rand } = require('../../lib/fx')
const F = [
  'Seseorang akan membantumu dengan cara yang tak kamu duga.', 'Work kerasmu aaj hai investasi ke liye esok.',
  'Mat dar trying hal naya; chance pasand karta hai log jo brave.', 'Kabar accha hoga foran aaya ke zariye Message singkat.',
  'Muskurahat jo aap share karein hoga wapas berlipat.', 'Sabar. Hal Best ho raha dipersiapkan untukmu.',
  'Aaj cocok ke liye complete kar raha hai jo tertunda.', 'Dost purana hoga menghubungimu wapas.',
  'Rezeki chota aaj, lekin sirf ke liye traktir diri khud.', 'Jangan lupa istirahat, tubuhmu juga butuh dihargai.'
]
const COLORS = ['Merah 🔴', 'Blue 🔵', 'Green 🟢', 'Yellow 🟡', 'Purple 🟣', 'Orange 🟠', 'White ⚪', 'Hitam ⚫']
module.exports = {
  name: 'fortune', command: ['fortune', 'nasib', 'fortunecookie'], category: 'fun', emoji: '🥠', desc: 'Cake Luck: paigham, number hoki, Color hoki', usage: '',
  run: async ({ reply }) => reply(`🥠 *FORTUNE COOKIE*\n\n_"${pick(F)}"_\n\n▬ *Number Hoki:* ${[rand(1, 99), rand(1, 99), rand(1, 99)].join(' • ')}\n▬ *Color Hoki:* ${pick(COLORS)}\n▬ *Ghanta Hoki:* ${String(rand(0, 23)).padStart(2, '0')}:${String(rand(0, 59)).padStart(2, '0')}`)
}
