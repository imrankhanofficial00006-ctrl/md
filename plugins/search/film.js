// cr: Abdul MD
// talash/film — ek file: metadata + code feature (gabungan se engine3/plugins/talash/film.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "film",
  "command": [
    "film",
    "nonton",
    "lk21"
  ],
  "category": "search",
  "desc": "search karein film aur dekhein online",
  "usage": ".film <judul>",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 10,
  "energi": 1,
  "needs": {
    "apikeys": [
      "neoxr"
    ],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/search").split('\\').join('/')
module.exports = __hm.plugin("search/film", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/film.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const { getAssetBuffer } = require("../../lib/ext/src/lib/haimiya-asset-manager.js");
  const axios = __hmDef(require("axios"));
  const config = __hmDef(require("../../lib/ext/config.e3.js"));
  const fs = __hmDef(require("fs"));
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.js"));
  const NEOXR_APIKEY = config.APIkey?.neoxr || '';
  
  const pluginConfig = {
    name: "film",
    alias: [
    "nonton", "lk21"],
    category: "search",
    description: "Talash karein film aur dekhein online",
    usage: ".film <unwan>",
    example: ".film civil war",
    cooldown: 10,
    energi: 1,
    isEnabled: true,
  };
  
  const filmSessions = new Map();
  
  async function handler(m, { sock }) {
    const args = m.args || [];
    const query = args.join(" ").trim();
  
    if (!query) {
      return m.reply(
        `🎬 *ꜰɪʟᴍ sᴇᴀʀᴄʜ*\n\n` +
          `> Talash karein aur dekhein film online\n\n` +
          `*Format:*\n` +
          `> \`${m.prefix}film <unwan>\`\n\n` +
          `*Contoh:*\n` +
          `> \`${m.prefix}film civil war\``,
      );
    }
  
    m.react("🎬");
  
    try {
      const apiUrl = `https://api.neoxr.eu/api/film?q=${encodeURIComponent(query)}&apikey=${NEOXR_APIKEY}`;
      const { data } = await axios.get(apiUrl, { timeout: 30000 });
  
      if (!data?.status || !data?.data?.length) {
        m.react("❌");
        return m.reply(
          `❌ *ᴛɪᴅᴀᴋ ᴅɪᴛᴇᴍᴜᴋᴀɴ*\n\n> Film "${query}" nahi mila`,
        );
      }
  
      const films = data.data.slice(0, 10);
  
      filmSessions.set(m.sender, {
        films,
        timestamp: Date.now(),
      });
  
      setTimeout(() => {
        filmSessions.delete(m.sender);
      }, 300000);
  
      let text = `🎬 *ʜᴀsɪʟ ᴘᴇɴᴄᴀʀɪᴀɴ*\n\n`;
      text += `> Mila *${films.length}* film ke liye "${query}"\n\n`;
  
      films.forEach((f, i) => {
        text += `*${i + 1}. ${f.title}*\n`;
        text += `> ⭐ ${f.rating} | 📺 ${f.quality} | 📅 ${f.release}\n\n`;
      });
  
      text += `> _Pilih film se list di bawah_`;
  
      const listItems = films.map((f, i) => ({
        header: "",
        title: f.title,
        description: `⭐ ${f.rating} | ${f.quality} | ${f.release}`,
        id: `${m.prefix}filmget ${f.url}`,
      }));
  
      await sock.sendButton(
        m.chat,
        getAssetBuffer("Abdul MD"),
        text,
        m,
        {
          buttons: [
            {
              name: "single_select",
              buttonParamsJson: JSON.stringify({
                title: "🎬 Chunein Film",
                sections: [
                  {
                    title: "Nateeja Talash",
                    rows: listItems,
                  },
                ],
              }),
            },
          ],
          footer: "🎬 Film Talash",
        },
      );
  
      m.react("✅");
    } catch (error) {
      m.react("☢");
      m.reply(te(m.prefix, m.command, m.pushName));
    }
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
