// cr: Abdul MD
// owner/menuaudiostyle — ek file: metadata + code feature (gabungan se engine1/plugins/owner/menuaudiostyle.js)
const __hm = require("../../lib/adapter/e1.js")
const __meta = {
  "name": "menuaudiostyle",
  "command": [
    "menuaudiostyle",
    "gayaaudiomenu",
    "audiostylemenu",
    "setgayaaudio"
  ],
  "category": "owner",
  "desc": "Setting gaya pengiriman audio ke liye .menu",
  "usage": ".menuaudiostyle <1-5>",
  "owner": true,
  "group": false,
  "private": false,
  "premium": false,
  "cooldown": 0,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/owner").split('\\').join('/')
module.exports = __hm.plugin("owner/menuaudiostyle", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/menuaudiostyle.js'
  const module = { exports: {} }; const exports = module.exports;
  const pluginConfig = {
      name: 'menuaudiostyle',
      alias: ['gayaaudiomenu', 'audiostylemenu', 'setgayaaudio'],
      category: 'owner',
      description: 'Setting gaya pengiriman audio ke liye .menu',
      usage: '.menuaudiostyle <1-5>',
      example: '.menuaudiostyle 1',
      isOwner: true,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 0,
      energi: 0,
      isEnabled: true
  };
  
  const STYLES = {
      1: 'PTT Voice Note (Opus HQ) + reply message par asli',
      2: 'PTT Voice Note (Opus HQ) + reply fake polling',
      3: 'Audio Music normal (MP3) + reply fake chat Text',
      4: 'PTT Voice Note (Opus HQ) + reply fake se channel/Channel',
      5: 'Audio Music normal (MP3) + reply fake troli/order'
  };
  
  async function handler(m, { db }) {
      const args = m.text?.trim();
      const current = db.setting('menuAudioStyle') || 1;
  
      if (!args) {
          let txt = `⚠️ *Settings GAYA AUDIO MENU*\n\n`;
          txt += `Ye ngatur *Method bhejein* audio pas \`.menu\` dipanggil (farq sama Button on/off audio).\n\n`;
          txt += `*PENGGUNAAN:*\n`;
          for (const [num, desc] of Object.entries(STYLES)) {
              txt += `• *${m.prefix}menuaudiostyle ${num}* — ${desc}\n`;
          }
          txt += `\n*PENJELASAN:*\n`;
          txt += `- *Varian 1, 2, 4* automatic convert MP3 → Opus istemal karein ffmpeg, taake kedengeran kayak rekaman awaz asli (zaroorat hai ffmpeg ke-install server par).\n`;
          txt += `- *Varian 3 & 5* bhejein MP3 raw baghair Convert, lekin istemal karein *Fake Quoted* jo tetep kelihatan neat screen par chat.\n\n`;
          txt += `Waqt ye gaya audio menu: *Varian ${current}* — _${STYLES[current]}_`;
          return m.reply(txt);
      }
  
      const newStyle = parseInt(args);
      if (isNaN(newStyle) || newStyle < 1 || newStyle > 5) {
          return m.reply(`❌ *Nakaam*\n\nOptions gaya audio zaroori hai number 1 pahunch gaya 5.\nMisaal: *${m.prefix}menuaudiostyle 3*`);
      }
  
      db.setting('menuAudioStyle', newStyle);
      await db.save();
      await m.reply(`✅ *Kamyab*\n\nGaya audio menu tabdeel kiya gaya toh *Varian ${newStyle}* — _${STYLES[newStyle]}_.\n\nTes ke sath type karein *${m.prefix}menu*.`);
  }
  
  module.exports = { config: pluginConfig, handler };
  return module.exports
})
