// cr: Abdul MD
// talash/comparation — ek file: metadata + code feature (gabungan se engine3/plugins/talash/comparation.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "advance-comparation",
  "command": [
    "advance-comparation",
    "bandingkan-device",
    "compare"
  ],
  "category": "search",
  "desc": "Bandingkan dua Device (smartphone, tablet, laptop, wagera)",
  "usage": ".bandingkan-device [type] <query>",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 5,
  "energi": 2,
  "needs": {
    "apikeys": [
      "neoxr"
    ],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/search").split('\\').join('/')
module.exports = __hm.plugin("search/comparation", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/comparation.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const axios = __hmDef(require("axios"));
  const config = __hmDef(require("../../lib/ext/config.e3.js"));
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.js"));
  const { getDatabase } = require("../../lib/ext/src/lib/haimiya-database.js");
  
  const NEOXR_APIKEY = config.APIkey?.neoxr || '';
  
  const pluginConfig = {
      name: "advance-comparation",
      alias: ["bandingkan-device", "compare"],
      category: "search",
      description: "Bandingkan dua Device (smartphone, tablet, laptop, wagera)",
      usage: ".bandingkan-device [type] <query>",
      example: ".bandingkan-device phone samsung s24",
      isOwner: false,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 5,
      energi: 2,
      isEnabled: true,
  };
  
  const VALID_TYPES = ["phone", "tablet", "laptop", "cpu", "gpu", "soc"];
  
  async function handler(m, { sock, args, text }) {
      if (!args || args.length === 0) {
          return m.reply(`📊 *ADVANCE COMPARATION*\n\n` +
              `Istemal karein command neeche diye gaye ke liye membandingkan Device:\n` +
              `> *.bandingkan-device <tipe> <query>*\n\n` +
              `*Type jo Available:*\n` +
              VALID_TYPES.map(t => `> - ${t}`).join("\n") + `\n\n` +
              `*Misaal:* .bandingkan-device phone samsung s24`);
      }
  
      let type = "phone";
      let query = text;
  
      if (VALID_TYPES.includes(args[0].toLowerCase())) {
          type = args[0].toLowerCase();
          query = args.slice(1).join(" ");
      }
  
      if (!query.trim()) {
          return m.reply(`Type karein naam Device jo chahte hain searched!\nMisaal: .bandingkan-device phone samsung s24`);
      }
  
      await m.react("🕕");
      try {
          const searchUrl = `https://api.neoxr.eu/api/compare-search?q=${encodeURIComponent(query)}&type=${type}&apikey=${NEOXR_APIKEY}`;
          const response = await axios.get(searchUrl, { timeout: 30000 });
          const resData = response.data;
  
          if (!resData || !resData.status || !resData.data || resData.data.length === 0) {
              await m.react("❌");
              return m.reply(`Device "${query}" nahi mila.`);
          }
  
          const maxResults = Math.min(resData.data.length, 10);
          let listTxt = `📊 *Talash DEVICE 1: ${query.toUpperCase()}*\n\n`;
          listTxt += `Meherbani kar ke Chunein jo zyada spesifik:\n\n`;
  
          const searchResults = [];
  
          for (let i = 0; i < maxResults; i++) {
              const item = resData.data[i];
              searchResults.push(item);
              listTxt += `*${i + 1}.* ${item.label}\n`;
          }
  
          listTxt += `\n> 💡 *Bhejein number (misaal: 1)* ke liye select kar raha hai Device pehla, ya type karein \`cancel\` ke liye cancel kar raha hai.`;
  
          const db = getDatabase();
          const user = db.getUser(m.sender);
  
          user.compare_session = {
              step: 1,
              type: type,
              results: searchResults,
              device1: null,
              time: Date.now()
          };
          db.save();
  
          await m.react("✅");
          await m.reply(listTxt);
  
      } catch (error) {
          console.error("[Compare Talash Error]", error);
          await m.react("☢");
          m.reply(te(m.prefix, m.command, m.pushName));
      }
  }
  
  async function comparationAnswerHandler(m, sock) {
      if (!m.body || m.isCommand) return false;
  
      const db = getDatabase();
      const user = db.getUser(m.sender);
  
      if (!user || !user.compare_session) return false;
  
      const session = user.compare_session;
      const SESSION_TIMEOUT = 5 * 60 * 1000;
  
      if (Date.now() - session.time > SESSION_TIMEOUT) {
          delete user.compare_session;
          db.save();
          await m.reply(`⏰ *SESSION EXPIRED*\n\nSession comparison Device ho chuka ended.`);
          return true;
      }
  
      const text = m.body.trim();
      const textLower = text.toLowerCase();
  
      if (textLower === "batal" || textLower === "cancel") {
          delete user.compare_session;
          db.save();
          await m.reply(`🚪 Session comparison cancelled.`);
          return true;
      }
  
      if (session.step === 1) {
          const choice = parseInt(text);
          if (isNaN(choice) || choice < 1 || choice > session.results.length) {
              return false;
          }
  
          const selected = session.results[choice - 1];
  
          session.device1 = selected;
          session.step = 2;
          session.results = [];
          session.time = Date.now();
          db.save();
  
          await m.react("✅");
          await m.reply(`Oke, aap select kar raha hai *${selected.label}* ke sath type *${session.type}* ke liye device pehla.\n\nChahte hain mein bandingkan sama kya?\n\n> 💡 _Kirim text naam Device doosra ke liye searched (misaal: iphone 17 pro max)_`);
          return true;
      }
  
      if (session.step === 2) {
          const query = text;
  
          await m.react("🕕");
          try {
              const searchUrl = `https://api.neoxr.eu/api/compare-search?q=${encodeURIComponent(query)}&type=${session.type}&apikey=${NEOXR_APIKEY}`;
              const response = await axios.get(searchUrl, { timeout: 30000 });
              const resData = response.data;
  
              if (!resData || !resData.status || !resData.data || resData.data.length === 0) {
                  await m.react("❌");
                  await m.reply(`Device "${query}" nahi mila. Meherbani kar ke type karein naam Device doosra jo chahte hain searched, ya type karein \`cancel\`.`);
                  return true;
              }
  
              const maxResults = Math.min(resData.data.length, 10);
              let listTxt = `📊 *Talash DEVICE 2: ${query.toUpperCase()}*\n\n`;
              listTxt += `Meherbani kar ke Chunein jo zyada spesifik:\n\n`;
  
              const searchResults = [];
  
              for (let i = 0; i < maxResults; i++) {
                  const item = resData.data[i];
                  searchResults.push(item);
                  listTxt += `*${i + 1}.* ${item.label}\n`;
              }
  
              listTxt += `\n> 💡 *Bhejein number (misaal: 1)* ke liye select kar raha hai Device doosra, ya type karein \`cancel\` ke liye cancel kar raha hai.`;
  
              session.results = searchResults;
              session.step = 3;
              session.time = Date.now();
              db.save();
  
              await m.react("✅");
              await m.reply(listTxt);
              return true;
  
          } catch (error) {
              console.error("[Compare Talash 2 Error]", error);
              await m.react("☢");
              await m.reply("Koi error aa gaya hai waqt talash kar raha Device doosra. Dobara koshish karein baad mein ya type karein `cancel`.");
              return true;
          }
      }
  
      if (session.step === 3) {
          const choice = parseInt(text);
          if (isNaN(choice) || choice < 1 || choice > session.results.length) {
              return false;
          }
  
          const selected = session.results[choice - 1];
          const device1 = session.device1;
          const device2 = selected;
  
          delete user.compare_session;
          db.save();
  
          await m.react("🔄");
          await m.reply(`Processing comparison darmiyan:\n*1. ${device1.label}*\n*2. ${device2.label}*\n\nThora intezar karein, data comparison ho raha taken...`);
  
          try {
              const compareUrl = `https://api.neoxr.eu/api/compare?item1=${encodeURIComponent(device1.name)}&item2=${encodeURIComponent(device2.name)}&type=${session.type}&apikey=${NEOXR_APIKEY}`;
              const response = await axios.get(compareUrl, { timeout: 60000 });
              const resData = response.data;
  
              if (!resData || !resData.status || !resData.data) {
                  await m.react("❌");
                  await m.reply(`Nakaam hasil kar raha hai data comparison.`);
                  return true;
              }
  
              const data = resData.data;
              let resultTxt = `📊 *ADVANCE COMPARISON*\n`;
              resultTxt += `*${data.title || `${device1.name} vs ${device2.name}`}*\n\n`;
  
              if (data.overallScore && data.overallScore.length >= 2) {
                  resultTxt += `🏆 *OVERALL SCORE*\n`;
                  resultTxt += `> ${data.overallScore[0].item}: *${data.overallScore[0].value}*\n`;
                  resultTxt += `> ${data.overallScore[1].item}: *${data.overallScore[1].value}*\n\n`;
              }
  
              if (data.reviewScores && data.reviewScores.length > 0) {
                  resultTxt += `⭐ *REVIEW SCORES*\n`;
                  data.reviewScores.forEach(cat => {
                      if (cat.data && cat.data.length >= 2) {
                          resultTxt += `*${cat.category}*\n`;
                          resultTxt += `- ${cat.data[0].item}: ${cat.data[0].value}\n`;
                          resultTxt += `- ${cat.data[1].item}: ${cat.data[1].value}\n`;
                      }
                  });
                  resultTxt += `\n`;
              }
  
              if (data.reasonsToConsider && data.reasonsToConsider.length > 0) {
                  resultTxt += `💡 *REASONS TO CONSIDER*\n`;
                  data.reasonsToConsider.forEach(reason => {
                      resultTxt += `*${reason.item}*\n`;
                      if (reason.pros && reason.pros.length > 0) {
                          reason.pros.forEach(p => {
                              resultTxt += `✅ ${p}\n`;
                          });
                      } else {
                          resultTxt += `- Koi data nahi mila.\n`;
                      }
                  });
                  resultTxt += `\n`;
              }
  
              if (data.specifications && data.specifications.length > 0) {
                  resultTxt += `⚙️ *SPECIFICATIONS*\n`;
                  data.specifications.forEach(spec => {
                      resultTxt += `\n*--- ${spec.category.toUpperCase()} ---*\n`;
                      if (spec.items && spec.items.length > 0) {
                          spec.items.forEach(item => {
                              if (item.data && item.data.length >= 2) {
                                  resultTxt += `\n*${item.name}*\n`;
                                  resultTxt += `> ${item.data[0].item}: ${item.data[0].value}\n`;
                                  resultTxt += `> ${item.data[1].item}: ${item.data[1].value}\n`;
                              }
                          });
                      }
                  });
              }
  
              await m.react("✅");
              await m.reply(resultTxt)
              return true;
  
          } catch (error) {
              console.error("[Compare Fetch Error]", error);
              await m.react("❌");
              await m.reply("Koi error aa gaya hai waqt processing data comparison.");
              return true;
          }
      }
  
      return false;
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  Object.defineProperty(__hmExports, "comparationAnswerHandler", { enumerable: true, get: () => comparationAnswerHandler });
  return __hmExports
})
