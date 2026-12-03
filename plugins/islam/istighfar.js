// cr: Abdul MD
// religi/istighfar — ek file: metadata + code feature (gabungan se engine7/plugins/religi/istighfar.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "istighfar",
  "command": ["sayyidulistighfar", "sayyidul"],
  "category": "islam",
  "desc": "Sayyidul Istighfar (Doa Istighfar Best) Complete Arab, Latin, Meaning, aur Keutamaan",
  "usage": ".istighfar",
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
module.exports = __hm.plugin("religi/istighfar", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/istighfar.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const axios = __hmDef(require("axios"));
  
  const pluginConfig = {
    name: 'istighfar',
    alias: ['sayyidulistighfar', 'istighfar', 'sayyidul'],
    category: 'islam',
    description: 'Sayyidul Istighfar (Doa Istighfar Best) Complete Arab, Latin, Meaning, aur Keutamaan',
    usage: '.istighfar',
    example: '.istighfar',
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 3,
    isEnabled: true,
  };
  
  async function handler(m, { sock }) {
    const caption = `🤲 *SAYYIDUL ISTIGHFAR*
 Doa Istighfar Best (Penghulu Istighfar)
 
 📜 *Arab:*
 اَللَّهُمَّ أَنْتَ رَبِّيْ لَا إِلَهَ إِلَّا أَنْتَ، خَلَقْتَنِيْ وَأَنَا عَبْدُكَ، وَأَنَا عَلَى عَهْدِكَ وَوَعْدِكَ مَا اسْتَطَعْتُ، أَعُوْذُ بِكَ مِنْ شَرِّ مَا صَنَعْتُ، أَبُوءُ لَكَ بِنِعْمَتِكَ عَلَيَّ، وَأَبُوءُ لَكَ بِذَنْبِيْ، فَاغْفِرْ لِيْ، فَإِنَّهُ لَا يَغْفِرُ الذُّنُوْبَ إِلَّا أَنْتَ
 
 🔤 *Latin:*
 Allahumma anta rabbi la ilaha illa anta, khalaqtani wa ana 'abduka, wa ana 'ala 'ahdika wa wa'dika mastatha'tu, a'udzu bika min syarri ma shana'tu, Gray'u laka bini'matika 'alayya, wa Gray'u laka bidzanbi, faghfir li, fa innahu la yaghfirudz dzunuba illa anta.
 
 💡 *Matlab:*
 Ya Allah, Engkau hai Tuhanku, nahi maujood hai Tuhan is ke ilawa Engkau. Engkau ho chuka menciptakanku aur main hai hamba-Mu. Main hoga loyal par perjanjian-Mu aur wada-Mu semampuku. Main berlindung ko-Mu se crime jo ho chuka main perbuat. Main mengakui nikmat-Mu kepadaku, aur main mengakui dosaku. Toh ampunilah main, kyunke sesungguhnya nahi maujood hai jo mengampuni Gunah siwaye Engkau.
 
 ✨ *Keutamaan Sayyidul Istighfar:*
 
 1. Doa istighfar Best jo diajarkan Rasulullah SAW
 2. Read kiya gaya morning aur petang → dijamin dakhil hon Jannat
 3. Gunah diampuni agarche sebanyak buih mein lautan
 4. Mila ketenangan Heart aur Protection Allah
 5. Read kiya gaya 3x baad Namaz → diampuni dosanya
 
 📖 *Rasulullah SAW bersabda:*
 "Item kaun membacanya ke sath yaqeen mein morning din, phir passed away par din wo, toh ia dakhil hon Jannat. Aur Item kaun membacanya ke sath yaqeen mein night din, phir passed away par night wo, toh ia dakhil hon Jannat." (HR. Bukhari)
 
 📚 *Source:* HR. Bukhari (no. 6306)
 
 💗 *Abdul MD AI* • ${new Date().getFullYear()}`;
  
    await m.reply(caption);
    await m.react('🤲');
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
