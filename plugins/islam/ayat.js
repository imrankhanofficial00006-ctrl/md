// cr: Abdul MD
// religi/ayat — ek file: metadata + code feature (gabungan se engine7/plugins/religi/ayat.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "ayat",
  "command": [
    "ayat",
    "ayatpilihan",
    "suratpilihan"
  ],
  "category": "islam",
  "desc": "Collection Ayat Options Al-Quran (Arsy, Chair, Ruqyah, wagera)",
  "usage": ".ayat <nama ayat>",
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
module.exports = __hm.plugin("religi/ayat", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/ayat.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const axios = __hmDef(require("axios"));
  
  const pluginConfig = {
    name: 'ayat',
    alias: ['ayatpilihan', 'suratpilihan'],
    category: 'islam',
    description: 'Collection Ayat Options Al-Quran (Arsy, Chair, Ruqyah, wagera)',
    usage: '.ayat <naam ayat>',
    example: '.ayat Chair',
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 3,
    isEnabled: true,
  };
  
  // Database Ayat Options
  const AYAT_DATABASE = {
    'kursi': {
      nama: 'Ayat Chair',
      surah: 'Al-Baqarah: 255',
      arab: 'اَللّٰهُ لَاۤ اِلٰهَ اِلَّا هُوَۚ اَلْحَيُّ الْقَيُّوْمُۚ لَا تَأْخُذُهٗ سِنَةٌ وَّلَا نَوْمٌۗ لَهُ مَا فِى السَّمٰوٰتِ وَمَا فِى الْاَرْضِۗ مَنْ ذَا الَّذِيْ يَشْفَعُ عِنْدَهٗٓ اِلَّا بِاِذْنِهٖۗ يَعْلَمُ مَا بَيْنَ اَيْدِيْهِمْ وَمَا خَلْفَهُمْۖ وَلَا يُحِيْطُوْنَ بِشَيْءٍ مِّنْ عِلْمِهٖٓ اِلَّا بِمَا شَاۤءَۗ وَسِعَ كُرْسِيُّهُ السَّمٰوٰتِ وَالْاَرْضَۖ وَلَا يَـُٔوْدُهٗ حِفْظُهُمَاۚ وَهُوَ الْعَلِيُّ الْعَظِيْمُ',
      latin: 'Allahu la ilaha illa huwal hayyul qayyum, la ta\'khudzuhu sinatuw wa la naum, lahu ma fis-samawati wa ma fil-ard, man dzalladzi yasyfa\'u \'indahu illa bi-idznih, ya\'lamu ma baina aidihim wa ma khalfahum, wa la yuhithuna bi syai-in min \'ilmihi illa bima sya-a, wasi\'a kursiyyuhus-samawati wal-ard, wa la ya\'uduhu hifzhuhuma, wa huwal \'aliyyul \'azhim.',
      arti: 'Allah, maujood nahi hai Tuhan is ke ilawa Wo. Jo Maha Alive, Jo lagatar menerus mengurus (makhluk-). Nahi neend aa rahi hai aur nahi sleep. Kepunyaan- kya jo mein Sky aur mein Earth. Tiada jo sakta de raha hai syafaat mein Side- baghair Permission-. Wo jaanta hai kya jo mein hadapan wo log aur peeche wo log, aur wo log nahi jaanta hai koi cheez kya pun ke bare mein Science- balke kya jo Wo kehendaki. Chair- meliputi Sky aur Earth. Aur Wo nahi mehsoos kar raha hai bhaari memelihara keduanya, aur Wo Maha Ooncha, Maha Bada.',
      keutamaan: 'Read kiya gaya ke baad Namaz mandatory → penghalang enter karein Jannat. Read kiya gaya morning & petang → Protection se Devil.'
    },
    'arsy': {
      nama: 'Ayat Arsy',
      surah: 'Al-Baqarah: 255 (lanjutan)',
      arab: 'اَللّٰهُمَّ إِنِّي أَعُوذُ بِكَ مِنَ الْكَسَلِ وَالْهَرَمِ',
      latin: 'Allahumma inni a\'udzu bika minal kasali wal harami',
      arti: 'Ya Allah, main berlindung ko-Mu se Taste sust aur pikun.',
      keutamaan: 'Protection se kemalasan aur ketuaan.'
    },
    'ruqyah': {
      nama: 'Ayat Ruqyah',
      surah: 'Al-Fatihah + Al-Ikhlas + Al-Falaq + An-Nas',
      arab: 'بِسْمِ اللَّهِ الرَّحْمَنِ الرَّحِيمِ (1) الْحَمْدُ لِلَّهِ رَبِّ الْعَالَمِينَ (2) الرَّحْمَنِ الرَّحِيمِ (3) مَالِكِ يَوْمِ الدِّينِ (4) إِيَّاكَ نَعْبُدُ وَإِيَّاكَ نَسْتَعِينُ (5) اهْدِنَا الصِّرَاطَ الْمُسْتَقِيمَ (6) صِرَاطَ الَّذِينَ أَنْعَمْتَ عَلَيْهِمْ غَيْرِ الْمَغْضُوبِ عَلَيْهِمْ وَلَا الضَّالِّينَ (7)',
      latin: 'Bismillahirrahmanirrahim. Alhamdulillahi rabbil \'alamin. Arrahmanirrahim. Maliki yaumiddin. Iyyaka na\'budu wa iyyaka nasta\'in. Ihdinas shiratal mustaqim. Shiratal ladzina an\'amta \'alaihim ghairil maghdubi \'alaihim wa lad dhallin.',
      arti: 'Ke sath Name Allah Jo Maha Pengasih, Maha Penyayang. Tamam puji ke liye Allah, Tuhan poora Nature, Jo Maha Pengasih, Maha Penyayang, Owner Day pembalasan. Sirf ko Engkaulah hum menyembah aur sirf ko Engkaulah hum memohon pertolongan. Tunjukilah hum Road jo straight, yani Road log-log jo ho chuka Engkau dein nikmat, nahi Road wo log jo dimurkai aur nahi Road wo log jo sesat.',
      keutamaan: 'Read kiya gaya ke liye pengobatan (ruqyah), Protection se Issue jin aur Magic.'
    },
    'mukminun': {
      nama: 'Ayat 10 Letter Al-Mukminun',
      surah: 'Al-Mukminun: 10-11',
      arab: 'اُولٰۤىِٕكَ هُمُ الْوَارِثُوْنَۙ (10) الَّذِيْنَ يَرِثُوْنَ الْفِرْدَوْسَۗ هُمْ فِيْهَا خٰلِدُوْنَ (11)',
      latin: 'Ula\'ika humul-waritsun. Alladzina yaritsunal-firdaus, hum fiha khalidun.',
      arti: 'Merekalah log-log jo hoga mewarisi (Jannat Firdaus). Wo log kekal is ke andar.',
      keutamaan: 'Doa hasil karne ke liye Jannat Firdaus.'
    },
    'tahmid': {
      nama: 'Sentence Tahmid',
      surah: 'HR. Bukhari & Muslim',
      arab: 'سُبْحَانَ اللَّهِ وَبِحَمْدِهِ سُبْحَانَ اللَّهِ الْعَظِيمِ',
      latin: 'Subhanallahi wa bihamdihi, subhanallahil \'azhim',
      arti: 'Maha Suci Allah ke sath tamam puji-, Maha Suci Allah Jo Maha Agung.',
      keutamaan: 'Read kiya gaya 100x, Gunah diampuni agarche sebanyak buih mein lautan.'
    },
    'istighfar': {
      nama: 'Istighfar',
      surah: 'HR. Bukhari',
      arab: 'أَسْتَغْفِرُ اللَّهَ الْعَظِيمَ الَّذِي لَا إِلَهَ إِلَّا هُوَ الْحَيُّ الْقَيُّومُ وَأَتُوبُ إِلَيْهِ',
      latin: 'Astaghfirullahal \'azhim alladzi la ilaha illa huwal hayyul qayyum wa atubu ilaih',
      arti: 'Main memohon ampun ko Allah Jo Maha Agung, jo tiada Tuhan is ke ilawa Wo, Jo Maha Alive, Jo Maha Stand Khud, aur main bertaubat ko-.',
      keutamaan: 'Read kiya gaya 100x, dibukakan Door rezeki aur diampuni Gunah.'
    },
    'talbiyah': {
      nama: 'Talbiyah',
      surah: 'HR. Bukhari & Muslim',
      arab: 'لَبَّيْكَ اللَّهُمَّ لَبَّيْكَ، لَبَّيْكَ لَا شَرِيكَ لَكَ لَبَّيْكَ، إِنَّ الْحَمْدَ وَالنِّعْمَةَ لَكَ وَالْمُلْكَ، لَا شَرِيكَ لَكَ',
      latin: 'Labbaika allahumma labbaik, labbaika la syarika laka labbaik, innal hamda wan ni\'Eye laka wal mulk, la syarika lak.',
      arti: 'Main aaya memenuhi panggilan-Mu ya Allah, main aaya memenuhi panggilan-Mu, tiada Ally ke liye-Mu, sesungguhnya tamam puji aur nikmat hai ka-Mu aur Kingdom, tiada Ally ke liye-Mu.',
      keutamaan: 'Read kiya gaya waqt melaksanakan Ibadat haji aur umrah.'
    },
    'doa sapu jagat': {
      nama: 'Doa Broom Jagat',
      surah: 'Al-Baqarah: 201',
      arab: 'رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الْآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ',
      latin: 'Rabbana atina fid-dunya hasanah wa fil-akhirati hasanah waqina \'adzabannar',
      arti: 'Ya Tuhan hum, berilah hum kindness duniya mein aur kindness mein akhirat aur peliharalah hum se siksa Jahannam.',
      keutamaan: 'Doa jo sab se aksar read kiya gaya ki taraf se Nabi Muhammad SAW.'
    }
  };
  
  async function handler(m, { sock, args, text, prefix }) {
    const p = prefix || '.';
    const query = text?.replace(new RegExp(`^\\${p}ayat\\s*`, 'i'), '').trim();
  
    if (!query) {
      let list = '🕌 *AYAT OPTIONS AL-QURAN*\n\n';
      list += `Istemal ka tareeqa: ${p}ayat <naam ayat>\n`;
      list += `Misaal: ${p}ayat Chair\n\n`;
      list += '📋 List Ayat:\n';
      const keys = Object.keys(AYAT_DATABASE);
      for (let i = 0; i < keys.length; i++) {
        const key = keys[i];
        list += `${i+1}. ${key.charAt(0).toUpperCase() + key.slice(1)}\n`;
      }
      list += `\n💗 Abdul MD AI • ${new Date().getFullYear()}`;
      return m.reply(list);
    }
  
    const ayatKey = query.toLowerCase();
    let ayat = AYAT_DATABASE[ayatKey];
  
    if (!ayat) {
      const match = Object.keys(AYAT_DATABASE).find(key => key.includes(ayatKey));
      if (match) {
        ayat = AYAT_DATABASE[match];
        const foundKey = match;
        const displayKey = foundKey.charAt(0).toUpperCase() + foundKey.slice(1);
        let caption = `🕌 *${ayat.nama}*\n`;
        caption += `📖 ${ayat.surah}\n\n`;
        caption += `📜 Arab:\n${ayat.arab}\n\n`;
        caption += `🔤 Latin:\n${ayat.latin}\n\n`;
        caption += `💡 Matlab:\n${ayat.arti}\n\n`;
        caption += `✨ Keutamaan:\n${ayat.keutamaan}\n\n`;
        caption += `💗 Abdul MD AI • ${new Date().getFullYear()}`;
        return m.reply(caption);
      }
      return m.reply(`❌ Ayat "${query}" nahi mila.\n\n📋 Type karein ${p}ayat ke liye dekh raha hai list.`);
    }
  
    const displayKey = ayatKey.charAt(0).toUpperCase() + ayatKey.slice(1);
    let caption = `🕌 *${ayat.nama}*\n`;
    caption += `📖 ${ayat.surah}\n\n`;
    caption += `📜 Arab:\n${ayat.arab}\n\n`;
    caption += `🔤 Latin:\n${ayat.latin}\n\n`;
    caption += `💡 Matlab:\n${ayat.arti}\n\n`;
    caption += `✨ Keutamaan:\n${ayat.keutamaan}\n\n`;
    caption += `💗 Abdul MD AI • ${new Date().getFullYear()}`;
  
    await m.reply(caption);
    await m.react('🕌');
  }
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
