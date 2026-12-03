// cr: Abdul MD
// talash/spotplay — ek file: metadata + code feature (gabungan se engine3/plugins/talash/spotplay.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "spotplay",
  "command": ["spotplay"],
  "category": "search",
  "desc": "Play karein Music se Spotify",
  "usage": ".spotplay <query>",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 15,
  "energi": 1,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/search").split('\\').join('/')
module.exports = __hm.plugin("search/spotplay", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/spotplay.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const axios = __hmDef(require("axios"));
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.js"));
  
  const pluginConfig = {
    name: "spotplay",
    alias: ["splay", "sp"],
    category: "search",
    description: "Play karein Music se Spotify",
    usage: ".spotplay <query>",
    example: ".spotplay neffex grateful",
    cooldown: 15,
    energi: 1,
    isEnabled: true,
  };
  
  async function handler(m, { sock }) {
    const query = m.text?.trim();
    if (!query)
      return m.reply(`⚠️ *ᴄᴀʀᴀ ᴘᴀᴋᴀɪ*\n\n> \`${m.prefix}spotplay <query>\``);
  
    await m.react("🕕");
  
    try {
      const searchUrl = `https://my.izuka-api.xyz/api/search/spotify-search?query=${encodeURIComponent(query)}`;
      const searchRes = await axios.get(searchUrl, { timeout: 30000 });
      const searchData = searchRes.data;
  
      if (!searchData?.status || !searchData?.result || searchData.result.length === 0) {
        await m.react("❌");
        return m.reply("❌ Gana Spotify nahi mila.");
      }
  
      const firstTrack = searchData.result[0];
      const dlUrl = `https://my.izuka-api.xyz/api/downloader/spotify?url=${encodeURIComponent(firstTrack.url)}`;
      const dlRes = await axios.get(dlUrl, { timeout: 30000 });
      const dlData = dlRes.data;
  
      if (!dlData?.status || !dlData?.result?.download_url) {
        await m.react("❌");
        return m.reply("❌ Nakaam fetch kar raha hai link download gana Spotify.");
      }
  
      const result = dlData.result;
  
      await sock.sendMedia(m.chat, result.download_url, null, m, {
        type: "audio",
        mimetype: "audio/mpeg",
        ptt: false,
        fileName: `${result.artist || "Spotify"} - ${result.title || "audio"}.mp3`,
      });
  
      await m.react("✅");
    } catch (e) {
      console.error("[Spotplay Error]", e);
      await m.react("☢");
      m.reply(te(m.prefix, m.command, m.pushName));
    }
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
