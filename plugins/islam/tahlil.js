// cr: Abdul MD
// religi/tahlil — ek file: metadata + code feature (gabungan se engine7/plugins/religi/tahlil.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "tahlil",
  "command": [
    "tahlil",
    "tahlilan",
    "doatahlil"
  ],
  "category": "islam",
  "desc": "Guide Tahlil Complete (Doa, Bacaan, aur Tata Method)",
  "usage": ".tahlil",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "cooldown": 3,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/religi").split('\\').join('/')
module.exports = __hm.plugin("religi/tahlil", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/tahlil.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const axios = __hmDef(require("axios"));
  
  const pluginConfig = {
    name: 'tahlil',
    alias: ['tahlilan', 'doatahlil', 'tahlil'],
    category: 'islam',
    description: 'Guide Tahlil Complete (Doa, Bacaan, aur Tata Method)',
    usage: '.tahlil',
    example: '.tahlil',
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 3,
    isEnabled: true,
  };
  
  async function handler(m, { sock }) {
    const caption = `🤲 *GUIDE TAHLIL COMPLETE*
 Bacaan Tahlil ke liye mendoakan shakhs jo ho chuka passed away
 
 📋 *ARRANGEMENT TAHLIL:*
 
 1️⃣ *Bacaan Letter Al-Fatihah*
 بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
 الْحَمْدُ لِلَّهِ رَبِّ الْعَالَمِينَ
 الرَّحْمَٰنِ الرَّحِيمِ
 مَالِكِ يَوْمِ الدِّينِ
 إِيَّاكَ نَعْبُدُ وَإِيَّاكَ نَسْتَعِينُ
 اهْدِنَا الصِّرَاطَ الْمُسْتَقِيمَ
 صِرَاطَ الَّذِينَ أَنْعَمْتَ عَلَيْهِمْ
 غَيْرِ الْمَغْضُوبِ عَلَيْهِمْ وَلَا الضَّالِّينَ
 
 📌 Continued ke sath:
 لِإِلٰـهِ حَاضِرِيْ هٰذَا الْمَجْلِسِ وَاِلٰى جَمِيْعِ الْمُسْلِمِيْنَ وَالْمُسْلِمَاتِ وَالْمُؤْمِنِيْنَ وَالْمُؤْمِنَاتِ الْأَحْيَاءِ مِنْهُمْ وَالْأَمْوَاتِ
 (Lafalkan ke sath niat menghadiahkan ko jo hadir aur sab muslim)
 
 2️⃣ *Letter Al-Ikhlas 3x*
 قُلْ هُوَ اللَّهُ أَحَدٌ
 اللَّهُ الصَّمَدُ
 لَمْ يَلِدْ وَلَمْ يُولَدْ
 وَلَمْ يَكُنْ لَهُ كُفُوًا أَحَدٌ
 
 3️⃣ *Letter Al-Falaq 1x*
 قُلْ أَعُوذُ بِرَبِّ الْفَلَقِ
 مِنْ شَرِّ مَا خَلَقَ
 وَمِنْ شَرِّ غَاسِقٍ إِذَا وَقَبَ
 وَمِنْ شَرِّ النَّفَّاثَاتِ فِي الْعُقَدِ
 وَمِنْ شَرِّ حَاسِدٍ إِذَا حَسَدَ
 
 4️⃣ *Letter An-Nas 1x*
 قُلْ أَعُوذُ بِرَبِّ النَّاسِ
 مَلِكِ النَّاسِ
 إِلَٰهِ النَّاسِ
 مِنْ شَرِّ الْوَسْوَاسِ الْخَنَّاسِ
 الَّذِي يُوَسْوِسُ فِي صُدُورِ النَّاسِ
 مِنَ الْجِنَّةِ وَالنَّاسِ
 
 5️⃣ *Bacaan Tahlil & Istighfar*
 لَا إِلَٰهَ إِلَّا اللَّهُ (3x)
 أَسْتَغْفِرُ اللَّهَ الْعَظِيمَ (3x)
 
 6️⃣ *Bacaan Tahlil Inti*
 لَا إِلَٰهَ إِلَّا اللَّهُ (100x ya 33x)
 
 7️⃣ *Doa Tahlil*
 اَللَّهُمَّ اغْفِرْ لِلْمُسْلِمِيْنَ وَالْمُسْلِمَاتِ
 وَالْمُؤْمِنِيْنَ وَالْمُؤْمِنَاتِ
 الْأَحْيَاءِ مِنْهُمْ وَالْأَمْوَاتِ
 إِنَّكَ سَمِيعٌ قَرِيبٌ مُجِيبُ الدَّعَوَاتِ
 
 8️⃣ *Penutup*
 سُبْحَانَ رَبِّكَ رَبِّ الْعِزَّةِ عَمَّا يَصِفُونَ
 وَسَلَامٌ عَلَى الْمُرْسَلِينَ
 وَالْحَمْدُ لِلَّهِ رَبِّ الْعَالَمِينَ
 
 📖 *Keutamaan Tahlil:*
 • Mendoakan shakhs jo ho chuka passed away
 • Mila Sawab se Allah
 • ON kar raha hai sunnah
 • Mendekatkan diri ko Allah
 
 📚 *Source:* Kitab-kitab Fiqih & Ulama Nusantara
 
 💗 *Abdul MD AI* • ${new Date().getFullYear()}`;
  
    await m.reply(caption);
    await m.react('🤲');
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
