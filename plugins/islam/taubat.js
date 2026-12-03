// cr: Abdul MD
// religi/taubat — ek file: metadata + code feature (gabungan se engine7/plugins/religi/taubat.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "taubat",
  "command": [
    "taubat",
    "taubatnasuha",
    "taubat-nasuha",
    "doataubat"
  ],
  "category": "islam",
  "desc": "Guide taubat nasuha Complete ke sath doa, latin, Meaning, aur tata caranya",
  "usage": ".taubat",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "cooldown": 5,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/religi").split('\\').join('/')
module.exports = __hm.plugin("religi/taubat", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/taubat.js'
  const __hmExports = {};
  const pluginConfig = {
      name: 'taubat',
      alias: ['taubatnasuha', 'taubat-nasuha', 'doataubat'],
      category: 'islam',
      description: 'Guide taubat nasuha Complete ke sath doa, latin, Meaning, aur tata caranya',
      usage: '.taubat',
      example: '.taubat',
      isOwner: false,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 5,
      energi: 0,
      isEnabled: true
  }
  
  async function handler(m) {
      const text =
  `🕌 *GUIDE TAUBAT NASUHA*
 
 Hai ${m.pushName || 'Dost'} 🌙
 
 Taubat nasuha hai taubat jo kiya jata hai ke sath sungguh-sungguh ko Allah SWT, disertai penyesalan upar Gunah, chhod diya Gunah wo, aur bertekad ke liye nahi mengulanginya.
 
 ╭━━〔 📖 *METHOD TAUBAT NASUHA* 〕━━╮
 ┃
 ┃ *1️⃣ Stop se Gunah*
 ┃
 ┃ Tinggalkan perbuatan Gunah jo
 ┃ ho raha kiya jata hai aur mat
 ┃ sengaja meneruskannya.
 ┃
 ┃ *2️⃣ Menyesali perbuatan*
 ┃
 ┃ Sesali Gunah jo ho chuka kiya jata hai
 ┃ ke sath sungguh-sungguh.
 ┃
 ┃ *3️⃣ Memohon ampun ko Allah*
 ┃
 ┃ Perbanyak read karta hai istighfar aur
 ┃ memohon ampun ko Allah SWT.
 ┃
 ┃ *4️⃣ Bertekad nahi repeat kar raha hai*
 ┃
 ┃ Berusaha ke sath sungguh-sungguh
 ┃ agar nahi wapis kar raha hai
 ┃ Gunah wo.
 ┃
 ┃ *5️⃣ Agar menyangkut hak shakhs doosra*
 ┃
 ┃ Return karein hak shakhs wo
 ┃ ya complete karein kewajiban ko
 ┃ shakhs jo dirugikan ke sath Method
 ┃ jo accha aur sahi.
 ┃
 ╰━━━━━━━━━━━━━━━━━━━━╯
 
 ╭━━〔 🤲 *DOA TAUBAT* 〕━━╮
 ┃
 ┃ *Arab:*
 ┃
 ┃ اللَّهُمَّ إِنِّي ظَلَمْتُ نَفْسِي
 ┃ ظُلْمًا كَثِيرًا، وَلَا يَغْفِرُ
 ┃ الذُّنُوبَ إِلَّا أَنْتَ،
 ┃ فَاغْفِرْ لِي مَغْفِرَةً مِنْ
 ┃ عِنْدِكَ، وَارْحَمْنِي،
 ┃ إِنَّكَ أَنْتَ الْغَفُورُ الرَّحِيمُ
 ┃
 ┃ *Latin:*
 ┃
 ┃ Allahumma inni zhalamtu nafsi
 ┃ zhulman katsiran, wa laa
 ┃ yaghfirudz-dzunuuba illaa anta,
 ┃ faghfir lii maghfiratan min
 ┃ 'indika, warhamnii, innaka
 ┃ antal-ghafuurur-rahiim.
 ┃
 ┃ *Matlab:*
 ┃
 ┃ "Ya Allah, sesungguhnya main ho chuka
 ┃ menzalimi khud ke sath kezaliman
 ┃ jo bohot. Nahi maujood hai jo sakta hai
 ┃ mengampuni Gunah siwaye Engkau.
 ┃ Toh ampunilah main ke sath
 ┃ ampunan se Side-Mu aur
 ┃ rahmatilah main. Sesungguhnya
 ┃ Engkau Maha Pengampun dobara
 ┃ Maha Penyayang."
 ┃
 ╰━━━━━━━━━━━━━━━━━━━━╯
 
 ╭━━〔 📿 *ISTIGHFAR* 〕━━╮
 ┃
 ┃ أَسْتَغْفِرُ اللَّهَ وَأَتُوبُ إِلَيْهِ
 ┃
 ┃ *Latin:*
 ┃
 ┃ Astaghfirullaaha wa atuubu ilaih.
 ┃
 ┃ *Matlab:*
 ┃
 ┃ "Main memohon ampun ko Allah
 ┃ aur main bertaubat ko-."
 ┃
 ╰━━━━━━━━━━━━━━━━━━━━╯
 
 ╭━━〔 🌙 *Baad BERBUAT GUNAH* 〕━━╮
 ┃
 ┃ Mat berputus asa se rahmat
 ┃ Allah. Segeralah wapis ko
 ┃ Allah ke sath fixing diri,
 ┃ chhod diya Gunah, aur memperbanyak
 ┃ amal kindness.
 ┃
 ┃ Allah SWT berfirman:
 ┃
 ┃ *"Janganlah aap berputus asa
 ┃ se rahmat Allah."*
 ┃
 ┃ *(QS. Az-Zumar: 53)*
 ┃
 ╰━━━━━━━━━━━━━━━━━━━━╯
 
 ╭━━〔 💡 *Jo Zaroorat hai DIINGAT* 〕━━╮
 ┃
 ┃ 🤍 Allah Maha Pengampun
 ┃ 🤍 Mat sengaja menunda taubat
 ┃ 🤍 Tinggalkan Gunah
 ┃ 🤍 Perbanyak istighfar
 ┃ 🤍 Perbanyak amal kindness
 ┃ 🤍 Berusaha ban gaya zyada accha
 ┃
 ╰━━━━━━━━━━━━━━━━━━━━╯
 
 ✨ *Umeed hai Allah received taubat
 hum aur de raha hai Power
 ke liye ban gaya Private jo zyada
 accha.*
 
 > 🕌 ZERO AI • Islamic Guide`
  
      await m.reply(text)
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
