// cr: Abdul MD
// tools/ghanta — ek file: metadata + code feature (gabungan se engine7/plugins/tools/ghanta.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "timeis",
  "command": [
    "timeis",
    "waktujakarta"
  ],
  "category": "tools",
  "desc": "check karein Time Jakarta se time.is",
  "usage": ".timeis",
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
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/tools").split('\\').join('/')
module.exports = __hm.plugin("tools/jam", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/jam.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmNs = (m) => (m && m.__esModule ? m : (m !== null && (typeof m === 'object' || typeof m === 'function') ? Object.assign(Object.create(null), m, { default: m }) : { default: m }));
  const __hmExports = {};
  const axios = __hmDef(require("axios"));
  const cheerio = __hmNs(require("cheerio"));
  
  const pluginConfig = {
    name: 'timeis',
    alias: ['waktujakarta'],
    category: 'tools',
    description: 'Check karein waqt Jakarta se time.is',
    usage: '.timeis',
    example: '.timeis',
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 3,
    energi: 0,
    isEnabled: true,
  };
  
  async function handler(m) {
    await m.react('⏳');
    try {
      const { data } = await axios.get('https://time.is/id/Jakarta', {
        headers: { 'User-Agent': 'Mozilla/5.0' },
        timeout: 15000,
      });
      const $ = cheerio.load(data);
      const lokasi = $('#msgdiv b').text().trim() || 'Jakarta';
      const tanggal = $('#dd').text().trim() || 'Nahi mila';
      const jam = $('#clock0_bg').text().trim() || new Date().toLocaleTimeString('id-ID', {
        hour12: false,
        timeZone: 'Asia/Jakarta',
      });
  
      await m.reply(`*Waqt di Jakarta Abhi*\n\n*Location:* ${lokasi}\n*Tareekh:* ${tanggal}\n*Ghanta:* ${jam}`);
      await m.react('✅');
    } catch (error) {
      console.error('[JAM]', error?.message || error);
      await m.react('❌');
      await m.reply('❌ Nakaam fetch kar raha hai data waqt se time.is.');
    }
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
