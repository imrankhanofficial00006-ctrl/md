// cr: Abdul MD
// tools/imgtoprompt — ek file: metadata + code feature (gabungan se engine3/plugins/tools/imgtoprompt.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "imgtoprompt",
  "command": [
    "imgtoprompt",
    "img2prompt",
    "imagetoprompt",
    "i2p"
  ],
  "category": "tools",
  "desc": "Change Image ban gaya prompt AI",
  "usage": ".imgtoprompt (reply Image)",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 10,
  "energi": 1,
  "needs": {
    "apikeys": [],
    "scrapers": [
      "img2prompt"
    ],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/tools").split('\\').join('/')
module.exports = __hm.plugin("tools/imgtoprompt", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/imgtoprompt.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  /**
 * @file plugins/tools/imgtoprompt.js
 * @description Plugin change karne ke liye Image ban gaya prompt AI
 */
  
  const imgtoprompt = __hmDef(require("../../lib/ext/src/scraper/img2prompt.e3.js"));
  const fs = __hmDef(require("fs"));
  const path = __hmDef(require("path"));
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.js"));
  const pluginConfig = {
      name: 'imgtoprompt',
      alias: ['img2prompt', 'imagetoprompt', 'i2p'],
      category: 'tools',
      description: 'Change tasveer ban gaya prompt AI',
      usage: '.imgtoprompt (reply tasveer)',
      example: '.imgtoprompt',
      isOwner: false,
      isPremium: false,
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
              return await m.reply('❌ *ɢᴀᴍʙᴀʀ ᴅɪʙᴜᴛᴜʜᴋᴀɴ*\n\n> Reply ya send karein Image caption ke sath .imgtoprompt');
          }
          
          await m.reply('🕕 *ᴍᴇᴍᴘʀᴏsᴇs ɢᴀᴍʙᴀʀ...*\n\n> Menganalisis Image ke liye menghasilkan prompt');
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
          const tmpDir = path.join(process.cwd(), 'temp');
          if (!fs.existsSync(tmpDir)) {
              fs.mkdirSync(tmpDir, { recursive: true });
          }
          
          const tmpFile = path.join(tmpDir, `img2prompt_${Date.now()}.webp`);
          fs.writeFileSync(tmpFile, mediaBuffer);
          const result = await imgtoprompt(tmpFile);
          try {
              fs.unlinkSync(tmpFile);
          } catch (e) { globalThis.__haimiyaCatch?.(e);}
          if (result.status === 'eror' || !result.prompt) {
              return await m.reply(`❌ *ɢᴀɢᴀʟ*\n\n> ${result.msg || 'Nahi ho sakta menghasilkan prompt se ye Image'}`);
          }
          const responseText = `🎨 *ɪᴍᴀɢᴇ ᴛᴏ ᴘʀᴏᴍᴘᴛ*\n\n` +
              `\`\`\`${result.prompt}\`\`\`\n\n` +
              `> _Generated at: ${result.generatedAt || new Date().toISOString()}_`;
          await m.reply(responseText);
      } catch (error) { globalThis.__haimiyaCatch?.(error);
          console.error('[ImgToPrompt Error]', error);
          m.reply(te(m.prefix, m.command, m.pushName));
      }
  }
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
