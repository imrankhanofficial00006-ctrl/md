// cr: Abdul MD
// downloader/stickerly2 — ek file: metadata + code feature (gabungan se engine8/plugins/downloader/stickerly2.js)
const __hm = require("../../lib/adapter/e8.js")
const __meta = {
  "name": "stickerly2",
  "command": [
    "stickerly2",
    "sly2",
    "stickersly2"
  ],
  "category": "downloader",
  "desc": "Download sticker pack data from Sticker.ly link",
  "usage": ".stickerly <url>",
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
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/downloader").split('\\').join('/')
module.exports = __hm.plugin("downloader/stickerly2", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/stickerly2.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmNs = (m) => (m && m.__esModule ? m : (m !== null && (typeof m === 'object' || typeof m === 'function') ? Object.assign(Object.create(null), m, { default: m }) : { default: m }));
  const __hmExports = {};
  const axios = __hmDef(require("axios"));
  const cheerio = __hmNs(require("cheerio"));
  
  const pluginConfig = {
      name: 'stickerly2',
      alias: ['sly2', 'stickersly2'],
      category: 'downloader',
      description: 'Download sticker pack data from Sticker.ly link',
      usage: '.stickerly <url>',
      example: '.stickerly https://sticker.ly/s/CWCW7W',
      isOwner: false,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 5,
      energi: 1,
      isEnabled: true
  }
  
  async function handler(m, { sock, args, text, prefix, command }) {
      try {
          const url = args[0] || text;
          if (!url) {
              return await m.reply(`❌ *Format Ghalat*\n\nIstemal ki misaal:\n> ${prefix + command} https://sticker.ly/s/CWCW7W`);
          }
  
          if (!url.includes('sticker.ly')) {
              return await m.reply('❌ *Link ghalat hai!* Meherbani kar ke daalein link Sticker.ly jo sahi.');
          }
  
          await m.reply('⏳ *Ho raha fetch kar raha hai data sticker.ly...*');
  
          const res = await axios.get(url, {
              headers: {
                  'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
              },
          });
  
          const $ = cheerio.load(res.data);
  
          // 1. Unwan & Author
          const title = $('div.sticker_name strong').text().trim() || 'Unknown';
          const author = $('span.sticker_author').text().trim() || 'Unknown';
  
          // 2. Pack ID se URL
          const packMatch = url.match(/\/s\/([A-Z0-9]+)/i);
          const packId = packMatch ? packMatch[1] : null;
  
          // 3. Lein URL .png (Convert se .webp)
          const stickers = [];
          $('#content_images li').each((i, el) => {
              const $img =$(el).find('img').first();
              const src = $img.attr('src');
              if (!src) return;
  
              const pngUrl = src.replace(/\.webp$/i, '.png');
              const fileName = pngUrl.split('/').pop() || '';
              const id = fileName.replace(/\.png$/i, '');
  
              stickers.push({
                  index: i,
                  id: id,
                  url: pngUrl,
              });
          });
  
          if (stickers.length === 0) {
              return await m.reply('❌ *Nakaam:* Nahi sakta hai find kiya Sticker se link wo.');
          }
  
          // Format text nateeja
          let caption = `🎨 *STICKER.LY DOWNLOADER*\n\n`;
          caption += `📌 *Unwan:* ${title}\n`;
          caption += `👤 *Author:* ${author}\n`;
          caption += `🆔 *Pack ID:* ${packId || '-'}\n`;
          caption += `📦 *Total Sticker:* ${stickers.length}\n\n`;
          
          // Show kar raha hai kuch example link Sticker Top (ya bheja gaya JSON/list ke mutabiq Needs)
          caption += `🔗 *Example Link Tasveer Pehla:*\n> ${stickers[0].url}`;
  
          await m.reply(caption);
  
      } catch (error) {
          console.error('Stickerly Plugin Error:', error);
          await m.reply('❌ *FAILED*\n\n> ' + error.message);
      }
  }
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
