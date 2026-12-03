// cr: Abdul MD
// religi/nisfusyaban — ek file: metadata + code feature (gabungan se engine7/plugins/religi/nisfusyaban.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "nisfusyaban",
  "command": [
    "nisfusyaban",
    "nisfu",
    "malamnisfu",
    "syaban"
  ],
  "category": "islam",
  "desc": "Info Complete ke bare mein Night Nisfu Syaban (doa, amalan, keutamaan)",
  "usage": ".nisfusyaban",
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
module.exports = __hm.plugin("religi/nisfusyaban", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/nisfusyaban.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const axios = __hmDef(require("axios"));
  
  const pluginConfig = {
    name: 'nisfusyaban',
    alias: ['nisfu', 'malamnisfu', 'syaban'],
    category: 'islam',
    description: 'Maloomat Complete ke bare mein Night Nisfu Syaban (doa, amalan, keutamaan)',
    usage: '.nisfusyaban',
    example: '.nisfusyaban',
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 3,
    isEnabled: true,
  };
  
  async function handler(m, { sock }) {
    const now = new Date();
    const year = now.getFullYear();
  
    // Perkiraan tareekh Nisfu Syaban (2027)
    const targetDate = new Date('2027-02-13T00:00:00+07:00');
    const diffMs = targetDate - now;
    const diffDays = Math.ceil(diffMs / (1000 * 60 * 60 * 24));
  
    let countdownText = '';
    let statusEmoji = '';
    let statusMessage = '';
  
    if (diffDays <= 0) {
      statusEmoji = '🌙';
      statusMessage = '✨ Night Nisfu Syaban ho chuka pahuncha! ✨';
      countdownText = '🌙 Night full ampunan aur rahmat Allah!';
    } else {
      statusEmoji = '⏳';
      statusMessage = 'Ki taraf Night Nisfu Syaban';
      countdownText = `${diffDays} din dobara`;
    }
  
    const caption = `🕌 *NIGHT NISFU SYABAN*
 ${statusEmoji} ${statusMessage}
 
 📅 Tareekh: 15 Syaban 1448 H
 🌙 Waqt: Night din (ba'da Maghrib)
 📆 Perkiraan: ${targetDate.toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
  ⏳ Countdown: ${countdownText}
 
 ✨ Keutamaan Night Nisfu Syaban:
 1. Night bhara hua ampunan se Allah SWT
 2. Allah mencatat Destiny setahun aage
 3. Door rahmat aur maghfirah opened chauda
 4. Doa-doa dikabulkan ki taraf se Allah
 5. Dibebaskannya hamba se api Jahannam
 
 🤲 Amalan jo Dianjurkan:
 • Read karta hai Surah Yasin 3x (niat lamba Age, rezeki, iman)
 • Shalat Sunnah (Min 2 rakaat)
 • Perbanyak Istighfar aur Doa
 • Read karta hai Doa Nisfu Syaban
 • Bersedekah aur berbuat accha
 
 📖 Doa Nisfu Syaban:
 اَللَّهُمَّ يَا ذَا الْمَنِّ وَلَا يُمَنُّ عَلَيْهِ، يَا ذَا الْجَلَالِ وَالْإِكْرَامِ، يَا ذَا الطَّوْلِ وَالْإِنْعَامِ، لَا إِلَٰهَ إِلَّا أَنْتَ، ظَهْرَ اللَّاجِئِينَ، وَجَارَ الْمُسْتَجِيرِينَ، وَأَمَانَ الْخَائِفِينَ...
 
 📚 Source: HR. Ibnu Majah, Al-Baihaqi
 💗 Abdul MD AI • ${year}`;
  
    await m.reply(caption);
    await m.react('🕌');
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
