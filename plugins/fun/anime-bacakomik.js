// cr: Abdul MD
// anime/anime-bacakomik — ek file: metadata + code feature (gabungan se engine2/plugins/anime/anime-bacakomik.js)
const __hm = require("../../lib/adapter/e2.js")
const __meta = {
  "command": [
    "bacakomik",
    "komik",
    "komikpopuler",
    "komiksearch"
  ],
  "category": "fun",
  "owner": false,
  "group": false,
  "admin": false,
  "botAdmin": false,
  "desc": "Feature bacakomik (Abdul MD Pack)"
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/anime").split('\\').join('/')
module.exports = __hm.plugin("anime/anime-bacakomik", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/anime-bacakomik.js'
  const __hmExports = {};
  /**
 *» Name :* — [ READ KAREIN COMIC ] —
 *» Type :* Plugin - ESM
 *» Base Url :* https://bacakomik.my
    *» Creator :* Abdul MD
  **/
  
  const { getRekomendasi, searchComic, getAllChapters, getChapterImages, formatSearch, formatPopular, formatChapters } = require("../../lib/ext/lib/scrape/bacakomik.js");
  
  let handler = async (m, { conn, args, usedPrefix, command }) => {
      try {
          const sub = (args[0] || 'help').toLowerCase();
  
          if (['help', 'menu', '?'].includes(sub) || args.length === 0 && !['populer', 'popular'].includes(sub)) {
              return await conn.sendMessage(m.chat, {
                  text: [
                      '📚 *BacaKomik Scraper*',
                      '',
                      `• ${usedPrefix + command} talash karein <unwan>`,
                      `• ${usedPrefix + command} populer [limit]`,
                      `• ${usedPrefix + command} chapters <unwan/url>`,
                      `• ${usedPrefix + command} chapter <unwan/url> <number>`,
                      `• ${usedPrefix + command} chapter <url-chapter>`,
                      '',
                      '*Contoh:*',
                      `${usedPrefix + command} talash karein solo leveling`,
                      `${usedPrefix + command} populer 10`,
                      `${usedPrefix + command} chapter solo leveling 1`
                  ].join('\n')
              }, { quoted: m });
          }
  
          if (['cari', 'search'].includes(sub)) {
              const query = args.slice(1).join(' ').trim();
              if (!query) return m.reply(`❌ Daalein unwan Comic.\nMisaal: ${usedPrefix + command} talash karein solo leveling`);
  
              m.reply(`🔎 Talash kar raha Comic *${query}*...`);
              const res = await searchComic(query);
              if (!res.status) return m.reply(`❌ ${res.message}`);
              return m.reply(`🔎 *Nateeja talash: ${query}*\n\n${formatSearch(res.data)}`);
          }
  
          if (['populer', 'popular', 'rekomendasi'].includes(sub)) {
              const limit = parseInt(args[1], 10) || 15;
              m.reply('📈 Fetch kar raha hai Comic populer...');
              const res = await getRekomendasi(limit);
              if (!res.status) return m.reply(`❌ ${res.message}`);
              return m.reply(`📈 *Comic Populer BacaKomik*\n\n${formatPopular(res.data)}`);
          }
  
          if (['chapters', 'chapterlist', 'listchapter'].includes(sub)) {
              const target = args.slice(1).join(' ').trim();
              if (!target) return m.reply(`❌ Daalein unwan ya URL Comic.\nMisaal: ${usedPrefix + command} chapters solo leveling`);
  
              m.reply('📖 Fetch kar raha hai list chapter...');
              const res = await getAllChapters(target);
              if (!res.status) return m.reply(`❌ ${res.message}`);
              return m.reply(formatChapters(res.data));
          }
  
          if (['chapter', 'read', 'baca'].includes(sub)) {
              const commandArgs = args.slice(1);
              if (!commandArgs.length) {
                  return m.reply(`❌ URL daalein chapter ya unwan + number chapter.\nMisaal:\n${usedPrefix + command} chapter solo leveling 1`);
              }
  
              let target = '';
              let chapterNum = null;
  
              if (commandArgs[0]?.startsWith('http')) {
                  target = commandArgs[0];
              } else {
                  chapterNum = commandArgs.length > 1 ? commandArgs.pop() : null;
                  target = commandArgs.join(' ').trim();
              }
  
              m.reply('🖼️ Fetch kar raha hai tasveer chapter...');
              const res = await getChapterImages(target, chapterNum);
              if (!res.status) return m.reply(`❌ ${res.message}`);
  
              const images = res.data?.image_url || [];
              if (!images.length) return m.reply('❌ Nahi find kiya tasveer par chapter wo.');
  
              const MAX_IMAGES = 30;
              const sendImages = images.slice(0, MAX_IMAGES);
  
              await conn.sendMessage(m.chat, {
                  text: [
                      `📖 *${res.data.title || 'Comic'}*`,
                      `📑 *${res.data.chapter || 'Chapter'}*`,
                      `🖼️ Total tasveer: ${images.length}`,
                      '',
                      images.length > MAX_IMAGES ? `⚠️ Show kar raha hai ${MAX_IMAGES} tasveer pehla.` : 'Send kar raha hai Page...'
                  ].join('\n')
              }, { quoted: m });
  
              for (let i = 0; i < sendImages.length; i++) {
                  try {
                      await conn.sendMessage(m.chat, {
                          image: { url: sendImages[i] },
                          caption: `📖 ${res.data.title || 'Comic'}\n📑 ${res.data.chapter || 'Chapter'}\n🖼️ Page ${i + 1}/${images.length}`
                      }, { quoted: m });
                  } catch (err) {
                      console.error(`Bhejne mein nakami hui tasveer ${i + 1}:`, err);
                  }
              }
              return;
          }
  
          return m.reply(`❌ Subcommand *${sub}* nahi known.\nUse karein ${usedPrefix + command} madad ke liye dekh raha hai Usage.`);
      } catch (err) {
          console.error('[BacaKomik]', err);
          return m.reply(`❌ Koi error aa gaya hai: ${err.message}`);
      }
  };
  
  handler.help = ['bacakomik', 'komik'];
  handler.tags = ['anime'];
  handler.command = /^(bacakomik|komik|komiksearch|komikpopuler)$/i;
  
  const __hmDefault = handler;
  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  return __hmExports
})
