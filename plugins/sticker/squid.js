// cr: Abdul MD
// sticker/squid — ek file: metadata + code feature (gabungan se engine4/plugins/sticker/squid.js)
const __hm = require("../../lib/adapter/e4.js")
const __meta = {
  "name": "squid",
  "command": ["squidboard", "squidward"],
  "category": "sticker",
  "desc": "Sticker Squid 3D ke sath Text Black bada aur emoji/WEmoji",
  "usage": ".squid <teks>",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "cooldown": 8,
  "energi": 1,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/sticker").split('\\').join('/')
module.exports = __hm.plugin("sticker/squid", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/squid.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const fs = __hmDef(require("fs"));
  const path = __hmDef(require("path"));
  const config = __hmDef(require("../../lib/ext/config.e4.js"));
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.e4.js"));
  const { renderBoardText } = require("../../lib/ext/plugins/e4/sticker/board-text-renderer.js");
  
  const pluginConfig = {
    name: 'squid',
    alias: ['squidboard', 'squidward'],
    category: 'sticker',
    description: 'Sticker Squid 3D ke sath text Black bada aur emoji/WEmoji',
    usage: '.squid <text>',
    example: '.squid BHOOLNA MAT MUSKURAHAT! 😎🔥',
    isOwner: false, isPremium: false, isGroup: false, isPrivate: false,
    cooldown: 8, energi: 1, isEnabled: true,
  };
  
  const SOURCE = path.join(process.cwd(), 'assets', 'image', 'squid-board-3d.png');
  const BOARD = { centerX: 717, centerY: 315, width: 842, height: 414, angle: 5.4, padX: 32, padY: 22 };
  
  const norm = (t) => String(t ?? '').replace(/\r/g,'').replace(/[ \t]+/g,' ').replace(/\n{3,}/g,'\n\n').trim();
  
  async function handler(m, { sock }) {
    const text = norm(m.text);
    if (!text) return m.reply(`🪧 *SQUID 3D BOARD*\\n\\nMasukkan Quotes jo chahte hain likha gaya mein Board.\\nEmoji/WEmoji supported.\\n\\nMisaal: ${m.prefix}squid LOWER KAREIN Qeemat PANEL! 😎🔥`);
    try {
      if (!fs.existsSync(SOURCE)) throw new Error('Template Squid 3D nahi mila');
      await m.react('🕕');
      const buffer = await renderBoardText({
        source: SOURCE,
        sourceWidth: 1254,
        sourceHeight: 1254,
        outSize: 512,
        board: BOARD,
        text,
        fontStart: 128,
        fontMin: 42,
        lineGap: 0.10,
      });
      await sock.sendImageAsSticker(m.chat, buffer, m, {
        packname: config.sticker.packname,
        author: config.sticker.author,
      });
      await m.react('✅');
    } catch (error) {
      console.error('SQUID BOARD ERROR:', error);
      await m.react('❌');
      await m.reply(te(m.prefix, m.command, m.pushName));
    }
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
