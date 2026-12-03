// cr: Abdul MD
// talash/apkmod — ek file: metadata + code feature (gabungan se engine3/plugins/talash/apkmod.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "apkmod",
  "command": [
    "apkmod",
    "modapk2",
    "apkpremium"
  ],
  "category": "search",
  "desc": "search karein aur Download APK MOD Premium",
  "usage": ".apkmod <query>",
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
module.exports = __hm.plugin("search/apkmod", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/apkmod.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const { getAssetBuffer } = require("../../lib/ext/src/lib/haimiya-asset-manager.js");
  const axios = __hmDef(require("axios"));
  const config = __hmDef(require("../../lib/ext/config.e3.js"));
  const fs = __hmDef(require("fs"));
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.js"));
  const pluginConfig = {
    name: "apkmod",
    alias: ["modapk2", "apkpremium"],
    category: "search",
    description: "Talash karein aur Download APK MOD Premium",
    usage: ".apkmod <query>",
    example: ".apkmod vpn",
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
    const text = m.text?.trim();
  
    if (!text) {
      return m.reply(
        `📱 *ᴀᴘᴋ ᴍᴏᴅ sᴇᴀʀᴄʜ*\n\n` +
          `> Talash karein APK MOD Premium\n\n` +
          `> Misaal:\n` +
          `\`${m.prefix}apkmod vpn\``,
      );
    }
  
    m.react("🕕");
  
    try {
      const { data } = await axios.get(
        `https://api.neoxr.eu/api/apkmod?q=${encodeURIComponent(text)}&apikey=${NEOXR_APIKEY}`,
        {
          timeout: 30000,
        },
      );
  
      if (!data?.status || !data?.data?.length) {
        m.react("❌");
        return m.reply(`❌ Nahi mila nateeja ke liye: \`${text}\``);
      }
  
      const apps = data.data.slice(0, 15);
  
      const saluranId = config.saluran?.id || "120363424132521336@newsletter";
      const saluranName = config.saluran?.name || config.bot?.name || "Abdul MD";
  
      let caption = `📱 *Nateeja talash se ${text}*\n\n`;
  
      apps.forEach((app, i) => {
        caption += `*${i + 1}.* ${app.name}\n`;
        caption += `   ├ 🏷️ ${app.version}\n`;
        caption += `   └ 🔓 ${app.mod}\n\n`;
      });
  
      const buttons = apps.slice(0, 10).map((app, i) => ({
        title: `${i + 1}. ${app.name.substring(0, 24)}`,
        description: `${app.version} • ${app.mod}`,
        id: `${m.prefix}apkmod-get ${i + 1} ${text}`,
      }));
  
      global.apkmodSession = global.apkmodSession || {};
      global.apkmodSession[m.sender] = {
        results: apps,
        query: text,
        timestamp: Date.now(),
      };
  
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
                title: "📱 Chunein APK MOD",
                sections: [
                  {
                    title: `Nateeja ke liye "${text}"`,
                    rows: buttons,
                  },
                ],
              }),
            },
          ],
          footer: "Pilihlah",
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
