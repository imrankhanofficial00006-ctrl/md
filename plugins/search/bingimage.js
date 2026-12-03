// cr: Abdul MD
// talash/bingimage — ek file: metadata + code feature (gabungan se engine3/plugins/talash/bingimage.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "bingimage",
  "command": ["bingimage", "imagesearch", "carigambar"],
  "category": "search",
  "desc": "search karein artwork di Pixiv",
  "usage": ".carigambar <query>",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 5,
  "energi": 2,
  "needs": {
    "apikeys": [
      "neoxr"
    ],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/search").split('\\').join('/')
module.exports = __hm.plugin("search/bingimage", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/bingimage.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const axios = __hmDef(require("axios"));
  const config = __hmDef(require("../../lib/ext/config.e3.js"));
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.js"));
  const haimiyaApi = __hmDef(require("../../lib/ext/src/lib/haimiya-apimanager.js"));
  const pluginConfig = {
    name: "bingimage",
    alias: ["imagesearch", "carigambar", "bingimg"],
    category: "search",
    description: "Talash karein artwork di Pixiv",
    usage: ".carigambar <query>",
    example: ".carigambar rem",
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 5,
    energi: 2,
    isEnabled: true,
  };
  
  async function handler(m, { sock }) {
    try {
      const query = m.text;
  
      if (!query) {
        return m.reply(
          `❌ *Daalein Word key talash!*\n\n> Misaal: ${m.prefix}carigambar rem`,
        );
      }
  
      await m.react("🔍");
  
      const apikey = config.APIkey?.neoxr || '';
      const data = await haimiyaApi.apiFaa.get(
        "/faa/google-image",
        {
          query,
          apikey,
        },
        { timeout: 30000 },
      );
  
      if (!data.status) {
        await m.react("❌");
        return m.reply(`❌ *Nahi mila nateeja ke liye:* ${query}`);
      }
      const results = data.result;
      const album = await Promise.all(
        results.map(async (url) => {
          const res = await axios.get(url, { responseType: "arraybuffer" });
          return {
            image: Buffer.from(res.data),
          };
        }),
      );
      await sock.sendMessage(
        m.chat,
        {
          albumMessage: album,
        },
        { quoted: m },
      );
    } catch (error) {
      console.log(error);
      await m.react("☢");
      m.reply(te(m.prefix, m.command, m.pushName));
    }
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
