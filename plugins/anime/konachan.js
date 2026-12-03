// cr: Abdul MD
// anime/konachan — ek file: metadata + code feature (gabungan se engine7/plugins/anime/konachan.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "konachan",
  "command": [
    "konachan",
    "konasearch",
    "kona",
    "konaimg"
  ],
  "category": "anime",
  "desc": "search karein Image anime se konachan",
  "usage": ".konachan <tags>",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "cooldown": 5,
  "energi": 1,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/anime").split('\\').join('/')
module.exports = __hm.plugin("anime/konachan", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/konachan.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const searchKonachan = __hmDef(require("../../lib/ext/src/scraper/konachan.js"));
  
  const pluginConfig = {
    name: "konachan",
    alias: ["konasearch", "kona", "konaimg"],
    category: "anime",
    description: "Talash karein tasveer anime se konachan",
    usage: ".konachan <tags>",
    example: ".konachan long_hair blue_eyes",
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 5,
    energi: 1,
    isEnabled: true,
  };
  
  async function handler(m, { args, sock }) {
    if (!args[0]) {
      let txt = `🌸 *KONACHAN Talash* 🌸\n\n`;
      txt += `Salam bhai! Dobara search karein referensi tasveer anime awesome? Sini main carikan se Konachan!\n\n`;
      txt += `*Method Istemal karein:*\n`;
      txt += `👉 \`${m.prefix}konachan <tag1> <tag2>\`\n\n`;
      txt += `*Contoh:*\n`;
      txt += `\`${m.prefix}konachan long_hair\`\n`;
      txt += `\`${m.prefix}konachan naruto\`\n`;
      txt += `\`${m.prefix}konachan blue_eyes smile\`\n\n`;
      txt += `*Tags populer:*\n`;
      txt += `long_hair, blue_eyes, smile, school_uniform, nekomimi`;
      return m.reply(txt);
    }
  
    await m.react("🕕");
  
    try {
      const query = args.join(" ");
      const results = await searchKonachan(query);
  
      if (results.error) {
        await m.react("❌");
        return m.reply(`❌ Sorry bhai, maujood hai Issue waqt search karein gambarnya!\nError: ${results.message}`);
      }
  
      if (!results || results.length === 0) {
        await m.react("❌");
        return m.reply(`❌ Aduh bhai, gambarnya nahi mila ye! Koshish karein badlein tag pencariannya ya. 😭\n\n*Example tag:*\n${args[0]} → koshish karein use tag doosra kayak "anime", "wallpaper", ya jo zyada spesifik`);
      }
  
      // Batasin Max nateeja
      const maxResults = Math.min(results.length, 20);
      const randomIdx = Math.floor(Math.random() * maxResults);
      const image = results[randomIdx];
  
      if (!image || !image.images || !image.images.preview) {
        await m.react("❌");
        return m.reply(`❌ Waduh bhai, gambarnya ga sakta hai loaded! Koshish karein talash karein ke sath tag doosra ya~`);
      }
  
      // Format caption
      let caption = `🌸 *KONACHAN Talash Nateeja* 🌸\n\n`;
      caption += `🔍 *Query:* ${query}\n`;
      caption += `📊 *Total found:* ${results.length} tasveer\n`;
      caption += `🎲 *Random ke-${randomIdx + 1}*\n\n`;
      caption += `🏷️ *Tags:*\n`;
      
      // Dikhayein tags (batasi biar ga kepanjangan)
      const tagDisplay = image.tags.slice(0, 15).join(", ");
      caption += `${tagDisplay}${image.tags.length > 15 ? '...' : ''}\n\n`;
      caption += `🔗 *Source:*\n${image.details_page || 'https://konachan.net'}\n\n`;
      caption += `💕 *Abdul MD:* Mubarak enjoying darling~ ♡`;
  
      // Bhejein tasveer use sendMessage (nahi hai sendMedia)
      await sock.sendMessage(m.chat, {
        image: { url: image.images.preview },
        caption: caption
      }, { quoted: m });
  
      await m.react("✅");
      
    } catch (e) {
      console.error('[Konachan] Error:', e);
      await m.react("❌");
      await m.reply(`❌ Sorry bhai, System error! 😭\n\nError: ${e.message}\n\nBaad mein dobara koshish karein ya darling~ 💕`);
    }
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
