// cr: Abdul MD
// canvas/movieposter — ek file: metadata + code feature (gabungan se engine7/plugins/canvas/movieposter.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "movieposter",
  "command": [
    "movieposter",
    "posterfilm",
    "movieposterelaina"
  ],
  "category": "image",
  "desc": "banayein poster film bergaya sinematik se Name, genre, aur Title",
  "usage": ".movieposter Name|genre|Title|tagline",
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
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/canvas").split('\\').join('/')
module.exports = __hm.plugin("canvas/movieposter", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/movieposter.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const { createMoviePoster, GENRES } = require("../../lib/ext/src/lib/canvas/moviePoster.js");
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.e7.js"));
  const pluginConfig = {
    name: "movieposter",
    alias: ["posterfilm", "movieposterelaina"],
    category: "image",
    description: "Banayein poster film bergaya sinematik se naam, genre, aur unwan",
    usage: ".movieposter naam|genre|unwan|tagline",
    example: ".movieposter Abdul MD|scifi|Abdul MD: The Movie|The last slime standing",
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 10,
    energi: 1,
    isEnabled: true,
  };
  
  async function handler(m, { sock }) {
    try {
      const raw = String(m.text || "").trim();
      if (!raw) {
        return m.reply(`🎬 *MOVIE POSTER*\n\nFormat: \`.movieposter naam|genre|unwan|tagline\`\n\nGenre: ${Object.keys(GENRES).join(", ")}\n\nMisaal: \`.movieposter Abdul MD|scifi|Abdul MD: The Movie|The last slime standing\``);
      }
  
      await m.react("🎬");
      const parts = raw.split("|").map((s) => s.trim());
      const name = parts[0] || m.pushName || String(m.sender || "").split("@")[0];
      const genre = (parts[1] || "action").toLowerCase();
      const title = parts[2] || null;
      const tagline = parts[3] || null;
  
      let photo = null;
      try { photo = await sock.profilePictureUrl(m.sender, "image"); } catch {}
      if (m.quoted?.mimetype?.startsWith("image/")) {
        try { photo = await m.quoted.download(); } catch {}
      } else if (m.mimetype?.startsWith("image/")) {
        try { photo = await m.download(); } catch {}
      }
  
      const result = await createMoviePoster({
        name, genre, title, tagline, photo,
        year: new Date().getFullYear(),
        director: `A ${name.toUpperCase()} FILM`,
      });
  
      await sock.sendMessage(m.chat, {
        image: result,
        caption: `🎬 *Movie Poster*\n> ${title || name}\n> Genre: ${genre.toUpperCase()}`
      }, { quoted: m });
      await m.react("✅");
    } catch (error) {
      console.error("[MoviePoster]", error);
      await m.react("❌");
      await m.reply(te(m.prefix, m.command, m.pushName));
    }
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
