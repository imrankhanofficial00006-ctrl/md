// cr: Abdul MD
// talash/android1 — ek file: metadata + code feature (gabungan se engine3/plugins/talash/android1.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "android1",
  "command": [
    "android1",
    "an1"
  ],
  "category": "search",
  "desc": "search karein aur Download APK MOD se Android1",
  "usage": ".android1 <query>",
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
module.exports = __hm.plugin("search/android1", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/android1.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const { getAssetBuffer } = require("../../lib/ext/src/lib/haimiya-asset-manager.js");
  const axios = __hmDef(require("axios"));
  const config = __hmDef(require("../../lib/ext/config.e3.js"));
  const fs = __hmDef(require("fs"));
  const { getDatabase } = require("../../lib/ext/src/lib/haimiya-database.js");
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.js"));
  const pluginConfig = {
    name: "android1",
    alias: ["an1"],
    category: "search",
    description: "Talash karein aur Download APK MOD se Android1",
    usage: ".android1 <query>",
    example: ".android1 Subway Surfer",
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 10,
    energi: 1,
    isEnabled: true,
  };
  
  const NEOXR_APIKEY = config.APIkey?.neoxr || '';
  
  async function handler(m, { sock }) {
    const db = getDatabase();
    const args = m.args || [];
    const text = m.text?.trim();
  
    if (!text) {
      return m.reply(
        `📱 *ᴀɴᴅʀᴏɪᴅ1 sᴇᴀʀᴄʜ*\n\n` +
          `╭┈┈⬡「 📋 *ᴄᴀʀᴀ ᴘᴀᴋᴀɪ* 」\n` +
          `┃ 🔍 \`${m.prefix}android1 <query>\` - Talash karein APK\n` +
          `╰┈┈⬡\n\n` +
          `> Misaal:\n` +
          `\`${m.prefix}android1 Subway Surfer\``,
      );
    }
  
    m.react("🔍");
  
    try {
      const { data } = await axios.get(
        `https://api.neoxr.eu/api/an1?q=${encodeURIComponent(text)}&apikey=${NEOXR_APIKEY}`,
        {
          timeout: 30000,
        },
      );
  
      if (!data?.status || !data?.data?.length) {
        m.react("❌");
        return m.reply(`❌ Nahi mila nateeja ke liye: \`${text}\``);
      }
  
      const apps = data.data.slice(0, 10);
  
      if (!db.db.data.sessions) db.db.data.sessions = {};
      const sessionKey = `an1_${m.sender}`;
      db.db.data.sessions[sessionKey] = {
        results: apps,
        query: text,
        timestamp: Date.now(),
      };
      db.save();
  
      const saluranId = config.saluran?.id || "120363424132521336@newsletter";
      const saluranName = config.saluran?.name || config.bot?.name || "Abdul MD";
  
      let caption = `📱 Nateeja se talash apk mod *${text}*\n`;
      caption += `*${apps.length}* App mila\n\n`;
  
      apps.forEach((app, i) => {
        caption += `*${i + 1}.* ${app.name}\n`;
        caption += `   ├ 👤 ${app.developer}\n`;
        caption += `   └ ⭐ ${app.rating}/5\n\n`;
      });
  
      caption += `> Chunein number ke liye download seedha`;
  
      const buttons = apps.slice(0, 10).map((app, i) => ({
        title: `${i + 1}. ${app.name.substring(0, 20)}`,
        description: `${app.developer} • ⭐${app.rating}`,
        id: `${m.prefix}android1-get ${app.url}`,
      }));
  
      m.react("✅");
      await sock.sendButton(
        m.chat,
        getAssetBuffer("Abdul MD"),
        caption,
        m,
        {
          buttons: [
            {
              name: "single_select",
              buttonParamsJson: JSON.stringify({
                title: "Chunein APK",
                sections: [
                  {
                    title: "APK nya",
                    rows: buttons,
                  },
                ],
              }),
            },
          ],
          footer: "📱 Android1 Talash",
        },
      );
    } catch (err) {
      m.react("☢");
      return m.reply(te(m.prefix, m.command, m.pushName));
    }
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
