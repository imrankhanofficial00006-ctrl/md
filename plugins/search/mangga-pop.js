// cr: Abdul MD
// talash/Mango-pop — ek file: metadata + code feature (gabungan se engine7/plugins/talash/Mango-pop.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "mangalist",
  "command": [
    "mangalist"
  ],
  "category": "search",
  "desc": "Abdul MD Feature",
  "usage": "",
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
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/search").split('\\').join('/')
module.exports = __hm.plugin("search/mangga-pop", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/mangga-pop.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmNs = (m) => (m && m.__esModule ? m : (m !== null && (typeof m === 'object' || typeof m === 'function') ? Object.assign(Object.create(null), m, { default: m }) : { default: m }));
  const __hmExports = {};
  const FEATURE_CREDIT = "Feature By: Abdul MD\nFeature SC Bot Abdul MD 👑";
  
  
  const fetch = __hmDef(require("node-fetch"));
  const cheerio = __hmNs(require("cheerio"));
  
  // Ye Scrape Nya
  async function fetchMangaList() {
      try {
          const url = "https://natsu.id";
          const response = await fetch(url);
  
          if (!response.ok) {
              throw new Error(`Nakaam fetch kar raha hai data se ${url}, status: ${response.status}`);
          }
  
          const html = await response.text();
          const $ = cheerio.load(html);
  
          const mangaList = [];
  
          $(".listupd.popularslider .bs").each((_, element) => {
              const title = $(element).find(".bigor .tt").text().trim();
              const chapter = $(element).find(".bigor .epxs").text().trim();
              const rating = $(element).find(".bigor .numscore").text().trim();
              const link = $(element).find("a").attr("href");
              const image = $(element).find("img").attr("src");
  
              if (title && link) { 
                  mangaList.push({
                      title,
                      chapter,
                      rating,
                      link,
                      image,
                  });
              }
          });
  
          return mangaList;
      } catch (error) {
          console.error(`Error: ${error.message}`);
          return [];
      }
  }
  //Limit Scrape 
  
  const pluginConfig = {
    name: "mangalist",
    alias: [],
    category: "search",
    description: "Abdul MD Feature",
    usage: "",
    example: "",
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 3,
    energi: 0,
    isEnabled: true,
  };
  
  const handler = async (m, { conn }) => {
      m.reply('Meherbani kar ke Wait....');
      const mangaList = await fetchMangaList();
  
      if (mangaList.length === 0) {
          return m.reply('❌ Nakaam fetch kar raha hai list manga. Dobara koshish karein baad mein.');
      }
  
      for (const manga of mangaList.slice(0, 5)) { //Max Bhej raha 5 (Tabdeel karein Khud Bhi Sakta hai)
          const caption = `
  📖 *${manga.title}*
  📄 Chapter: ${manga.chapter}
  ⭐ Rating: ${manga.rating || 'N/A'}
  🔗 Link: ${manga.link}
          `.trim();
  
          
          await conn.sendMessage(
              m.chat,
              {
                  image: { url: manga.image }, 
                  caption: caption, 
              },
              { quoted: m }
          );
      }
  
      m.reply('');
  };
  
  
  
  Object.defineProperty(__hmExports, "FEATURE_CREDIT", { enumerable: true, get: () => FEATURE_CREDIT });
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
