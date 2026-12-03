// cr: Abdul MD
// sticker/stickerly — ek file: metadata + code feature (gabungan se engine3/plugins/sticker/stickerly.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "stickerly",
  "command": [
    "stickerly",
    "stikerly",
    "stickerlysearch"
  ],
  "category": "sticker",
  "desc": "search karein aur Download sticker pack se Sticker.ly",
  "usage": ".stickerly <query / url>",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 10,
  "energi": 2,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/sticker").split('\\').join('/')
module.exports = __hm.plugin("sticker/stickerly", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/stickerly.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const axios = __hmDef(require("axios"));
  const config = __hmDef(require("../../lib/ext/config.e3.js"));
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.js"));
  const { getDatabase } = require("../../lib/ext/src/lib/haimiya-database.js");
  
  const pluginConfig = {
      name: "stickerly",
      alias: ["stikerly", "stickerlysearch"],
      category: "sticker",
      description: "Talash karein aur Download sticker pack se Sticker.ly",
      usage: ".stickerly <query / url>",
      example: ".stickerly anime",
      cooldown: 10,
      energi: 2,
  };
  
  async function handler(m, { sock, text }) {
      if (!text) {
          return m.reply(`⚠️ Meherbani kar ke daalein Word key talash ya URL Sticker.ly!\nMisaal: \`${m.prefix}${m.command} anime\``);
      }
  
      await m.react("🕕");
  
      try {
          if (text.includes("sticker.ly/s/")) {
              return await downloadStickerlyPack(sock, m, text);
          }
  
          const searchUrl = `https://my.izuka-api.xyz/api/search/stickerly-search?query=${encodeURIComponent(text.trim())}`;
          const response = await axios.get(searchUrl, { timeout: 30000 });
          const data = response.data;
  
          if (!data || !data.status || !data.result || data.result.length === 0) {
              await m.react("❌");
              return m.reply(`Sorry, sticker pack ke liye "${text}" nahi mila. Koshish karein Word key doosra.`);
          }
  
          const maxResults = Math.min(data.result.length, 10);
          let listTxt = `🎨 *Nateeja Talash STICKER.LY: ${text.toUpperCase()}*\n\n`;
          listTxt += `Mila kuch pack, chunein ghalat ek ya:\n\n`;
  
          const searchResults = [];
  
          for (let i = 0; i < maxResults; i++) {
              const item = data.result[i];
              searchResults.push({
                  name: item.name,
                  url: item.shareUrl,
                  author: item.authorName
              });
              listTxt += `*${i + 1}.* ${item.name} by ${item.authorName}\n`;
          }
  
          listTxt += `\n> 💡 *Bhejein number (misaal: 1)* ke liye downloading pack, ya type karein \`cancel\` ke liye cancel kar raha hai talash.`;
          
          const db = getDatabase();
          const user = db.getUser(m.sender);
  
          user.stickerly_session = {
              results: searchResults,
              time: Date.now()
          };
          db.save();
  
          await m.react("✅");
          await m.reply(listTxt);
      } catch (error) { globalThis.__haimiyaCatch?.(error);
          console.error("[Stickerly Talash Error]", error);
          await m.react("☢");
          m.reply(te(m.prefix, m.command, m.pushName));
      }
  }
  
  async function stickerlyAnswerHandler(m, sock) {
      if (!m.body || m.isCommand) return false;
      
      const db = getDatabase();
      const user = db.getUser(m.sender);
      
      if (!user || !user.stickerly_session) return false;
  
      const session = user.stickerly_session;
      const SESSION_TIMEOUT = 5 * 60 * 1000;
  
      if (Date.now() - session.time > SESSION_TIMEOUT) {
          delete user.stickerly_session;
          db.save();
          await m.reply(`⏰ *SESSION EXPIRED*\n\nSession talash stickerly ho chuka ended kyunke zyada se 5 minute. Meherbani kar ke repeat karein command.`);
          return true;
      }
  
      const text = m.body.trim().toLowerCase();
  
      if (text === "batal" || text === "cancel") {
          delete user.stickerly_session;
          db.save();
          await m.reply(`🚪 Talash stickerly cancelled.`);
          return true;
      }
  
      const choice = parseInt(text);
      if (isNaN(choice) || choice < 1 || choice > session.results.length) {
          return false;
      }
  
      const selectedPack = session.results[choice - 1];
      delete user.stickerly_session;
      db.save();
  
      await downloadStickerlyPack(sock, m, selectedPack.url);
      return true;
  }
  
  async function downloadStickerlyPack(sock, m, packUrl) {
      await m.react("🕕");
      await m.reply(`> Ho raha downloading sticker pack... ⏳`);
  
      try {
          const url = `https://my.izuka-api.xyz/api/search/stickerly-pack?url=${encodeURIComponent(packUrl)}`;
          const response = await axios.get(url, { timeout: 30000 });
          const data = response.data;
  
          if (!data || !data.status || !data.result || !data.result.stickers || data.result.stickers.length === 0) {
              await m.react("❌");
              return m.reply(`❌ Nakaam fetch kar raha hai detail pack.`);
          }
  
          const stickersData = data.result.stickers;
          const packInfo = stickersData[0].stickerPack;
          const prefix = packInfo.trayResourceUrl.split('/').slice(0, -1).join('/') + '/';
  
          const stickerUrls = [];
          for (const sticker of stickersData) {
              stickerUrls.push(prefix + sticker.fileName);
          }
  
          if (stickerUrls.length === 0) {
              await m.react("❌");
              return m.reply(`❌ Nahi maujood hai sticker mein pack ye.`);
          }
  
          const packname = packInfo.name || "Sticker.ly Pack";
          const author = packInfo.authorName || config.sticker.author || "Bot";
          const urlsToProcess = stickerUrls.slice(0, 20);
          
          try {
              await sock.sendStickerPack(m.chat, urlsToProcess, m, {
                  name: packname,
                  packname: packname,
                  publisher: author,
                  author: author,
                  description: `Sticker pack se Sticker.ly`,
                  emojis: ["✨"]
              });
              await m.react("✅");
          } catch (packErr) { globalThis.__haimiyaCatch?.(packErr);
              console.error("[Stickerly Pack Send Error]", packErr.message);
              await m.reply(`❌ Bhejne mein nakami hui pack sekaligus, trying bhej raha ek per ek...`);
              
              let sent = 0;
              for (const sUrl of urlsToProcess) {
                  try {
                      await sock.sendImageAsSticker(m.chat, sUrl, m, {
                          packname: packname,
                          author: author
                      });
                      sent++;
                      await new Promise(r => setTimeout(r, 700));
                  } catch {
                      continue;
                  }
              }
              if (sent > 0) {
                  await m.react("✅");
                  await m.reply(`✅ Kamyab bhej raha ${sent} sticker.`);
              } else {
                  await m.react("❌");
                  await m.reply(`❌ Bhejne mein nakami hui tamam sticker.`);
              }
          }
      } catch (error) { globalThis.__haimiyaCatch?.(error);
          console.error("[Stickerly Pack Fetch Error]", error);
          await m.react("☢");
          m.reply(te(m.prefix, "stickerly", m.pushName));
      }
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  Object.defineProperty(__hmExports, "stickerlyAnswerHandler", { enumerable: true, get: () => stickerlyAnswerHandler });
  return __hmExports
})
