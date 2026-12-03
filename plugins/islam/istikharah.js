// cr: Abdul MD
// religi/istikharah — ek file: metadata + code feature (gabungan se engine7/plugins/religi/istikharah.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "istikharah",
  "command": [
    "istikharah",
    "sholatistikharah",
    "istikhoroh",
    "istikharoh"
  ],
  "category": "islam",
  "desc": "Guide Namaz Istikharah Complete (tata Method, doa, Time, aur keutamaan)",
  "usage": ".istikharah",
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
module.exports = __hm.plugin("religi/istikharah", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/istikharah.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const axios = __hmDef(require("axios"));
  
  const pluginConfig = {
    name: 'istikharah',
    alias: ['sholatistikharah', 'istikhoroh', 'istikharoh'],
    category: 'islam',
    description: 'Guide Namaz Istikharah Complete (tata Method, doa, waqt, aur keutamaan)',
    usage: '.istikharah',
    example: '.istikharah',
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 3,
    isEnabled: true,
  };
  
  async function handler(m, { sock }) {
    const caption = `🕌 *NAMAZ ISTIKHARAH*
 Namaz ke liye requesting Hint Best se Allah
 
 📌 *Pengertian:*
 Namaz Istikharah hai Namaz sunnah 2 rakaat ke liye requesting Hint Allah mein menentukan Options Best.
 
 ⏰ *Waqt:*
 Sakta hai kiya jata hai kab sirf, siwaye waqt terlarang Namaz. Sab se bunyadi mein sepertiga night.
 
 📋 *Tata Method:*
 
 1️⃣ Niat Namaz Istikharah (2 rakaat)
 "Ushalli sunnatal istikharati rak'ataini lillahi ta'ala"
 
 2️⃣ Rakaat 1: Read karein Al-Fatihah + Al-Kafirun
 Rakaat 2: Read karein Al-Fatihah + Al-Ikhlas
 
 3️⃣ Baad salam, read karein doa Istikharah
 
 🤲 *Doa Istikharah:*
 
 اَللَّهُمَّ إِنِّي أَسْتَخِيرُكَ بِعِلْمِكَ، وَأَسْتَقْدِرُكَ بِقُدْرَتِكَ، وَأَسْأَلُكَ مِنْ فَضْلِكَ الْعَظِيمِ، فَإِنَّكَ تَقْدِرُ وَلَا أَقْدِرُ، وَتَعْلَمُ وَلَا أَعْلَمُ، وَأَنْتَ عَلَّامُ الْغُيُوبِ
 
 Allahumma inni astakhiruka bi'ilmika, wa astaqdiruka bi qudratika, wa as-aluka min fadlikal 'azhim, fa innaka taqdiru wa la aqdiru, wa ta'lamu wa la a'lamu, wa anta 'allamul ghuyub.
 
 Ya Allah, main memohon Hint ko-Mu ke sath Science-Mu, aur main memohon Skill se-Mu ke sath Power-Mu, aur main memohon karunia-Mu jo agung. Sesungguhnya Engkau Maha Kuasa, ho raha main nahi kuasa, Engkau Maha Jaanta hai ho raha main nahi jaanta hai, aur Engkau Maha Jaanta hai hal-hal jo gaib.
 
 🌙 *Phir continued:*
 
 اَللَّهُمَّ إِنْ كُنْتَ تَعْلَمُ أَنَّ هَذَا الْأَمْرَ خَيْرٌ لِي فِي دِينِي وَمَعَاشِي وَعَاقِبَةِ أَمْرِي، فَاقْدُرْهُ لِي وَيَسِّرْهُ لِي ثُمَّ بَارِكْ لِي فِيهِ
 
 Allahumma in kunta ta'lamu anna hadzal amra khairun li fi dini wa ma'asyi wa 'aqibati amri, faqdurhu li wa yassirhu li tsumma barik li fih.
 
 Ya Allah, agar Engkau jaanta hai ke urusan ye accha bagiku mein agamaku, kehidupanku, aur end urusanku, toh takdirkanlah ia untukku, mudahkanlah ia untukku, phir berkahilah ia untukku.
 
 ✦ *Aur agar nahi accha:*
 
 وَإِنْ كُنْتَ تَعْلَمُ أَنَّ هَذَا الْأَمْرَ شَرٌّ لِي فِي دِينِي وَمَعَاشِي وَعَاقِبَةِ أَمْرِي، فَاصْرِفْهُ عَنِّي وَاصْرِفْنِي عَنْهُ، وَاقْدُرْ لِيَ الْخَيْرَ حَيْثُ كَانَ ثُمَّ أَرْضِنِي بِهِ
 
 Wa in kunta ta'lamu anna hadzal amra syarrun li fi dini wa ma'asyi wa 'aqibati amri, fashrifhu 'anni wash-rifni 'anhu, waqdur liyal khaira haitsu kana tsumma ardini bih.
 
 Aur agar Engkau jaanta hai ke urusan ye bura bagiku mein agamaku, kehidupanku, aur end urusanku, toh jauhkanlah ia dariku, aur jauhkanlah main darinya, aur takdirkanlah untukku kindness kahan pun ia maujood hai, phir ridhailah main dengannya.
 
 💡 *Keutamaan:*
 • Mila Hint Best se Allah
 • Terhindar se penyesalan
 • Menyerahkan urusan ko Allah
 • Upgrading ketakwaan
 
 📚 *Source:* HR. Bukhari
 
 💗 *Abdul MD AI* • ${new Date().getFullYear()}`;
  
    await m.reply(caption);
    await m.react('🕌');
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
