// cr: Abdul MD
// tools/readmore — ek file: metadata + code feature (gabungan se engine3/plugins/tools/readmore.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "readmore",
  "command": [
    "readmore",
    "selengkapnya",
    "spoiler"
  ],
  "category": "tools",
  "desc": "banayein Text read karein selengkapnya (spoiler)",
  "usage": ".readmore <text_awal>|<text_akhir>",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 5,
  "energi": 1,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/tools").split('\\').join('/')
module.exports = __hm.plugin("tools/readmore", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/readmore.js'
  const __hmExports = {};
  const pluginConfig = {
      name: 'readmore',
      alias: ['selengkapnya', 'spoiler'],
      category: 'tools',
      description: 'Bana raha text read karein selengkapnya (spoiler)',
      usage: '.readmore <text_awal>|<text_akhir>',
      example: '.readmore Hai|Ye hai Message secret',
      isGroup: false,
      isBotAdmin: false,
      isAdmin: false,
      cooldown: 5,
      energi: 1,
      isEnabled: true
  };
  
  function handler(m, { sock }) {
      const text = m.text;
      
      if (!text) {
          return m.reply(`⚠️ Feedback text!\nMisaal: \`${m.prefix}${m.command} Salam|Ye text tersembunyi\``);
      }
      
      let [l, r] = text.split('|');
      if (!l) l = '';
      if (!r) r = '';
      
      const readmore = String.fromCharCode(8206).repeat(4001);
      
      m.reply(l + readmore + r);
  }
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
