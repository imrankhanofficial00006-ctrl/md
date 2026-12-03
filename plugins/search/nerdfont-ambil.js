// cr: Abdul MD
// talash/nerdfont-lein — ek file: metadata + code feature (gabungan se engine3/plugins/talash/nerdfont-lein.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "nerdfont-ambil",
  "command": [
    "nerdfont-ambil",
    "dafont-ambil",
    "fontambil"
  ],
  "category": "search",
  "desc": "search karein font di DaFont",
  "usage": ".nerdfont-ambil <query>",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 5,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/search").split('\\').join('/')
module.exports = __hm.plugin("search/nerdfont-ambil", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/nerdfont-ambil.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmNs = (m) => (m && m.__esModule ? m : (m !== null && (typeof m === 'object' || typeof m === 'function') ? Object.assign(Object.create(null), m, { default: m }) : { default: m }));
  const __hmExports = {};
  const _sharp = __hmDef(require("sharp"));
  const axios = __hmDef(require("axios"));
  const cheerio = __hmNs(require("cheerio"));
  
  function getSharp() {
    return _sharp;
  }
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.js"));
  async function nerdfonts() {
    try {
      const { data } = await axios.get(
        "https://www.nerdfonts.com/font-downloads",
      );
      const $ = cheerio.load(data);
      const result = [];
      $("div.item").each((_, rynn) => {
        const name = $(rynn).find("span.nerd-font-invisible-text").text().trim();
        const textContent = $(rynn).find("div").first().text();
        const version =
          textContent.match(/Version:\s*([^\n\r]+)/)[1].trim() || null;
        const info = textContent.match(/Info:\s*([^\n\r]+)/)[1].trim() || null;
        const preview_image =
          "https://www.nerdfonts.com" +
            $(rynn)
              .find("a.font-preview")
              .attr("style")
              .match(
                /background-image\s*:\s*url\s*\(\s*['"]?([^'"]+)['"]?\s*\)/i,
              )[1] || null;
        const preview_url =
          $(rynn).find("a.nf-oct-link_external").attr("href") || null;
        const download_url = $(rynn).find("a.nf-fa-download").attr("href");
        if (name && download_url) {
          result.push({
            name,
            version,
            info,
            preview_image,
            preview_url,
            download_url,
          });
        }
      });
      return result;
    } catch (error) {
      throw new Error(error.message);
    }
  }
  const pluginConfig = {
    name: "nerdfont-ambil",
    alias: ["dafont-ambil", "fontambil"],
    category: "search",
    description: "Talash karein font di DaFont",
    usage: ".nerdfont-ambil <query>",
    example: ".nerdfont-ambil Coolvetica",
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 5,
    energi: 0,
    isEnabled: true,
  };
  function formatNumber(num) {
    const n = parseInt(num);
    if (isNaN(n)) return num;
    if (n >= 1000000000) return (n / 1000000000).toFixed(1) + "B";
    if (n >= 1000000) return (n / 1000000).toFixed(1) + "M";
    if (n >= 1000) return (n / 1000).toFixed(1) + "K";
    return n.toString();
  }
  async function handler(m, { sock }) {
    const query = m.text?.trim()?.toLowerCase();
    if (!query)
      return m.reply(`*NERD FONT*\n\n> Feedback naam font jo chahte hain downloaded`);
    try {
      const res = await nerdfonts();
      const data = res.find(
        (d, i) => d?.name.toLowerCase() === query.toLowerCase(),
      );
      sock.sendMessage(m.chat, {
        document: { url: data.download_url },
        fileName: data.name,
        mimetype: "application/zip",
        jpegThumbnail: await (
          await getSharp()
        )(
          await axios
            .get(data.preview_image, { responseType: "arraybuffer" })
            .then((res) => Buffer.from(res.data)),
        )
          .resize(50, 50)
          .toBuffer(),
        caption: `*Done*
 Agar aap chahte hain downloading dobara, type karein ${m.prefix}nerdfont dobara`,
      });
    } catch (err) {
      return m.reply(te(m.prefix, m.command, m.pushName));
    }
  }
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
