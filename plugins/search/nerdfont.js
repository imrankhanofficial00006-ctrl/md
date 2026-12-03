// cr: Abdul MD
// talash/nerdfont — ek file: metadata + code feature (gabungan se engine3/plugins/talash/nerdfont.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "dafont",
  "command": [
    "dafont",
    "nerdfont"
  ],
  "category": "search",
  "desc": "search karein font di DaFont",
  "usage": ".dafont <query>",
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
module.exports = __hm.plugin("search/nerdfont", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/nerdfont.js'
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
    name: "dafont",
    alias: ["nerdfont", "font"],
    category: "search",
    description: "Talash karein font di DaFont",
    usage: ".dafont <query>",
    example: ".dafont Coolvetica",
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
    const query = m.text?.trim();
    try {
      const res = await nerdfonts();
      const rows = res.map((f, i) => {
        return {
          header: `Font ${f.name}`,
          title: f.info,
          description: `Version: ${f.version}`,
          id: `${m.prefix}nerdfont-ambil ${f.name}`,
        };
      });
      await sock.sendButtons(
        m.chat,
        {
          text: "Meherbani kar ke chunein font jo chahte hain aap download",
          footer: "Click Button neeche ye",
          buttons: [
            {
              title: `Chunein Font Yahan`,
              sections: [
                {
                  title: "Main meherbani kar ke, font ye sakta hai helping aap",
                  highlight_label: "Font Options",
                  rows: rows,
                },
              ],
              icon: "NONE",
            },
          ],
        },
        { quoted: m },
      );
    } catch (err) {
      return m.reply(te(m.prefix, m.command, m.pushName));
    }
  }
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
