// cr: Abdul MD
// talash/ptvsearch — ek file: metadata + code feature (gabungan se engine3/plugins/talash/ptvsearch.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "ptvsearch",
  "command": [
    "ptvsearch",
    "ptvs"
  ],
  "category": "search",
  "desc": "search karein video TikTok",
  "usage": ".ptvsearch <query>",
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
module.exports = __hm.plugin("search/ptvsearch", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/ptvsearch.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.js"));
  const { tiktokSearchVideo } = require("../../lib/ext/src/scraper/tiktoksearch.js");
  
  const pluginConfig = {
    name: "ptvsearch",
    alias: ["ptvs"],
    category: "search",
    description: "Talash karein video TikTok",
    usage: ".ptvsearch <query>",
    example: ".ptvsearch jj epep",
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 15,
    energi: 1,
    isEnabled: true,
  };
  
  async function handler(m, { sock }) {
    const query = m.args.join(" ")?.trim();
  
    if (!query) {
      return m.reply(
        `╭┈┈⬡「 🎵 *ᴛɪᴋᴛᴏᴋ sᴇᴀʀᴄʜ* 」
  ┃
  ┃ ㊗ ᴜsᴀɢᴇ: \`${m.prefix}ptvsearch <query>\`
  ┃
  ╰┈┈⬡
  
  > \`Misaal: ${m.prefix}ptvsearch anime\``,
      );
    }
  
    m.react("🔍");
  
    try {
      const videos = await tiktokSearchVideo(query);
  
      if (!videos || videos.length === 0) {
        m.react("❌");
        return m.reply(`❌ Nahi mila video ke liye: ${query}`);
      }
  
      const randomVideo = videos[Math.floor(Math.random() * videos.length)];
  
      await sock.sendMessage(m.chat, {
        video: { url: randomVideo.link },
        mimetype: "video/mp4",
        ptv: true,
      });
  
      m.react("✅");
    } catch (error) {
      m.react("☢");
      m.reply(te(m.prefix, m.command, m.pushName));
    }
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  Object.defineProperty(__hmExports, "tiktokSearchVideo", { enumerable: true, get: () => tiktokSearchVideo });
  return __hmExports
})
