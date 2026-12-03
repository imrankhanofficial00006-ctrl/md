// cr: Abdul MD
// owner/setaudioallmenu — ek file: metadata + code feature (gabungan se engine3/plugins/owner/setaudioallmenu.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "setaudioallmenu",
  "command": [
    "setaudioallmenu",
    "setaudioam",
    "audioallmenu"
  ],
  "category": "owner",
  "desc": "Setting gaya audio ke liye All Menu",
  "usage": ".setaudioallmenu <1-4>",
  "owner": true,
  "group": false,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 0,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/owner").split('\\').join('/')
module.exports = __hm.plugin("owner/setaudioallmenu", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/setaudioallmenu.js'
  const __hmExports = {};
  const { getDatabase } = require("../../lib/ext/src/lib/haimiya-database.js");
  
  const pluginConfig = {
      name: "setaudioallmenu",
      alias: ["setaudioam", "audioallmenu"],
      category: "owner",
      description: "Setting gaya audio ke liye All Menu",
      usage: ".setaudioallmenu <1-4>",
      example: ".setaudioallmenu 1",
      isOwner: true,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 0,
      energi: 0,
      isEnabled: true
  };
  
  async function handler(m, { sock }) {
      const db = getDatabase();
      const args = m.text?.trim();
  
      if (!args) {
          return m.reply(
              `⚠️ *Settings AUDIO ALL MENU*\n\n` +
              `System manajemen gaya audio sirf ke liye Display All Menu.\n\n` +
              `*PENGGUNAAN:*\n` +
              `• *${m.prefix}setaudioallmenu 1* — PTT Awaz Note ke sath reply paigham asli\n` +
              `• *${m.prefix}setaudioallmenu 2* — PTT Awaz Note ke sath reply fake polling\n` +
              `• *${m.prefix}setaudioallmenu 3* — Audio Music normal ke sath reply fake text\n` +
              `• *${m.prefix}setaudioallmenu 4* — Audio Music normal ke sath reply fake troli order\n\n` +
              `*EXPLANATION VARIAN:*\n` +
              `- *Varian 1 & 2* hoga khud-ba-khud mengkonversi file MP3 ban gaya Opus (Awaz Note) murni use kar raha hai ffmpeg, is liye nazar aa raha hai zyada natural layaknya rekaman awaz asli.\n` +
              `- *Varian 3 & 4* send kar raha hai file mein format MP3 normal baghair Convert, lekin use kar raha hai *Fake Quoted* jo nazar aa raha hai elegan aur awesome screen par obrolan.\n\n` +
              `Waqt ye All Menu use kar raha hai varian: *${db.setting("allmenuAudioStyle") || 1}*`
          );
      }
  
      const newStyle = parseInt(args);
      if (isNaN(newStyle) || newStyle < 1 || newStyle > 4) {
          return m.reply(`❌ *Nakaam*\n\nOptions varian audio zaroori hai berupa number 1 pahunch gaya 4.\nMisaal: *${m.prefix}setaudioallmenu 2*`);
      }
  
      await m.react("🕕");
      db.setting("allmenuAudioStyle", newStyle);
      await m.reply(`✅ *Kamyab*\n\nGaya audio All Menu ho chuka kamyab tabdeel kiya gaya ban gaya *Varian ${newStyle}*. Meherbani kar ke tes ke sath typing kar rahe hain *${m.prefix}allmenu*.`);
      await m.react("✅");
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
