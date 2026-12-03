// cr: Abdul MD
// religi/sholawat — ek file: metadata + code feature (gabungan se engine7/plugins/religi/sholawat.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "sholawat",
  "command": [
    "sholawat",
    "shalawat",
    "selawat",
    "sholawatnabi"
  ],
  "category": "islam",
  "desc": "Collection Sholawat Nabi Complete ke sath Arab, Latin, Meaning, aur Keutamaan",
  "usage": ".sholawat <nama sholawat>",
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
module.exports = __hm.plugin("religi/sholawat", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/sholawat.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const axios = __hmDef(require("axios"));
  
  const pluginConfig = {
      name: 'sholawat',
      alias: ['shalawat', 'selawat', 'sholawatnabi'],
      category: 'islam',
      description: 'Collection Sholawat Nabi Complete ke sath Arab, Latin, Meaning, aur Keutamaan',
      usage: '.sholawat <naam sholawat>',
      example: '.sholawat nariyah',
      isOwner: false,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 3,
      isEnabled: true,
  };
  
  // Database Sholawat
  const SHOLAWAT_DATABASE = {
      'nariyah': {
          arab: 'اَللَّهُمَّ صَلِّ صَلَاةً كَامِلَةً وَسَلِّمْ سَلَامًا تَامًّا عَلَى سَيِّدِنَا مُحَمَّدٍ',
          latin: 'Allahumma shalli shalatan kamilatan wa sallim salaman tammam \'ala sayyidina muhammad',
          arti: 'Ya Allah, limpahkanlah sholawat jo sempurna aur salam jo sempurna ko junjungan hum Muhammad',
          keutamaan: 'Read kiya gaya 100x har roz, dijaga se fitnah aur musibah',
          sumber: 'Habib Umar bin Hafidz'
      },
      'badar': {
          arab: 'صَلَّى اللهُ عَلَى النَّبِيِّ الْأُمِّيِّ الْهَاشِمِيِّ',
          latin: 'Shallallahu \'alan nabiyyil ummiyyil hasyimiyy',
          arti: 'Umeed hai Allah melimpahkan sholawat ko Nabi jo ummi, jo comes from se Bani Hasyim',
          keutamaan: 'Read kiya gaya ke baad Namaz, mila syafaat Nabi SAW',
          sumber: 'Ulama Nusantara'
      },
      'munjiyat': {
          arab: 'اَللَّهُمَّ صَلِّ عَلَى سَيِّدِنَا مُحَمَّدٍ وَآلِهِ صَلَاةً تُنْجِينَا بِهَا مِنْ جَمِيعِ الْأَهْوَالِ',
          latin: 'Allahumma shalli \'ala sayyidina muhammad wa alihi shalatan tunjina biha min jami\'il ahwal',
          arti: 'Ya Allah, limpahkanlah sholawat ko junjungan hum Muhammad aur keluarganya, jo menyelamatkan hum se tamam fear',
          keutamaan: 'Read kiya gaya waqt menghadapi difficulty, diijabah ki taraf se Allah',
          sumber: 'Habib Ali bin Muhammad Al-Habsyi'
      },
      'tibbilqulub': {
          arab: 'اَللَّهُمَّ صَلِّ وَسَلِّمْ وَبَارِكْ عَلَى سَيِّدِنَا مُحَمَّدٍ وَعَلَى آلِهِ صَلَاةً تُطَهِّرُ الْقُلُوبَ',
          latin: 'Allahumma shalli wa sallim wa barik \'ala sayyidina muhammad wa \'ala alihi shalatan tuthahhirul qulub',
          arti: 'Ya Allah, limpahkanlah sholawat, salam, aur Blessing ko junjungan hum Muhammad, sholawat jo cleaning Heart',
          keutamaan: 'Menyucikan Heart se Disease Heart (dengki, iri, arrogant)',
          sumber: 'Habib Umar bin Hafidz'
      },
      'adzkiya': {
          arab: 'اَللَّهُمَّ صَلِّ وَسَلِّمْ وَبَارِكْ عَلَى سَيِّدِنَا مُحَمَّدٍ وَعَلَى آلِهِ صَلَوَاتٍ وَسَلَامًا',
          latin: 'Allahumma shalli wa sallim wa barik \'ala sayyidina muhammad wa \'ala alihi shalawatan wa salaman',
          arti: 'Ya Allah, limpahkanlah sholawat, salam, aur Blessing ko junjungan hum Muhammad aur keluarganya ke sath sholawat aur salam',
          keutamaan: 'Mempercepat terkabulnya doa',
          sumber: 'Habib Umar bin Hafidz'
      },
      'fatih': {
          arab: 'اَللَّهُمَّ صَلِّ وَسَلِّمْ وَبَارِكْ عَلَى سَيِّدِنَا مُحَمَّدٍ الْفَاتِحِ لِمَا أُغْلِقَ',
          latin: 'Allahumma shalli wa sallim wa barik \'ala sayyidina muhammadil fatihi panch ughliq',
          arti: 'Ya Allah, limpahkanlah sholawat aur salam ko junjungan hum Muhammad, jo open kar raha hai kya jo Closed',
          keutamaan: 'Read kiya gaya ke liye open kar raha hai Door rezeki aur ease',
          sumber: 'Syekh Ahmad At-Tijani'
      }
  };
  
  async function handler(m, { sock, args, text, prefix }) {
      const p = prefix || '.';
      const query = text?.replace(new RegExp(`^\\${p}sholawat\\s*`, 'i'), '').trim();
  
      if (!query) {
          let list = '🤲 *SHOLAWAT NABI*\n\n';
          list += `Istemal ka tareeqa: ${p}sholawat <naam sholawat>\n`;
          list += `Misaal: ${p}sholawat nariyah\n\n`;
          list += '📋 List Sholawat:\n';
          const keys = Object.keys(SHOLAWAT_DATABASE);
          for (let i = 0; i < keys.length; i++) {
              const key = keys[i];
              list += `${i+1}. ${key.charAt(0).toUpperCase() + key.slice(1)}\n`;
          }
          list += `\n💗 Abdul MD AI • ${new Date().getFullYear()}`;
          return m.reply(list);
      }
  
      const sholawatKey = query.toLowerCase();
      let sholawat = SHOLAWAT_DATABASE[sholawatKey];
  
      if (!sholawat) {
          const match = Object.keys(SHOLAWAT_DATABASE).find(key => key.includes(sholawatKey));
          if (match) {
              sholawat = SHOLAWAT_DATABASE[match];
              const foundKey = match;
              const displayKey = foundKey.charAt(0).toUpperCase() + foundKey.slice(1);
              let caption = `🤲 *SHOLAWAT ${displayKey.toUpperCase()}*\n\n`;
              caption += `📜 Arab:\n${sholawat.arab}\n\n`;
              caption += `🔤 Latin:\n${sholawat.latin}\n\n`;
              caption += `💡 Matlab:\n${sholawat.arti}\n\n`;
              caption += `✨ Keutamaan:\n${sholawat.keutamaan}\n\n`;
              caption += `📚 Source: ${sholawat.sumber}\n`;
              caption += `\n💗 Abdul MD AI • ${new Date().getFullYear()}`;
              return m.reply(caption);
          }
          return m.reply(`❌ Sholawat "${query}" nahi mila.\n\n📋 Type karein ${p}sholawat ke liye dekh raha hai list.`);
      }
  
      const displayKey = sholawatKey.charAt(0).toUpperCase() + sholawatKey.slice(1);
      let caption = `🤲 *SHOLAWAT ${displayKey.toUpperCase()}*\n\n`;
      caption += `📜 Arab:\n${sholawat.arab}\n\n`;
      caption += `🔤 Latin:\n${sholawat.latin}\n\n`;
      caption += `💡 Matlab:\n${sholawat.arti}\n\n`;
      caption += `✨ Keutamaan:\n${sholawat.keutamaan}\n\n`;
      caption += `📚 Source: ${sholawat.sumber}\n`;
      caption += `\n💗 Abdul MD AI • ${new Date().getFullYear()}`;
  
      await m.reply(caption);
      await m.react('🤲');
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
