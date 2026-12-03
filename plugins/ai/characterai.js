// cr: Abdul MD
// ai/characterai — ek file: metadata + code feature (gabungan se engine3/plugins/ai/characterai.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "character-ai",
  "command": [
    "character-ai",
    "cai",
    "charai"
  ],
  "category": "ai",
  "desc": "search karein Character AI aur jadikan ke taur par Auto AI chat mein ye",
  "usage": ".character-ai search <nama> | .character-ai off | .character-ai reset",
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
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/ai").split('\\').join('/')
module.exports = __hm.plugin("ai/characterai", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/characterai.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const axios = __hmDef(require("axios"));
  const config = __hmDef(require("../../lib/ext/config.e3.js"));
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.js"));
  const { getDatabase } = require("../../lib/ext/src/lib/haimiya-database.js");
  
  const NEOXR_APIKEY = config.APIkey?.neoxr || '';
  
  const pluginConfig = {
      name: "character-ai",
      alias: ["cai", "charai"],
      category: "ai",
      description: "Talash karein Character AI aur jadikan ke taur par Auto AI chat mein ye",
      usage: ".character-ai talash <naam> | .character-ai off | .character-ai reset",
      example: ".character-ai search yuji",
      isOwner: false,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 5,
      energi: 1,
      isEnabled: true,
  };
  
  async function handler(m, { sock, args, text }) {
      if (!args || args.length === 0) {
          return m.reply(`🤖 *CHARACTER AI*\n\n` +
              `Istemal karein command neeche diye gaye:\n` +
              `> *.character-ai talash <naam>* (Talash karein Character)\n` +
              `> *.character-ai off* (Band karein Auto AI)\n` +
              `> *.character-ai reset* (Delete karein Memory obrolan)\n\n` +
              `*Misaal:* .character-ai talash gojo`);
      }
  
      const cmd = args[0].toLowerCase();
  
      if (cmd === "search") {
          const query = args.slice(1).join(" ");
          if (!query) return m.reply(`Type karein naam Character jo chahte hain searched!\nMisaal: .character-ai talash yuji`);
  
          await m.react("🕕");
          try {
              const searchUrl = `https://api.neoxr.eu/api/cai-search?q=${encodeURIComponent(query)}&apikey=${NEOXR_APIKEY}`;
              const response = await axios.get(searchUrl, { timeout: 30000 });
              const resData = response.data;
  
              if (!resData || !resData.status || !resData.data || resData.data.length === 0) {
                  await m.react("❌");
                  return m.reply(`Character "${query}" nahi mila.`);
              }
  
              const maxResults = Math.min(resData.data.length, 10);
              let listTxt = `🤖 *Nateeja Talash CHARACTER: ${query.toUpperCase()}*\n\n`;
              listTxt += `Chunein ghalat ek Character neeche ye:\n\n`;
  
              const searchResults = [];
  
              for (let i = 0; i < maxResults; i++) {
                  const item = resData.data[i].document;
                  searchResults.push({
                      character_id: item.character_id,
                      name: item.name,
                      title: item.title,
                      creator: item.creator_username,
                      is_nsfw: item.is_nsfw
                  });
                  const nsfwTag = item.is_nsfw ? " 🔞" : "";
                  listTxt += `*${i + 1}.* ${item.name}${nsfwTag}\n`;
                  listTxt += `> ${item.title}\n`;
                  listTxt += `> 👤 by ${item.creator_username}\n\n`;
              }
  
              listTxt += `> 💡 *Bhejein number (misaal: 1)* ke liye select kar raha hai aur enabling AI, ya type karein \`cancel\` ke liye cancel kar raha hai.`;
  
              const db = getDatabase();
              const user = db.getUser(m.sender);
              
              user.cai_search_session = {
                  results: searchResults,
                  time: Date.now()
              };
              db.save();
  
              await m.react("✅");
              await m.reply(listTxt);
  
          } catch (error) { globalThis.__haimiyaCatch?.(error);
              console.error("[CAI Talash Error]", error);
              await m.react("☢");
              m.reply(te(m.prefix, m.command, m.pushName));
          }
      } else if (cmd === "off") {
          const db = getDatabase();
          if (!db.db.data.characterai) db.db.data.characterai = {};
          
          if (db.db.data.characterai[m.chat]?.enabled) {
              delete db.db.data.characterai[m.chat];
              db.save();
              m.reply(`✅ *Auto Character AI disabled chat mein ye.*`);
          } else {
              m.reply(`❌ Nahi maujood hai Auto Character AI jo on chat mein ye.`);
          }
      } else if (cmd === "reset") {
          const db = getDatabase();
          if (!db.db.data.characterai) db.db.data.characterai = {};
          
          const chatAi = db.db.data.characterai[m.chat];
          if (chatAi?.enabled) {
              chatAi.conversation_id = null;
              db.save();
              m.reply(`✅ *Memory obrolan kamyab direset.*\n\nCharacter "${chatAi.name}" abhi nahi yaad kar raha hai percakapan pehle wala.`);
          } else {
              m.reply(`❌ Nahi maujood hai Auto Character AI jo on chat mein ye.`);
          }
      } else {
          m.reply(`Command ghalat hai. Istemal karein talash, off, ya reset.`);
      }
  }
  
  async function caiAnswerHandler(m, sock) {
      if (!m.body || m.isCommand) return false;
  
      const db = getDatabase();
      const user = db.getUser(m.sender);
  
      if (!user || !user.cai_search_session) return false;
  
      const session = user.cai_search_session;
      const SESSION_TIMEOUT = 5 * 60 * 1000;
      
      if (Date.now() - session.time > SESSION_TIMEOUT) {
          delete user.cai_search_session;
          db.save();
          await m.reply(`⏰ *SESSION EXPIRED*\n\nSession talash Character AI ho chuka ended.`);
          return true;
      }
  
      const text = m.body.trim().toLowerCase();
  
      if (text === "batal" || text === "cancel") {
          delete user.cai_search_session;
          db.save();
          await m.reply(`🚪 Talash Character cancelled.`);
          return true;
      }
  
      const choice = parseInt(text);
      if (isNaN(choice) || choice < 1 || choice > session.results.length) {
          return false;
      }
  
      const selected = session.results[choice - 1];
      delete user.cai_search_session;
      
      if (!db.db.data.characterai) db.db.data.characterai = {};
      
      db.db.data.characterai[m.chat] = {
          enabled: true,
          character_id: selected.character_id,
          name: selected.name,
          is_nsfw: selected.is_nsfw,
          conversation_id: null,
          activatedAt: Date.now(),
          activatedBy: m.sender
      };
      db.save();
  
      await m.react("✅");
      const nsfwWarning = selected.is_nsfw ? "\n⚠️ *WARNING: Character ye berlabel NSFW.*" : "";
      await m.reply(`🤖 *CHARACTER AI ENABLED*\n\nCharacter *${selected.name}* ho chuka Selected! Shuru karein abhi, AI hoga merespons sab paigham normal chat mein ye.\n\n> Type karein \`.character-ai off\` ke liye OFF kar raha hai.${nsfwWarning}`);
  
      return true;
  }
  
  async function caiChatHandler(m, sock) {
      if (!m.body || m.isCommand) return false;
  
      const db = getDatabase();
      if (!db.db.data.characterai) return false;
  
      const chatAi = db.db.data.characterai[m.chat];
      if (!chatAi || !chatAi.enabled) return false;
  
      if (m.fromMe) return false;
  
      if (chatAi.isProcessing) return false;
  
      chatAi.isProcessing = true;
      
      try {
          let apiUrl = `https://api.neoxr.eu/api/cai?character_id=${chatAi.character_id}&message=${encodeURIComponent(m.body)}&apikey=${NEOXR_APIKEY}`;
          
          if (chatAi.conversation_id) {
              apiUrl += `&conversation_id=${encodeURIComponent(chatAi.conversation_id)}`;
          }
  
          const response = await axios.get(apiUrl, { timeout: 45000 });
          const resData = response.data;
  
          if (resData && resData.status && resData.data) {
              if (resData.data.conversation_id) {
                  chatAi.conversation_id = resData.data.conversation_id;
                  db.save();
              }
  
              let replyText = resData.data.content || "";
              if (resData.data.is_nsfw) {
                  replyText = `🔞 [NSFW]\n` + replyText;
              }
  
              await m.reply(replyText);
          }
      } catch (error) { globalThis.__haimiyaCatch?.(error);
          console.error("[CAI Chat Error]", error.message);
      } finally {
          chatAi.isProcessing = false;
      }
  
      return true;
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  Object.defineProperty(__hmExports, "caiAnswerHandler", { enumerable: true, get: () => caiAnswerHandler });
  Object.defineProperty(__hmExports, "caiChatHandler", { enumerable: true, get: () => caiChatHandler });
  return __hmExports
})
