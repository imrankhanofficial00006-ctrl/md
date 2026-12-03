// cr: Abdul MD
const { pick, targetOf, userOf } = require('../../lib/fx')
const R = [
  'wifi di rumah kamu aja lebih stabil daripada keputusan hidupmu 📶',
  'aap wo kayak update Windows: dateng pas dobara nahi dibutuhin 🪟',
  'plan aap bohot, eksekusinya kayak Signal mein lift 📉',
  'katanya chahte hain hardworking, lekin Mattress hamesha Win 🛏️',
  'chat aap centang dua Blue lekin nahi replied, tega bohot 😭',
  'Battery aap 1% lekin abhi bhi sempet main HP, mental Steel 🔋',
  'wada "bentar dobara" aap wo setara ek semester ⏳',
  'Brain aap kayak tab Chrome: kebanyakan kebuka, sab kuch lemot 🧠',
  'aap wo Type log jo check karein Fridge har 5 minute umeed hai maujood hai fill karein naya 🧊',
  'alarm aap bunyi 7 baar, aap sirf wake up mein jo ke-8 ⏰',
  'himmmat aap up pas gajian, down pas Date 20 📆',
  'kamu bilang diet, tapi gorengan selalu jadi pengecualian 🍤'
]
module.exports = {
  name: 'roast', command: ['roast', 'ejek'], category: 'fun', emoji: '🔥', desc: 'Roasting funny (hiburan, baghair menyakiti)', usage: '[@user]',
  run: async ({ sock, msg, from, sender, args }) => {
    const t = targetOf(msg, args, sender)
    await sock.sendMessage(from, { text: `🔥 *ROASTING TIME*\n\n@${userOf(t)}, ${pick(R)}\n\n_Cuma bercanda ya, mat emotional 😆_`, mentions: [t] }, { quoted: msg })
  }
}
