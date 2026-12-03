// cr: Abdul MD
// talash/playsoundcloud — ek file: metadata + code feature (gabungan se engine3/plugins/talash/playsoundcloud.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "playsoundcloud",
  "command": [
    "playsoundcloud",
    "playsc"
  ],
  "category": "search",
  "desc": "search karein aur Download Music se SoundCloud",
  "usage": ".playsc Title",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 15,
  "energi": 2,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/search").split('\\').join('/')
module.exports = __hm.plugin("search/playsoundcloud", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/playsoundcloud.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const { scSearch } = require("../../lib/ext/plugins/e3/search/soundcloud.js");
  const scdl = __hmDef(require("../../lib/ext/src/scraper/soundclouddl.js"));
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.js"));
  
  const pluginConfig = {
    name: "playsoundcloud",
    alias: ["playsc"],
    category: "search",
    description: "Talash karein aur Download gana se SoundCloud",
    usage: ".playsc unwan",
    example: ".playsc Only We Know",
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 15,
    energi: 2,
    isEnabled: true,
  };
  
  async function handler(m, { args, sock }) {
    if (!args[0]) {
      let txt = `🎶 *PLAY SOUNDCLOUD* 🎶\n\n`;
      txt += `Salam bhai! Pengen dengerin gana se SoundCloud? Main sakta hai cariin sekalian downloadin format MP3- banayein aap!\n\n`;
      txt += `*Method Istemal karein:*\n`;
      txt += `👉 \`${m.prefix}playsc <unwan gana>\`\n\n`;
      txt += `*Contoh:*\n`;
      txt += `\`${m.prefix}playsc Only We Know\``;
      return m.reply(txt);
    }
  
    await m.react("🕕");
  
    try {
      const searchResults = await scSearch(args.join(" "));
      if (!searchResults.length) {
        return m.reply(`❌ Yah bhai, lagunya nahi mila! Koshish karein talash karein ke sath unwan doosra ya. 😭`);
      }
  
      const track = searchResults[0];
      const downloadInfo = await scdl(track.url);
      let contentTxt = `🎵 *Unwan :* ${downloadInfo.title}\n`;
      contentTxt += `👤 *Uploader :* ${downloadInfo.uploader}\n`;
      contentTxt += `⏱️ *Duration :* ${downloadInfo.duration}\n`;
      contentTxt += `👁️ *Views :* ${downloadInfo.views}\n`;
      contentTxt += `❤️ *Likes :* ${downloadInfo.likes}\n`;
      contentTxt += `📦 *Size :* ${downloadInfo.size}`;
  
      let txt = `🎉 *Kamyab DOWNLOAD Gana!* 🎉\n\n`;
      txt += contentTxt.trim().split("\n").map(line => `${line}`).join("\n");
      txt += `\n\n`;
      txt += `_Audio MP3 ho raha bheja gaya, awaited ya bhai!_ 🎶`;
  
      await sock.sendMedia(m.chat, downloadInfo.thumbnail || track.artwork, txt.trim(), m, { type: "image" });
      await sock.sendMedia(m.chat, downloadInfo.download_url, downloadInfo.title, m, { type: "audio" });
  
      await m.react("✅");
    } catch (e) {
      m.reply(`❌ Nakaam downloading gana bhai! 😭\nError: ${e.message}`);
    }
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
