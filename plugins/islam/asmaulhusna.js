// cr: Abdul MD
// religi/asmaulhusna — ek file: metadata + code feature (gabungan se engine3/plugins/religi/asmaulhusna.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "asmaulhusna",
  "command": [
    "asmaul",
    "husna",
    "99names"
  ],
  "category": "islam",
  "desc": "99 Name Allah (Asmaul Husna)",
  "usage": ".asmaulhusna [Number/Name]",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 3,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/religi").split('\\').join('/')
module.exports = __hm.plugin("religi/asmaulhusna", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/asmaulhusna.js'
  const __hmExports = {};
  const { getRandomItem, getItemByIndex, searchItem, getAllData } = require("../../lib/ext/src/lib/haimiya-game-data.js");
  const pluginConfig = {
      name: 'asmaulhusna',
      alias: ['asmaul', 'husna', '99names'],
      category: 'islam',
      description: '99 Naam Allah (Asmaul Husna)',
      usage: '.asmaulhusna [number/naam]',
      example: '.asmaulhusna 1\n.asmaulhusna ar rahman',
      isOwner: false,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 3,
      energi: 0,
      isEnabled: true
  };
  
  async function handler(m) {
      const query = m.args.join(' ').trim();
      
      let name;
      
      if (!query) {
          name = getRandomItem('asmaulhusna.json');
      } else if (/^\d+$/.test(query)) {
          const index = parseInt(query);
          if (index < 1 || index > 99) {
              await m.reply('❌ Number zaroori hai darmiyan 1-99!');
              return;
          }
          name = getItemByIndex('asmaulhusna.json', index);
      } else if (query.toLowerCase() === 'all' || query.toLowerCase() === 'semua') {
          const allNames = getAllData('asmaulhusna.json');
          let text = `☪️ *ASMAUL HUSNA*\n`;
          text += `> 99 Naam Allah SWT\n\n`;
          text += `\`\`\``;
          
          for (const n of allNames.slice(0, 33)) {
              text += `${n.index}. ${n.latin}\n`;
          }
          
          text += `\`\`\`\n`;
          text += `> Page 1/3\n\n`;
          text += `_Gunakan .asmaulhusna [number] ke liye detail_`;
          
          await m.reply(text);
          return;
      } else {
          name = searchItem('asmaulhusna.json', query, 'latin');
      }
      
      if (!name) {
          await m.reply('❌ Name nahi mila!\n_Coba Number 1-99 ya Name latin_');
          return;
      }
      
      let text = `☪️ *ASMAUL HUSNA*\n\n`;
      text += `\`\`\``;
      text += `📍 Number : ${name.index}\n`;
      text += `🔤 Latin : ${name.latin}\n`;
      text += `📜 Arab  : ${name.arabic}`;
      text += `\`\`\`\n\n`;
      text += `> 🇮🇩 Meaning (ID): ${name.translation_id}\n`;
      text += `> 🇬🇧 Meaning (EN): ${name.translation_en}`;
      
      await m.reply(text);
  }
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
