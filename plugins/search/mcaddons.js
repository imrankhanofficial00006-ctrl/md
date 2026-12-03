// cr: Abdul MD
// talash/mcaddons — ek file: metadata + code feature (gabungan se engine7/plugins/talash/mcaddons.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "mcaddons",
  "command": [
    "mcaddons",
    "mcmap"
  ],
  "category": "search",
  "desc": "search karein Minecraft Bedrock addon aur map latest",
  "usage": ".mcaddons [ya .mcmap]",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "cooldown": 10,
  "energi": 1,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/search").split('\\').join('/')
module.exports = __hm.plugin("search/mcaddons", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/mcaddons.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmNs = (m) => (m && m.__esModule ? m : (m !== null && (typeof m === 'object' || typeof m === 'function') ? Object.assign(Object.create(null), m, { default: m }) : { default: m }));
  const __hmExports = {};
  const axios = __hmDef(require("axios"));
  const cheerio = __hmNs(require("cheerio"));
  
  const pluginConfig = {
    name: "mcaddons",
    alias: ["mcmap"],
    category: "search",
    description: "Talash kar raha Minecraft Bedrock addon aur map latest",
    usage: ".mcaddons [ya .mcmap]",
    example: ".mcaddons",
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 10,
    energi: 1,
    isEnabled: true,
  };
  
  async function scrape(url) {
    const { data: html } = await axios.get(url, {
      timeout: 20000,
      headers: { "user-agent": "Mozilla/5.0" },
    });
    const $ = cheerio.load(html);
    const results = [];
  
    $("#contentContainer #addon_rows .content-row-cell").each((_, element) => {
      const title =
        $(element).find(".card-product-title b#product-name").text().trim() ||
        $(element).find(".product-name").text().trim();
      const relativeLink = $(element).find(".product-card").attr("data-href");
      const link = relativeLink
        ? new URL(relativeLink, "https://www.bedrockexplorer.com").href
        : null;
      let image = $(element).find(".product-card-wrapper img").first().attr("src");
      if (image) image = new URL(image, "https://www.bedrockexplorer.com").href;
      const price =
        $(element).find(".price-element b").text().trim() ||
        $(element).find(".price-element").text().trim();
  
      if (title && link) results.push({ title, link, image, price });
    });
  
    return results;
  }
  
  async function handler(m, { sock }) {
    const isMap = String(m.command || "").toLowerCase() === "mcmap";
    const url = isMap
      ? "https://www.bedrockexplorer.com/queries/free-content/everyone/maps/latest"
      : "https://www.bedrockexplorer.com/discover";
    const label = isMap ? "Free Maps" : "Add-ons";
  
    try {
      await m.react("⏳");
      const results = await scrape(url);
  
      if (!results.length) {
        await m.react("❌");
        return m.reply(`⚠️ Nahi mila ${label} terbaru.`);
      }
  
      let message = `📦 *MINECRAFT BEDROCK — ${label.toUpperCase()}*\n\n`;
      for (const [i, item] of results.slice(0, 5).entries()) {
        message += `*${i + 1}. ${item.title}*\n`;
        message += `🔗 ${item.link}\n`;
        if (item.price) message += `💰 ${item.price}\n`;
        message += "\n";
      }
  
      await m.react("✅");
      if (results[0].image) {
        return sock?.sendMessage
          ? sock.sendMessage(m.chat, {
              image: { url: results[0].image },
              caption: message.trim(),
            }, { quoted: m })
          : m.reply(message.trim());
      }
      return m.reply(message.trim());
    } catch (error) {
      console.error("[mcaddons]", error);
      await m.react("❌");
      return m.reply(
        `❌ Nakaam fetch kar raha hai data Minecraft Bedrock.\n` +
        `Website Source shayad ho raha changed ya nahi sakta hai diakses.`,
      );
    }
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
