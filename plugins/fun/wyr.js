// cr: Abdul MD
const { pick } = require('../../lib/fx')
const WYR = [
  ['Gak bisa pegang HP seminggu', 'Gak bisa makan enak seminggu'], ['Bisa terbang', 'Bisa menghilang'], ['Selalu telat 10 menit', 'Selalu kecepetan 1 jam'],
  ['Kaya tapi kesepian', 'Biasa aja tapi dikelilingi orang tersayang'], ['Tau kapan meninggal', 'Tau cara meninggal'], ['Wifi lemot selamanya', 'Baterai HP cuma 20% selamanya'],
  ['Hidup di masa lalu', 'Hidup di masa depan'], ['Bisa baca pikiran', 'Bisa melihat masa depan'], ['Makan mie instan terus', 'Makan nasi putih tanpa lauk terus'],
  ['Selalu jujur', 'Selalu bisa berbohong tanpa ketahuan'], ['Libur 3 bulan tanpa uang', 'Kerja terus tapi gaji dobel'], ['Tinggal di pantai', 'Tinggal di gunung']
]
const NHIE = ['Tidur di kelas/kantor', 'Nyontek pas exam', 'Bhool gaya Name log naya wala dikenalkan', 'Pura-pura nahi dekhein chat', 'Galat send karein chat ke log jo dibicarakan', 'Rona dekhein film Animation', 'Telat wake up pas maujood hai Event important', 'Stalking Ex', 'Ngegas mein Road raya', 'Ketiduran pas telepon']
module.exports = {
  name: 'wyr', command: ['wyr', 'wouldyourather', 'pilihsatu', 'nhie', 'nevereverhave'], category: 'fun', emoji: '⚖️', desc: 'Would You Rather & Never Have I Ever', usage: '',
  run: async ({ command, reply }) => {
    if (['nhie', 'nevereverhave'].includes(command)) return reply(`🙋 *NEVER HAVE I EVER*\n\nMain abhi nahi kabhi...\n➥ *${pick(NHIE)}*\n\n_Yang kabhi, angkat Hand (reply karein "kabhi")!_`)
    const [a, b] = pick(WYR)
    await reply(`⚖️ *WOULD YOU RATHER*\n\n🅰️ ${a}\n\n_atau_\n\n🅱️ ${b}\n\n_Balas A ya B aur explain karein alasannya!_`)
  }
}
