// cr: Abdul MD
// stalker/discordstalk — ek file: metadata + code feature (gabungan se engine3/plugins/stalker/discordstalk.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "discordstalk",
  "command": [
    "discordstalk",
    "dcstalk",
    "dsstalk",
    "stalkdiscord",
    "stalkdc"
  ],
  "category": "stalker",
  "desc": "Stalk Account Discord ki bunyad par User ID",
  "usage": ".discordstalk <userid>",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 10,
  "energi": 1,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/stalker").split('\\').join('/')
module.exports = __hm.plugin("stalker/discordstalk", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/discordstalk.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmNs = (m) => (m && m.__esModule ? m : (m !== null && (typeof m === 'object' || typeof m === 'function') ? Object.assign(Object.create(null), m, { default: m }) : { default: m }));
  const __hmExports = {};
  const axios = __hmDef(require("axios"));
  const config = __hmDef(require("../../lib/ext/config.e3.js"));
  const timeHelper = __hmNs(require("../../lib/ext/src/lib/haimiya-time.js"));
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.js"));
  const NEOXR_APIKEY = config.APIkey?.neoxr || '';
  
  const pluginConfig = {
    name: "discordstalk",
    alias: ["dcstalk", "dsstalk", "stalkdc", "stalkdiscord"],
    category: "stalker",
    description: "Stalk Account Discord ki bunyad par User ID",
    usage: ".discordstalk <userid>",
    example: ".discordstalk 297574907510784000",
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 10,
    energi: 1,
    isEnabled: true,
  };
  
  async function handler(m, { sock }) {
    const userId = m.args[0]?.trim();
  
    if (!userId) {
      return m.reply(
        `🎮 *ᴅɪsᴄᴏʀᴅ sᴛᴀʟᴋ*\n\n` +
          `> Daalein Discord User ID\n\n` +
          `\`Misaal: ${m.prefix}discordstalk 297574907510784000\``,
      );
    }
  
    if (!/^\d+$/.test(userId)) {
      return m.reply(`❌ User ID zaroori hai berupa number. Misaal: 297574907510784000`);
    }
  
    m.react("🔍");
  
    try {
      const res = await axios.get(
        `https://api.neoxr.eu/api/dcstalk?id=${userId}&apikey=${NEOXR_APIKEY}`,
        {
          timeout: 30000,
        },
      );
  
      if (!res.data?.status || !res.data?.data) {
        m.react("❌");
        return m.reply(`❌ User ID *${userId}* nahi mila`);
      }
  
      const d = res.data.data;
  
      const createdDate = d.created_at
        ? timeHelper.fromTimestamp(d.created_at, "D MMMM YYYY")
        : "-";
  
      const caption =
        `🎮 *ᴅɪsᴄᴏʀᴅ sᴛᴀʟᴋ*\n\n` +
        `👤 *Username:* ${d.username || "-"}\n` +
        `📛 *Display Name:* ${d.global_name || "-"}\n` +
        `🔢 *Discriminator:* #${d.discriminator || "0"}\n` +
        `🆔 *User ID:* ${d.id}\n\n` +
        `📅 *Banaya gaya:* ${createdDate}\n\n` +
        `> _Discord User Lookup_`;
  
      m.react("✅");
  
      if (d.avatar_url) {
        await sock.sendMessage(
          m.chat,
          {
            image: { url: d.avatar_url },
            caption,
          },
          { quoted: m },
        );
      } else {
        await m.reply(caption);
      }
    } catch (error) { globalThis.__haimiyaCatch?.(error);
      m.react('☢');
      m.reply(te(m.prefix, m.command, m.pushName));
    }
  }
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
