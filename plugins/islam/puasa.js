// cr: Abdul MD
// religi/Roza — ek file: metadata + code feature (gabungan se engine7/plugins/religi/Roza.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "Roza",
  "command": [
    "puasa",
    "puasasunnah",
    "puasasenin",
    "puasakamis",
    "puasadawud"
  ],
  "category": "islam",
  "desc": "Guide Roza Sunnah Complete (Monday-Thursday, Dawud, Arafah, Asyura, wagera)",
  "usage": ".puasa <nama puasa>",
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
module.exports = __hm.plugin("religi/puasa", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/puasa.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const axios = __hmDef(require("axios"));
  
  const pluginConfig = {
    name: 'puasa',
    alias: ['puasasunnah', 'puasasenin', 'puasakamis', 'puasadawud'],
    category: 'islam',
    description: 'Guide Roza Sunnah Complete (Monday-Thursday, Dawud, Arafah, Asyura, wagera)',
    usage: '.puasa <naam puasa>',
    example: '.puasa Monday',
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 3,
    isEnabled: true,
  };
  
  // Database Roza Sunnah
  const PUASA_DATABASE = {
    'senin': {
      nama: 'Roza Monday',
      hari: 'Monday',
      arab: 'نَوَيْتُ صَوْمَ يَوْمِ الْاِثْنَيْنِ سُنَّةً لِلَّهِ تَعَالَى',
      latin: 'Nawaitu shauma yaumil itsnaini sunnatan lillahi ta\'ala',
      arti: 'Main niat Roza sunnah Day Monday kyunki Allah Ta\'ala',
      keutamaan: 'Day lahirnya Rasulullah SAW, aur diangkatnya amal perbuatan',
      sumber: 'HR. Muslim'
    },
    'kamis': {
      nama: 'Roza Thursday',
      hari: 'Thursday',
      arab: 'نَوَيْتُ صَوْمَ يَوْمِ الْخَمِيْسِ سُنَّةً لِلَّهِ تَعَالَى',
      latin: 'Nawaitu shauma yaumil khamisi sunnatan lillahi ta\'ala',
      arti: 'Main niat Roza sunnah Day Thursday kyunki Allah Ta\'ala',
      keutamaan: 'Day diangkatnya amal perbuatan, aur Day kahan doa diijabah',
      sumber: 'HR. Muslim'
    },
    'dawud': {
      nama: 'Roza Dawud',
      hari: 'Selang-seling (1 Day Roza, 1 Day nahi)',
      arab: 'نَوَيْتُ صَوْمَ دَاوُدَ سُنَّةً لِلَّهِ تَعَالَى',
      latin: 'Nawaitu shauma dawuda sunnatan lillahi ta\'ala',
      arti: 'Main niat Roza sunnah Dawud kyunki Allah Ta\'ala',
      keutamaan: 'Roza jo sab se loved Allah, jaise Roza Nabi Dawud AS',
      sumber: 'HR. Bukhari'
    },
    'arafah': {
      nama: 'Roza Arafah',
      hari: '9 Dzulhijjah',
      arab: 'نَوَيْتُ صَوْمَ عَرَفَةَ سُنَّةً لِلَّهِ تَعَالَى',
      latin: 'Nawaitu shauma arafata sunnatan lillahi ta\'ala',
      arti: 'Main niat Roza sunnah Arafah kyunki Allah Ta\'ala',
      keutamaan: 'Delete kar raha hai Gunah setahun jo phir aur setahun jo hoga aaya',
      sumber: 'HR. Muslim'
    },
    'asyura': {
      nama: 'Roza Asyura',
      hari: '10 Muharram',
      arab: 'نَوَيْتُ صَوْمَ عَاشُوْرَاءَ سُنَّةً لِلَّهِ تَعَالَى',
      latin: 'Nawaitu shauma \'asyuuraa-a sunnatan lillahi ta\'ala',
      arti: 'Main niat Roza sunnah Asyura kyunki Allah Ta\'ala',
      keutamaan: 'Delete kar raha hai Gunah setahun jo phir',
      sumber: 'HR. Muslim'
    },
    "sya'ban": {
      nama: 'Roza Sya\'ban',
      hari: 'Month Sya\'ban (perbanyak Roza)',
      arab: 'نَوَيْتُ صَوْمَ شَعْبَانَ سُنَّةً لِلَّهِ تَعَالَى',
      latin: 'Nawaitu shauma sya\'bana sunnatan lillahi ta\'ala',
      arti: 'Main niat Roza sunnah Sya\'ban kyunki Allah Ta\'ala',
      keutamaan: 'Month jo aksar dilupakan, Door ki taraf Ramadan',
      sumber: 'HR. Bukhari & Muslim'
    },
    'enam': {
      nama: 'Roza 6 Day Syawal',
      hari: '6 Day mein Month Syawal',
      arab: 'نَوَيْتُ صَوْمَ سِتَّةٍ مِنْ شَوَّالٍ سُنَّةً لِلَّهِ تَعَالَى',
      latin: 'Nawaitu shauma sittatin min syawwalin sunnatan lillahi ta\'ala',
      arti: 'Main niat Roza sunnah 6 Day Syawal kyunki Allah Ta\'ala',
      keutamaan: 'Jaise Roza setahun full',
      sumber: 'HR. Muslim'
    },
    'senin kamis': {
      nama: 'Roza Monday-Thursday',
      hari: 'Monday aur Thursday',
      arab: 'نَوَيْتُ صَوْمَ يَوْمِ الْاِثْنَيْنِ وَالْخَمِيْسِ سُنَّةً لِلَّهِ تَعَالَى',
      latin: 'Nawaitu shauma yaumil itsnaini wal khamisi sunnatan lillahi ta\'ala',
      arti: 'Main niat Roza sunnah Day Monday aur Thursday kyunki Allah Ta\'ala',
      keutamaan: 'Merging keutamaan Roza Monday aur Thursday',
      sumber: 'HR. Muslim'
    },
    '3hari': {
      nama: 'Roza 3 Day Har Month (Ayyamul Bidh)',
      hari: '13, 14, 15 Hijriyah',
      arab: 'نَوَيْتُ صَوْمَ أَيَّامِ الْبِيْضِ سُنَّةً لِلَّهِ تَعَالَى',
      latin: 'Nawaitu shauma ayyamil bidhi sunnatan lillahi ta\'ala',
      arti: 'Main niat Roza sunnah Ayyamul Bidh kyunki Allah Ta\'ala',
      keutamaan: 'Jaise Roza setahun full',
      sumber: 'HR. Bukhari & Muslim'
    }
  };
  
  async function handler(m, { sock, args, text, prefix }) {
    const p = prefix || '.';
    const query = text?.replace(new RegExp(`^\\${p}puasa\\s*`, 'i'), '').trim();
  
    if (!query) {
      let list = '🌙 *ROZA SUNNAH COMPLETE*\n\n';
      list += `Istemal ka tareeqa: ${p}Roza <naam puasa>\n`;
      list += `Misaal: ${p}Roza Monday\n\n`;
      list += '📋 List Roza Sunnah:\n';
      const keys = Object.keys(PUASA_DATABASE);
      for (let i = 0; i < keys.length; i++) {
        const key = keys[i];
        list += `${i+1}. ${key.charAt(0).toUpperCase() + key.slice(1)}\n`;
      }
      list += `\n💗 Abdul MD AI • ${new Date().getFullYear()}`;
      return m.reply(list);
    }
  
    const puasaKey = query.toLowerCase();
    let puasa = PUASA_DATABASE[puasaKey];
  
    if (!puasa) {
      const match = Object.keys(PUASA_DATABASE).find(key => key.includes(puasaKey));
      if (match) {
        puasa = PUASA_DATABASE[match];
        const foundKey = match;
        const displayKey = foundKey.charAt(0).toUpperCase() + foundKey.slice(1);
        let caption = `🌙 *ROZA ${displayKey.toUpperCase()}*\n\n`;
        caption += `📌 Din: ${puasa.hari}\n\n`;
        caption += `📜 Niat:\n${puasa.arab}\n\n`;
        caption += `🔤 Latin:\n${puasa.latin}\n\n`;
        caption += `💡 Matlab:\n${puasa.arti}\n\n`;
        caption += `✨ Keutamaan:\n${puasa.keutamaan}\n\n`;
        caption += `📚 Source: ${puasa.sumber}\n`;
        caption += `\n💗 Abdul MD AI • ${new Date().getFullYear()}`;
        return m.reply(caption);
      }
      return m.reply(`❌ Roza "${query}" nahi mila.\n\n📋 Type karein ${p}Roza ke liye dekh raha hai list.`);
    }
  
    const displayKey = puasaKey.charAt(0).toUpperCase() + puasaKey.slice(1);
    let caption = `🌙 *ROZA ${displayKey.toUpperCase()}*\n\n`;
    caption += `📌 Din: ${puasa.hari}\n\n`;
    caption += `📜 Niat:\n${puasa.arab}\n\n`;
    caption += `🔤 Latin:\n${puasa.latin}\n\n`;
    caption += `💡 Matlab:\n${puasa.arti}\n\n`;
    caption += `✨ Keutamaan:\n${puasa.keutamaan}\n\n`;
    caption += `📚 Source: ${puasa.sumber}\n`;
    caption += `\n💗 Abdul MD AI • ${new Date().getFullYear()}`;
  
    await m.reply(caption);
    await m.react('🌙');
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
