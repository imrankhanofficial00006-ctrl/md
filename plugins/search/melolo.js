// cr: Abdul MD
// talash/melolo — ek file: metadata + code feature (gabungan se engine3/plugins/talash/melolo.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "melolo",
  "command": [
    "melolo",
    "melolodrama",
    "dramamelolo"
  ],
  "category": "search",
  "desc": "search karein List drama chota ki bunyad par Category se Melolo",
  "usage": ".melolo <category>",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 8,
  "energi": 1,
  "needs": {
    "apikeys": [
      "covenant"
    ],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/search").split('\\').join('/')
module.exports = __hm.plugin("search/melolo", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/melolo.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const config = __hmDef(require("../../lib/ext/config.e3.js"));
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.js"));
  const haimiyaApi = __hmDef(require("../../lib/ext/src/lib/haimiya-apimanager.js"));
  
  const pluginConfig = {
    name: "melolo",
    alias: ["melolodrama", "dramamelolo"],
    category: "search",
    description: "Talash karein list drama chota ki bunyad par category se Melolo",
    usage: ".melolo <category>",
    example: ".melolo fantasy",
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 8,
    energi: 1,
    isEnabled: true,
  };
  
  function trimText(text, max = 90) {
    const value = String(text || "")
      .replace(/\s+/g, " ")
      .trim();
    if (!value) return "-";
    if (value.length <= max) return value;
    return value.slice(0, max) + "...";
  }
  
  function normalizeResults(data) {
    const groups = [];
  
    for (const [section, items] of Object.entries(data || {})) {
      if (!Array.isArray(items)) continue;
      for (const item of items) {
        groups.push({
          section,
          title: item?.title || "-",
          url: item?.url || "-",
          image: item?.image || "",
          rating: item?.rating || "-",
          episodes: item?.episodes || "-",
        });
      }
    }
  
    return groups;
  }
  
  async function fetchMelolo(category) {
    const data = await haimiyaApi.covenant.meloloCategory(category, {
      timeout: 30000,
    });
  
    if (!data?.status || !data?.data) {
      throw new Error(data?.message || "Result Melolo nahi mila");
    }
  
    return data;
  }
  
  async function handler(m, { sock }) {
    const category = m.text?.trim();
  
    if (!category) {
      return m.reply(
        `🎭 *MELOLO DRAMA*\n\n> Misaal:\n\`${m.prefix}melolo fantasy\``,
      );
    }
  
    if (!config.APIkey?.covenant) {
      return m.reply("❌ API key covenant nahi dikonfigurasi!");
    }
  
    m.react("🔍");
  
    try {
      const result = await fetchMelolo(category);
      const items = normalizeResults(result.data).slice(0, 10);
  
      if (items.length === 0) {
        m.react("❌");
        return m.reply(
          `❌ Nahi mila nateeja Melolo ke liye category: ${category}`,
        );
      }
  
      let caption = "🎭 *MELOLO DRAMA*\n\n";
      caption += `🌿 *Category:* ${category}\n`;
      caption += `📦 *Total:* ${items.length}\n`;
      caption += `💳 *Cost:* ${result?.usage?.cost ?? "-"}\n`;
      caption += `🔋 *Remaining Credit:* ${result?.usage?.remaining ?? "-"}\n\n`;
  
      items.forEach((item, index) => {
        caption += `*${index + 1}.* ${trimText(item.title, 70)}\n`;
        caption += `   ├ 📂 ${trimText(item.section, 32)}\n`;
        caption += `   ├ ⭐ ${item.rating || "-"}\n`;
        caption += `   ├ 📝 ${trimText(item.episodes, 110)}\n`;
        caption += `   └ ${item.url}\n\n`;
      });
  
      const cover = items.find((item) => item.image)?.image;
      if (cover) {
        await sock.sendMedia(m.chat, cover, caption.trim(), m, {
          type: "image",
        });
      } else {
        await m.reply(caption.trim());
      }
  
      m.react("✅");
    } catch (error) {
      m.react("☢");
      const message = error?.response?.data?.message || error?.message;
      if (message) {
        return m.reply(`❌ ${message}`);
      }
      m.reply(te(m.prefix, m.command, m.pushName));
    }
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
