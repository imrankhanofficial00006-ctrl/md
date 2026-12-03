// cr: Abdul MD
// tools/removebg — ek file: metadata + code feature (gabungan se engine3/plugins/tools/removebg.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "removebg",
  "command": [
    "rmbg",
    "nobg",
    "hapusbg"
  ],
  "category": "premium",
  "desc": "Delete kar raha hai background Image",
  "usage": ".removebg (reply Image)",
  "owner": false,
  "group": false,
  "private": false,
  "premium": true,
  "admin": false,
  "botAdmin": false,
  "cooldown": 10,
  "energi": 1,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/tools").split('\\').join('/')
module.exports = __hm.plugin("tools/removebg", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/removebg.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const { pixa } = require("../../lib/ext/src/scraper/removebackground.e3.js");
  const fs = __hmDef(require("fs"));
  const path = __hmDef(require("path"));
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.js"));
  const pluginConfig = {
      name: 'removebg',
      alias: ['rmbg', 'nobg', 'hapusbg'],
      category: 'tools',
      description: 'Delete kar raha background tasveer',
      usage: '.removebg (reply tasveer)',
      example: '.removebg',
      isOwner: false,
      isPremium: true,
      isGroup: false,
      isPrivate: false,
      cooldown: 10,
      energi: 1,
      isEnabled: true
  };
  
  async function handler(m, { sock }) {
      try {
          const isImage = m.isImage || (m.quoted && m.quoted.isImage);
          if (!isImage) {
              return await m.reply('❌ *ɢᴀᴍʙᴀʀ ᴅɪʙᴜᴛᴜʜᴋᴀɴ*\n\n> Reply ya send karein Image caption ke sath .removebg');
          }
          
          await m.react('🕕')
          
          let mediaBuffer;
          if (m.isImage && m.download) {
              mediaBuffer = await m.download();
          } else if (m.quoted && m.quoted.isImage && m.quoted.download) {
              mediaBuffer = await m.quoted.download();
          } else {
              return await m.reply('❌ Nakaam download kar raha tasveer');
          }
          
          if (!mediaBuffer || !Buffer.isBuffer(mediaBuffer)) {
              return await m.reply('❌ Buffer tasveer ghalat hai');
          }
          const pathnya = path.join(process.cwd(), 'temp', `rmbg_${Date.now()}.jpg`);
          fs.writeFileSync(pathnya, mediaBuffer);
          const result = await pixa(pathnya);
          
          await sock.sendMessage(m.chat, {
              image: result,
              caption: `✅ *ʙᴀᴄᴋɢʀᴏᴜɴᴅ ᴅɪʜᴀᴘᴜs*\n\n> Background tasveer kamyab delete kiya gaya`
          }, { quoted: m });
          try {
              fs.unlinkSync(pathnya);
          } catch (e) {}
      } catch (error) {
          console.error('[RemoveBG Error]', error);
          m.reply(te(m.prefix, m.command, m.pushName));
      }
  }
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
