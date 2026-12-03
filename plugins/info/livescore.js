// cr: Abdul MD
// info/livescore — ek file: metadata + code feature (gabungan se engine3/plugins/info/livescore.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "livescore",
  "command": [
    "livescore",
    "skorbola",
    "livebola",
    "skor"
  ],
  "category": "info",
  "desc": "Show kar raha hai live score Match Football se Goal.com",
  "usage": ".livescore",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 5,
  "energi": 2,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/info").split('\\').join('/')
module.exports = __hm.plugin("info/livescore", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/livescore.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const axios = __hmDef(require("axios"));
  
  const pluginConfig = {
      name: 'livescore',
      alias: ['skorbola', 'livebola', 'skor'],
      category: 'info',
      description: 'Show kar raha hai live score Match Football se Goal.com',
      usage: '.livescore',
      example: '.livescore',
      isOwner: false,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 5,
      energi: 2,
      isEnabled: true
  };
  
  const _headerGacor = {
    'accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
    'accept-language': 'id-ID,id;q=0.9,en-US;q=0.8,en;q=0.7',
    'user-agent': 'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36'
  };
  
  async function ambilLivescore(edisi = 'id') {
    try {
      const url = edisi === 'id' ? 'https://www.goal.com/id/livescore' : `https://www.goal.com/${edisi}/live-scores`;
      const res = await axios.get(url, { headers: _headerGacor, timeout: 15000 });
      const cocok = res.data.match(/__NEXT_DATA__" type="application\/json">(.*?)<\/script>/s);
      if (!cocok) throw new Error('Nakaam find kiya data Score');
      const json = JSON.parse(cocok[1]);
      const liveScores = json?.props?.pageProps?.content?.liveScores;
      if (!liveScores) throw new Error('Data liveScores khali');
      return liveScores;
    } catch (error) {
      throw new Error(error.message);
    }
  }
  
  function _statusIndo(status) {
    const map = {
      FIXTURE: 'Abhi nahi Start karein',
      LIVE: 'Ongoing',
      FINISHED: 'Complete',
      POSTPONED: 'Delayed',
      CANCELLED: 'Cancelled',
      HALF_TIME: 'Down Drink'
    };
    return map[status] || status;
  }
  
  function _rapikanPertandingan(dataMentah) {
    return dataMentah.map(grup => ({
      kompetisi: grup.competition?.name || '-',
      pertandingan: (grup.matches || []).map(m => ({
        status: _statusIndo(m.status),
        waktu: m.startDate,
        tuanRumah: m.teamA?.name,
        tandang: m.teamB?.name,
        skorTuanRumah: (typeof m.score?.teamA === 'object' && m.score?.teamA !== null) ? (m.score.teamA.current ?? m.score.teamA.normalTime ?? m.score.teamA.score ?? '-') : (m.score?.teamA ?? '-'),
        skorTandang: (typeof m.score?.teamB === 'object' && m.score?.teamB !== null) ? (m.score.teamB.current ?? m.score.teamB.normalTime ?? m.score.teamB.score ?? '-') : (m.score?.teamB ?? '-'),
        kartuMerahTuanRumah: m.redCards?.teamA ?? 0,
        kartuMerahTandang: m.redCards?.teamB ?? 0,
        periode: (typeof m.period === 'object' && m.period !== null) ? (m.period.name ?? m.period.short ?? m.period.long ?? '-') : (m.period || '')
      }))
    }));
  }
  
  async function handler(m, { text }) {
      try {
          await m.react('🕕');
          const data = await ambilLivescore('id');
          const rapi = _rapikanPertandingan(data);
          
          if (!rapi || rapi.length === 0) {
              await m.react('❌');
              return m.reply(`⚽ *LIVESCORE BALL* ⚽\n\nWaqt ye nahi maujood hai Match jo ho raha ongoing ya dijadwalkan.`);
          }
          
          let caption = `⚽ *LIVE SCORE BALL Din Ye* ⚽\n\n`;
          
          let count = 0;
          for (const grup of rapi) {
              if (count >= 15) break; 
              if (grup.pertandingan.length === 0) continue;
              
              caption += `🏆 *${grup.kompetisi.toUpperCase()}*\n`;
              
              for (const p of grup.pertandingan) {
                  const skorA = p.skorTuanRumah;
                  const skorB = p.skorTandang;
                  
                  let kmA = p.kartuMerahTuanRumah > 0 ? ` 🟥${p.kartuMerahTuanRumah}` : '';
                  let kmB = p.kartuMerahTandang > 0 ? ` 🟥${p.kartuMerahTandang}` : '';
                  
                  caption += `▪️ ${p.tuanRumah}${kmA} *[ ${skorA} - ${skorB} ]* ${p.tandang}${kmB}\n`;
                  caption += `   └ ⏳ _Status: ${p.status}_`;
                  if (p.periode) caption += ` | ⏱️ _${p.periode}_`;
                  caption += `\n`;
              }
              caption += `\n`;
              count++;
          }
          
          caption += `_Sumber: Goal.com_`;
          
          await m.reply(caption.trim());
          await m.react('✅');
      } catch (e) {
          console.error(e);
          await m.react('❌');
          m.reply(`❌ *Nakaam FETCH KAR RAHA HAI SCORE*\n\nSorry, System nakaam fetch kar raha hai data live score waqt ye. Error: _${e.message}_`);
      }
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
