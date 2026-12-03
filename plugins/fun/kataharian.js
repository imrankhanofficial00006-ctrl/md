// cr: Abdul MD
const { dayRand } = require('../../lib/fx')
const W = [['Serendipitas', 'Keberuntungan menemukan hal berharga secara tak sengaja'], ['Nirwana', 'Keadaan bahagia yang sempurna'], ['Senandika', 'Percakapan dengan diri sendiri'], ['Rekah', 'Terbuka atau mekar'], ['Gegas', 'Cepat; terburu-buru'], ['Kala', 'Waktu; masa'], ['Sukma', 'Jiwa; roh'], ['Merdeka', 'Bebas dari penjajahan atau kekangan'], ['Anugerah', 'Pemberian dari yang Mahakuasa'], ['Tabah', 'Tetap kuat menghadapi cobaan'], ['Pelita', 'Lampu kecil; penerang'], ['Sanubari', 'Hati nurani; batin'], ['Elok', 'Indah; cantik'], ['Gigih', 'Tekun dan keras hati'], ['Lestari', 'Tetap tidak berubah; kekal']]
const Q = ['"Mulailah dari mana kau berdiri, gunakan yang kau miliki, lakukan yang kau bisa." — Arthur Ashe', '"Failure hanyalah chance start karne ke liye dobara ke sath zyada intelligent." — Henry Ford', '"Log jo stop study hai log jo ho chuka boodha." — Henry Ford', '"Mat waiting. Time takkan kabhi exact." — Napoleon Hill', '"Alive wo 10% kya jo Occurred padamu aur 90% kaise aap meresponsnya." — Charles Swindoll', '"Satu-satunya cara melakukan pekerjaan hebat adalah mencintai pekerjaanmu." — Steve Jobs']
module.exports = {
  name: 'kataharian', command: ['kataharian', 'katabaru', 'quotehariini'], category: 'fun', emoji: '📖', desc: 'Word khoobsurat din ye + kutipan Daily', usage: '',
  run: async ({ reply }) => { const [w, d] = W[dayRand('Word', 0, W.length - 1)]; await reply(`📖 *WORD Din Ye*\n\n✨ *${w}*\n_${d}_\n\n💬 *Kutipan Daily*\n${Q[dayRand('quote', 0, Q.length - 1)]}`) }
}
