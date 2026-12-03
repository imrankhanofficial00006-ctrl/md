// cr: Abdul MD
// talash/mltour — ek file: metadata + code feature (gabungan se engine7/plugins/talash/mltour.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "mltour",
  "command": [
    "mltour"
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
module.exports = __hm.plugin("search/mltour", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/mltour.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmNs = (m) => (m && m.__esModule ? m : (m !== null && (typeof m === 'object' || typeof m === 'function') ? Object.assign(Object.create(null), m, { default: m }) : { default: m }));
  const __hmExports = {};
  const FEATURE_CREDIT = "Feature By: Abdul MD\nFeature SC Bot Abdul MD 👑";
  
  
  const axios = __hmDef(require("axios"));
  const cheerio = __hmNs(require("cheerio"));
  const fs = __hmDef(require("fs"));
  const path = __hmDef(require("path"));
  
  // File ke liye save kar raha hai data Tournament aakhri
  const lastTournamentsFile = path.resolve('lastTournaments.json');
  
  // Function ke liye save kar raha hai data Tournament aakhri
  function saveLastTournaments(tournaments) {
      fs.writeFileSync(lastTournamentsFile, JSON.stringify(tournaments, null, 2));
  }
  
  // Function ke liye loading data Tournament aakhri
  function loadLastTournaments() {
      if (fs.existsSync(lastTournamentsFile)) {
          return JSON.parse(fs.readFileSync(lastTournamentsFile, 'utf-8'));
      }
      return [];
  }
  
  // Function ke liye hasil kar raha hai Tournament Latest
  async function latestTourMobileLegends() {
      try {
          const { data } = await axios.get('https://infotourney.com/tournament/mobile-legends');
          const $ = cheerio.load(data);
          const tournaments = [];
  
          $('.items-row .item').each((index, element) => {
              const title = $(element).find('h2 a').text();
              const url = "https://infotourney.com" + $(element).find('h2 a').attr('href');
              const image = "https://infotourney.com" + $(element).find('img').attr('src');
              const startDate = $(element).find('.published time').attr('datetime');
              const startDateText = $(element).find('.published').text().trim();
              const registrationEndDateText = $(element).find('p').last().text().trim();
              const description = $(element).find('p').eq(1).text().trim();
              
              const tags = [];
              $(element).find('.tags a').each((i, tagElement) => {
                  tags.push($(tagElement).text());
              });
  
              tournaments.push({
                  title,
                  url,
                  image,
                  startDate,
                  startDateText,
                  registrationEndDateText,
                  description,
                  tags
              });
          });
  
          return tournaments;
      } catch (error) {
          return error.message;
      }
  }
  
  // Function ke liye checking aur bhej raha Tournament naya ke sab group
  async function checkAndSendNewTournaments(conn) {
      const lastTournaments = loadLastTournaments();
      const currentTournaments = await latestTourMobileLegends();
  
      if (typeof currentTournaments === 'string') {
          console.error('Error fetching tournaments:', currentTournaments);
          return;
      }
  
      // Talash karein Tournament naya jo abhi nahi kabhi bheja gaya
      const newTournaments = currentTournaments.filter(
          current => !lastTournaments.some(last => last.title === current.title)
      );
  
      if (newTournaments.length > 0) {
          // Save karein Tournament Latest
          saveLastTournaments(currentTournaments);
  
          // Bhejein ke sab group
          const chats = await conn.groupFetchAllParticipating();
          const groupIds = Object.values(chats).map(chat => chat.id);
  
          for (const groupId of groupIds) {
              let message = '📢 *Maujood hai Tournament Mobile Legends Latest!* 📢\n\n';
              newTournaments.forEach((tournament, index) => {
                  message += `*${index + 1}. ${tournament.title}*\n`;
                  message += `📅 Shuru karein: ${tournament.startDateText}\n`;
                  message += `⏳ Pendaftaran Ended: ${tournament.registrationEndDateText}\n`;
                  message += `🔗 Link: ${tournament.url}\n`;
                  message += `📝 Tafseel: ${tournament.description}\n`;
                  message += `🏷️ Tags: ${tournament.tags.join(', ')}\n\n`;
              });
  
              const imageUrl = 'https://telegra.ph/file/67eb0104002c519ac4d7a-51daf0d7d73df6cff1.jpg';
              await conn.sendMessage(groupId, { 
                  image: { url: imageUrl }, 
                  caption: message 
              });
          }
      }
  }
  
  // Handler ke liye command manual
  const pluginConfig = {
    name: "mltour",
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
      const tournaments = await latestTourMobileLegends();
      if (typeof tournaments === 'string') {
          return m.reply(tournaments); // Agar Occurred error, bhejein paigham error
      }
  
      // Batasi Amount Tournament jo bheja gaya (min 5, max 10)
      const maxTournaments = 10;
      const minTournaments = 5;
      const slicedTournaments = tournaments.slice(0, Math.max(minTournaments, Math.min(maxTournaments, tournaments.length)));
  
      let message = '📢 *List Tournament Mobile Legends Latest* 📢\n\n';
      slicedTournaments.forEach((tournament, index) => {
          message += `*${index + 1}. ${tournament.title}*\n`;
          message += `📅 Shuru karein: ${tournament.startDateText}\n`;
          message += `⏳ Pendaftaran Ended: ${tournament.registrationEndDateText}\n`;
          message += `🔗 Link: ${tournament.url}\n`;
          message += `📝 Tafseel: ${tournament.description}\n`;
          message += `🏷️ Tags: ${tournament.tags.join(', ')}\n\n`;
      });
  
      // Bhejein tasveer beserta paigham
      const imageUrl = 'https://telegra.ph/file/67eb0104002c519ac4d7a-51daf0d7d73df6cff1.jpg';
      await conn.sendMessage(m.chat, { 
          image: { url: imageUrl }, 
          caption: message 
      }, { quoted: m });
  };
  
  
  // Function ke liye running pengecekan Tournament naya taur par berkala
  async function autoCheckNewTournaments(conn) {
      setInterval(async () => {
          await checkAndSendNewTournaments(conn);
      }, 60 * 60 * 1000); // Check karein har 1 ghanta
  }
  
  
  
  Object.defineProperty(__hmExports, "FEATURE_CREDIT", { enumerable: true, get: () => FEATURE_CREDIT });
  Object.defineProperty(__hmExports, "autoCheckNewTournaments", { enumerable: true, get: () => autoCheckNewTournaments });
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
