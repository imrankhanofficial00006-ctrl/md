// cr: Abdul MD
// religi/zikir — ek file: metadata + code feature (gabungan se engine7/plugins/religi/zikir.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "zikir",
  "command": [
    "zikir",
    "dzikir",
    "wirid",
    "zikirpagi",
    "zikirpetang"
  ],
  "category": "islam",
  "desc": "Collection Zikir Daily (Morning, Petang, Ke baad Namaz, aur Baqi)",
  "usage": ".zikir <pagi/petang/sholat>",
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
module.exports = __hm.plugin("religi/zikir", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/zikir.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const axios = __hmDef(require("axios"));
  
  const pluginConfig = {
    name: 'zikir',
    alias: ['dzikir', 'wirid', 'zikirpagi', 'zikirpetang'],
    category: 'islam',
    description: 'Collection Zikir Daily (Morning, Petang, Baad Namaz, aur Baqi)',
    usage: '.zikir <pagi/petang/sholat>',
    example: '.zikir morning',
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 3,
    isEnabled: true,
  };
  
  // Database Zikir
  const ZIKIR_DATABASE = {
    'pagi': {
      nama: 'Zikir Morning',
      waktu: 'Ke baad Namaz Fajr pahunch gaya terbit Sun',
      daftar: [
        {
          arab: 'اَللَّهُمَّ بِكَ أَصْبَحْنَا وَبِكَ أَمْسَيْنَا وَبِكَ نَحْيَا وَبِكَ نَمُوتُ وَإِلَيْكَ النُّشُورُ',
          latin: 'Allahumma bika ashbana wa bika amsaina wa bika nahya wa bika namutu wa ilaikan nusyur',
          arti: 'Ya Allah, ke sath-Mu hum berpagi Day, ke sath-Mu hum bersore Day, ke sath-Mu hum Alive, ke sath-Mu hum Dead, aur ko-Mu hum wapas.',
          jumlah: '1x'
        },
        {
          arab: 'اَللَّهُمَّ إِنِّي أَسْأَلُكَ عِلْمًا نَافِعًا وَرِزْقًا طَيِّبًا وَعَمَلًا مُتَقَبَّلًا',
          latin: 'Allahumma inni as-aluka \'ilman nafi\'an wa rizqan thayyiban wa \'amalan mutaqabbalan',
          arti: 'Ya Allah, main memohon ko-Mu Science jo faidemand, rezeki jo accha, aur amal jo received.',
          jumlah: '1x'
        },
        {
          arab: 'سُبْحَانَ اللَّهِ وَبِحَمْدِهِ عَدَدَ خَلْقِهِ وَرِضَا نَفْسِهِ وَزِنَةَ عَرْشِهِ وَمِدَادَ كَلِمَاتِهِ',
          latin: 'Subhanallahi wa bihamdihi \'adada khalqihi wa ridha nafsihi wa zinata \'arshihi wa midada kalimatih',
          arti: 'Maha Suci Allah aur tamam puji ke liye-, sebanyak makhluk-, aur keridhaan diri-, aur seberat \'Arsy-, aur sebanyak Ink Sentence-Sentence-.',
          jumlah: '3x'
        },
        {
          arab: 'لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ',
          latin: 'La ilaha illallahu wahdahu la syarika lah, lahul mulku wa lahul hamdu wa huwa \'ala kulli syai\'in qadir',
          arti: 'Maujood nahi hai Tuhan is ke ilawa Allah Jo Maha Esa, maujood nahi hai Ally ke liye-. Ka- Kingdom aur ka- tamam puji, aur Wo Maha Kuasa upar tamam koi cheez.',
          jumlah: '10x'
        }
      ]
    },
    'petang': {
      nama: 'Zikir Petang',
      waktu: 'Ke baad Namaz Asr pahunch gaya Maghrib',
      daftar: [
        {
          arab: 'اَللَّهُمَّ بِكَ أَمْسَيْنَا وَبِكَ أَصْبَحْنَا وَبِكَ نَحْيَا وَبِكَ نَمُوتُ وَإِلَيْكَ النُّشُورُ',
          latin: 'Allahumma bika amsaina wa bika ashbana wa bika nahya wa bika namutu wa ilaikan nusyur',
          arti: 'Ya Allah, ke sath-Mu hum bersore Day, ke sath-Mu hum berpagi Day, ke sath-Mu hum Alive, ke sath-Mu hum Dead, aur ko-Mu hum wapas.',
          jumlah: '1x'
        },
        {
          arab: 'اَللَّهُمَّ إِنِّي أَسْأَلُكَ خَيْرَ هَذِهِ اللَّيْلَةِ وَخَيْرَ مَا فِيهَا وَأَعُوذُ بِكَ مِنْ شَرِّهَا وَشَرِّ مَا فِيهَا',
          latin: 'Allahumma inni as-aluka khaira hadzihil lailati wa khaira ma fiha wa a\'udzu bika min syarriha wa syarri ma fiha',
          arti: 'Ya Allah, main memohon ko-Mu kindness aaj raat aur kindness kya jo maujood hai is ke andar, aur main berlindung ko-Mu se kejahatannya aur crime kya jo maujood hai is ke andar.',
          jumlah: '1x'
        }
      ]
    },
    'sholat': {
      nama: 'Zikir Ke baad Namaz',
      waktu: 'Ke baad Namaz Fardhu',
      daftar: [
        {
          arab: 'أَسْتَغْفِرُ اللَّهَ (3x)',
          latin: 'Astaghfirullah (3x)',
          arti: 'Main memohon ampun ko Allah (3x)',
          jumlah: '3x'
        },
        {
          arab: 'اَللَّهُمَّ أَنْتَ السَّلَامُ وَمِنْكَ السَّلَامُ تَبَارَكْتَ يَا ذَا الْجَلَالِ وَالْإِكْرَامِ',
          latin: 'Allahumma antas salam wa minkas salam tabarakta ya dzal jalali wal ikram',
          arti: 'Ya Allah, Engkaulah keselamatan, aur se-Mu lah keselamatan. Maha Suci Engkau, wahai Tuhan jo rakhta hai keagungan aur kemuliaan.',
          jumlah: '1x'
        },
        {
          arab: 'لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ',
          latin: 'La ilaha illallahu wahdahu la syarika lah, lahul mulku wa lahul hamdu wa huwa \'ala kulli syai\'in qadir',
          arti: 'Maujood nahi hai Tuhan is ke ilawa Allah Jo Maha Esa, maujood nahi hai Ally ke liye-. Ka- Kingdom aur ka- tamam puji, aur Wo Maha Kuasa upar tamam koi cheez.',
          jumlah: '1x'
        },
        {
          arab: 'سُبْحَانَ اللَّهِ (33x)',
          latin: 'Subhanallah (33x)',
          arti: 'Maha Suci Allah (33x)',
          jumlah: '33x'
        },
        {
          arab: 'اَلْحَمْدُ لِلَّهِ (33x)',
          latin: 'Alhamdulillah (33x)',
          arti: 'Tamam puji ke liye Allah (33x)',
          jumlah: '33x'
        },
        {
          arab: 'اَللَّهُ أَكْبَرُ (33x)',
          latin: 'Allahu Akbar (33x)',
          arti: 'Allah Maha Bada (33x)',
          jumlah: '33x'
        },
        {
          arab: 'لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ',
          latin: 'La ilaha illallahu wahdahu la syarika lah, lahul mulku wa lahul hamdu wa huwa \'ala kulli syai\'in qadir',
          arti: 'Maujood nahi hai Tuhan is ke ilawa Allah Jo Maha Esa, maujood nahi hai Ally ke liye-. Ka- Kingdom aur ka- tamam puji, aur Wo Maha Kuasa upar tamam koi cheez.',
          jumlah: '1x'
        }
      ]
    },
    'tidur': {
      nama: 'Zikir Pehle Sleep',
      waktu: 'Pehle sleep',
      daftar: [
        {
          arab: 'بِاسْمِكَ اللَّهُمَّ أَمُوتُ وَأَحْيَا',
          latin: 'Bismikallahumma amutu wa ahya',
          arti: 'Ke sath Name-Mu ya Allah, main Dead aur main Alive.',
          jumlah: '1x'
        },
        {
          arab: 'اَللَّهُمَّ قِنِي عَذَابَكَ يَوْمَ تَبْعَثُ عِبَادَكَ',
          latin: 'Allahumma qini \'adzabaka yauma tab\'atsu \'ibadak',
          arti: 'Ya Allah, peliharalah main se siksa-Mu din ko Engkau membangkitkan hamba-hamba-Mu.',
          jumlah: '3x'
        },
        {
          arab: 'سُبْحَانَ اللَّهِ (33x)',
          latin: 'Subhanallah (33x)',
          arti: 'Maha Suci Allah (33x)',
          jumlah: '33x'
        },
        {
          arab: 'اَلْحَمْدُ لِلَّهِ (33x)',
          latin: 'Alhamdulillah (33x)',
          arti: 'Tamam puji ke liye Allah (33x)',
          jumlah: '33x'
        },
        {
          arab: 'اَللَّهُ أَكْبَرُ (34x)',
          latin: 'Allahu Akbar (34x)',
          arti: 'Allah Maha Bada (34x)',
          jumlah: '34x'
        }
      ]
    }
  };
  
  async function handler(m, { sock, args, text, prefix }) {
    const p = prefix || '.';
    const query = text?.replace(new RegExp(`^\\${p}zikir\\s*`, 'i'), '').trim();
  
    if (!query) {
      let list = '🤲 *ZIKIR DAILY COMPLETE*\n\n';
      list += `Istemal ka tareeqa: ${p}zikir <pagi/petang/sholat/tidur>\n`;
      list += `Misaal: ${p}zikir morning\n\n`;
      list += '📋 List Zikir:\n';
      const keys = Object.keys(ZIKIR_DATABASE);
      for (let i = 0; i < keys.length; i++) {
        const key = keys[i];
        list += `${i+1}. ${key.charAt(0).toUpperCase() + key.slice(1)}\n`;
      }
      list += `\n💗 Abdul MD AI • ${new Date().getFullYear()}`;
      return m.reply(list);
    }
  
    const zikirKey = query.toLowerCase();
    let zikir = ZIKIR_DATABASE[zikirKey];
  
    if (!zikir) {
      const match = Object.keys(ZIKIR_DATABASE).find(key => key.includes(zikirKey));
      if (match) {
        zikir = ZIKIR_DATABASE[match];
        const foundKey = match;
        const displayKey = foundKey.charAt(0).toUpperCase() + foundKey.slice(1);
        let caption = `🤲 *ZIKIR ${displayKey.toUpperCase()}*\n`;
        caption += `⏰ ${zikir.waktu}\n\n`;
        for (const dz of zikir.daftar) {
          caption += `📜 ${dz.arab}\n`;
          caption += `🔤 ${dz.latin}\n`;
          caption += `💡 ${dz.arti}\n`;
          caption += `📌 Read kiya gaya ${dz.jumlah}\n\n`;
        }
        caption += `💗 Abdul MD AI • ${new Date().getFullYear()}`;
        return m.reply(caption);
      }
      return m.reply(`❌ Zikir "${query}" nahi mila.\n\n📋 Type karein ${p}zikir ke liye dekh raha hai list.`);
    }
  
    const displayKey = zikirKey.charAt(0).toUpperCase() + zikirKey.slice(1);
    let caption = `🤲 *ZIKIR ${displayKey.toUpperCase()}*\n`;
    caption += `⏰ ${zikir.waktu}\n\n`;
    for (const dz of zikir.daftar) {
      caption += `📜 ${dz.arab}\n`;
      caption += `🔤 ${dz.latin}\n`;
      caption += `💡 ${dz.arti}\n`;
      caption += `📌 Read kiya gaya ${dz.jumlah}\n\n`;
    }
    caption += `💗 Abdul MD AI • ${new Date().getFullYear()}`;
  
    await m.reply(caption);
    await m.react('🤲');
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
