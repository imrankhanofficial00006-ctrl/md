// cr: Abdul MD
const { dayRand } = require('../../lib/fx')
const C = ['Minum 8 gelas air putih 💧', 'Road Foot 15 minute 🚶', 'Rapikan ek Angle Room 🧹', 'Send karein Message Shukriya ke koi shakhs 💌', 'Nahi main medsos dauran 1 jam 📵', 'Read karein 10 Page Book 📚', 'Study 3 Word Language naya 🌐', 'Peregangan 5 minute 🧘', 'Likhein 3 hal jo aap syukuri 🙏', 'Eat ek Fruit/Vegetable ekstra 🥗', 'Sleep pehle jam 22.30 😴', 'Catat tamam pengeluaran aaj 🧾', 'Phone Family 📞', 'Belajar skill baru 15 menit 🎯']
module.exports = {
  name: 'tantanganharian', command: ['tantanganharian', 'challenge', 'tantangan1'], category: 'fun', emoji: '🎯', desc: 'Challenge chota Daily (change ho gaya har din)', usage: '',
  run: async ({ sender, reply }) => reply(`🎯 *CHALLENGE Din Ye*\n\n${C[dayRand('chal', 0, C.length - 1)]}\n${C[(dayRand('chal', 0, C.length - 1) + 5) % C.length].length ? `\n⭐ *Bonus:* ${C[(dayRand('chal', 0, C.length - 1) + 5) % C.length]}` : ''}\n\n_Selesaikan phir catat mein .habit taake streak-mu terjaga!_`)
}
