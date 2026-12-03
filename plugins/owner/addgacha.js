// cr: Abdul MD
// owner/addgacha — ek file: metadata + code feature (gabungan se engine7/plugins/owner/addgacha.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "addgacha",
  "command": [
    "addgacha",
    "add-gacha",
    "tambahgacha",
    "adddarling"
  ],
  "category": "owner",
  "desc": "add karein Character database mein gacha darling",
  "usage": ".add-gacha Name Character | https://url.mp4",
  "owner": true,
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
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/owner").split('\\').join('/')
module.exports = __hm.plugin("owner/addgacha", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/addgacha.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const fs = __hmDef(require("fs"));
  const path = __hmDef(require("path"));
  // plugins/owner/add-gacha.js
  
  const pluginConfig = {
      name: 'addgacha',
      alias: ['add-gacha', 'tambahgacha', 'adddarling'],
      category: 'owner',
      description: 'Add karein Character database mein gacha darling',
      usage: '.add-gacha Naam Character | https://url.mp4',
      example: '.add-gacha Abdul MD | https://example.com/video.mp4',
      isOwner: true,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 3,
      energi: 0,
      isEnabled: true
  };
  
  // Path file JSON
  const DARLING_JSON_PATH = path.join(process.cwd(), 'database', 'darling.json');
  
  // Make sure karein folder database maujood hai
  function ensureDatabase() {
      const dbDir = path.join(process.cwd(), 'database');
      if (!fs.existsSync(dbDir)) {
          fs.mkdirSync(dbDir, { recursive: true });
      }
      if (!fs.existsSync(DARLING_JSON_PATH)) {
          fs.writeFileSync(DARLING_JSON_PATH, JSON.stringify({ characters: [] }, null, 2));
      }
  }
  ensureDatabase();
  
  // Function read karein JSON
  function getDarlingList() {
      try {
          const data = fs.readFileSync(DARLING_JSON_PATH, 'utf-8');
          const json = JSON.parse(data);
          return json.characters || [];
      } catch (err) {
          console.error('[AddGacha] Error read karein JSON:', err);
          return [];
      }
  }
  
  // Function save karein JSON
  function saveDarlingList(characters) {
      try {
          const data = JSON.stringify({ characters }, null, 2);
          fs.writeFileSync(DARLING_JSON_PATH, data, 'utf-8');
          return true;
      } catch (err) {
          console.error('[AddGacha] Error save karein JSON:', err);
          return false;
      }
  }
  
  async function handler(m, { sock, args, prefix, command }) {
      // 🔥 FIX: Lein args se m.text ya m.args
      let commandArgs = [];
      
      // Koshish karein lein se m.args pehle
      if (m.args && Array.isArray(m.args)) {
          commandArgs = m.args;
      } 
      // Agar nahi maujood hai, lein se m.text
      else if (m.text) {
          // Delete karein prefix aur command se text
          const textWithoutCommand = m.text.replace(new RegExp(`^${prefix}${command}`), '').trim();
          // Pisahin ki bunyad par spasi lekin perhatikan kutipan
          commandArgs = textWithoutCommand.match(/(?:[^\s"']+|"[^"]*"|'[^']*')/g) || [];
          // Bersihin kutipan
          commandArgs = commandArgs.map(arg => arg.replace(/^["']|["']$/g, ''));
      }
      
      const fullText = commandArgs.join(' ');
      
      console.log('[AddGacha] Command args:', commandArgs);
      console.log('[AddGacha] Full text:', fullText);
      
      // Check karein format: Naam | URL
      if (!fullText || !fullText.includes('|')) {
          return m.reply(
              `❌ *Format ghalat hai!*\n\n` +
              `> Istemal karein format:\n` +
              `> \`${prefix}add-gacha Naam Character | https://url-video.mp4\`\n\n` +
              `> Misaal:\n` +
              `> \`${prefix}add-gacha Abdul MD | https://misaal.com/haimiya.mp4\`\n` +
              `> \`${prefix}add-gacha Abdul MD | https://cdn.com/ichigo.mp4\`\n\n` +
              `> Example multi URL:\n` +
              `> \`${prefix}add-gacha Abdul MD | https://url1.mp4,https://url2.mp4\``
          );
      }
  
      // Pisahkan naam aur URL
      const separatorIndex = fullText.indexOf('|');
      let name = fullText.substring(0, separatorIndex).trim();
      let urlPart = fullText.substring(separatorIndex + 1).trim();
  
      if (!name || !urlPart) {
          return m.reply(
              `❌ *Naam ya URL nahi ijazat khali!*\n\n` +
              `> Format: \`Naam | URL\`\n` +
              `> Misaal: \`Abdul MD | https://misaal.com/video.mp4\``
          );
      }
  
      // Handle multiple URLs (pisah use koma)
      let urls = [];
      if (urlPart.includes(',')) {
          urls = urlPart.split(',').map(u => u.trim());
      } else {
          urls = [urlPart];
      }
  
      // Filter URL jo valid
      urls = urls.filter(u => u.startsWith('http://') || u.startsWith('https://'));
      
      if (urls.length === 0) {
          return m.reply(
              `❌ *URL ghalat hai!*\n\n` +
              `> Make sure karein URL started ke sath http:// ya https://\n` +
              `> URL: \`${urlPart}\``
          );
      }
  
      // Read karein data jo ho chuka maujood hai
      let characters = getDarlingList();
      
      // Check karein kya naam ho chuka maujood hai
      const existingIndex = characters.findIndex(
          c => c.name.toLowerCase() === name.toLowerCase()
      );
  
      let action = '';
      let newList = [...characters];
  
      if (existingIndex !== -1) {
          // Update Character jo ho chuka maujood hai
          const existingUrls = characters[existingIndex].urls || [characters[existingIndex].url];
          const allUrls = [...new Set([...existingUrls, ...urls])];
          
          newList[existingIndex] = {
              name: name,
              urls: allUrls,
              updated_at: new Date().toISOString(),
              updated_by: m.pushName || m.sender.split('@')[0]
          };
          action = `🔄 *UPDATE* (+${urls.length} video naya)`;
      } else {
          // Add karein Character naya
          newList.push({
              name: name,
              urls: urls,
              added_at: new Date().toISOString(),
              added_by: m.pushName || m.sender.split('@')[0]
          });
          action = `✨ *Add karein Naya* (${urls.length} video)`;
      }
  
      // Save karein file mein
      if (saveDarlingList(newList)) {
          m.react('✅');
          
          const totalChars = newList.length;
          const totalVideos = newList.reduce((sum, c) => sum + (c.urls || [c.url]).length, 0);
          
          let urlPreview = urls[0].substring(0, 50);
          if (urls.length > 1) {
              urlPreview += `... (+${urls.length - 1} video doosra)`;
          } else if (urls[0].length > 50) {
              urlPreview += '...';
          }
          
          return m.reply(
              `╭━━〔 🎀 *GACHA DARLING* 〕━━⬣\n` +
              `│\n` +
              `│ ${action}\n` +
              `│\n` +
              `│ 💗 *Naam:* ${name}\n` +
              `│ 🎬 *Total Video:* ${urls.length}\n` +
              `│ 📹 *Preview:* ${urlPreview}\n` +
              `│\n` +
              `│ 📊 *Total Character:* ${totalChars}\n` +
              `│ 🎥 *Total video:* ${totalVideos}\n` +
              `│\n` +
              `│ 💕 *Abhi sakta hai di-gacha ke sath:*\n` +
              `│    \`${prefix}gacha-zero\`\n` +
              `│\n` +
              `╰━━━━━━━━━━━━━━━━━⬣`
          );
      } else {
          m.react('❌');
          return m.reply(`❌ *Nakaam save kar raha hai!* Baad mein dobara koshish karein.\n\n> Check karein permission folder database.`);
      }
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
