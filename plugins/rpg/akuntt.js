// cr: Abdul MD
// rpg/akuntt — ek file: metadata + code feature (gabungan se engine7/plugins/rpg/akuntt.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "akuntiktok",
  "command": [
    "akuntiktok",
    "akuntiktokprofile",
    "akuntt"
  ],
  "category": "rpg",
  "desc": "Abdul MD Feature",
  "usage": "",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "cooldown": 3,
  "energi": 1,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/rpg").split('\\').join('/')
module.exports = __hm.plugin("rpg/akuntt", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/akuntt.js'
  const __hmExports = {};
  const pluginConfig = {
    name: "akuntiktok",
    alias: ["akuntiktokprofile", "akuntt"],
    category: "rpg",
    description: "Abdul MD Feature",
    usage: "",
    example: "",
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 3,
    energi: 1,
    isEnabled: true,
  };
  
  const FEATURE_CREDIT = "Feature By: Abdul MD\nFeature SC Bot Abdul MD 👑";
  
  
  let handler = async (m) => {
      let who = m.sender;
      const user = global.db.data.users[who];
  
      if (!user.tiktok || !user.tiktok.username) {
          return m.reply('❌ Aap abhi nahi rakhta hai Account TikTok! Istemal karein command *.creatett <username>* ke liye bana raha Account.');
      }
  
      const { username, followers = 0, likes = 0, views = 0 } = user.tiktok;
  
      m.reply(`
 📱 **Profile TikTok Aap** 📱
 
 🔹 **Username**: ${username}
  ⭐ **Followers**: ${followers}
  ❤️ **Likes**: ${likes}
  👁️ **Views**: ${views}
  
  Istemal karein command *.livett <unwan>* ke liye start kar raha hai siaran seedha.
 `.trim());
  };
  
  
  
  Object.defineProperty(__hmExports, "FEATURE_CREDIT", { enumerable: true, get: () => FEATURE_CREDIT });
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
