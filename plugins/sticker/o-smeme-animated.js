// cr: Abdul MD
// sticker/smeme-animated — ek file: metadata + code feature (gabungan se engine3/plugins/sticker/smeme-animated.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "smeme-animated",
  "command": [
    "smeme-animated",
    "smemevid"
  ],
  "category": "sticker",
  "desc": "banayein Sticker meme Animation",
  "usage": ".smeme-animated <teks_atas>|<teks_bawah>",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 5,
  "energi": 2,
  "needs": {
    "apikeys": [
      "neoxr"
    ],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/sticker").split('\\').join('/')
module.exports = __hm.plugin("sticker/smeme-animated", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/smeme-animated.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const axios = __hmDef(require("axios"));
  const config = __hmDef(require("../../lib/ext/config.e3.js"));
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.js"));
  const { uploadImage } = require("../../lib/ext/src/lib/haimiya-uploader.js");
  const { downloadMediaMessage, getContentType } = require("../../lib/ext/src/lib/baileys.js");
  
  const pluginConfig = {
    name: 'smeme-animated',
    alias: ['smeme-animated', 'smemevid'],
    category: 'sticker',
    description: 'Banayein Sticker meme Animation',
    usage: '.smeme-animated <teks_atas>|<teks_bawah>',
    example: '.smeme-animated mas|anies (sath sath Image par reply karein)',
    cooldown: 5,
    energi: 2,
  };
  
  async function handler(m, { sock }) {
    const text = m.text?.trim();
    
    if (!text) {
      return m.reply(`⚠️ Meherbani kar ke daalein text upar aur neeche!\nMisaal: \`${m.prefix}${m.command} atas|bawah\``);
    }
  
    const parts = text.split('|');
    const top = parts[0]?.trim() || '';
    const bottom = parts[1]?.trim() || '';
  
    const msg = m.message;
    const isQuotedImage = m.quoted && (getContentType(m.quoted.message) === 'imageMessage' || m.quoted.mtype === 'imageMessage');
    const isImage = getContentType(msg) === 'imageMessage' || m.mtype === 'imageMessage';
  
    if (!isImage && !isQuotedImage) {
      return m.reply(`⚠️ Meherbani kar ke bhejein ya reply karein tasveer ke sath caption \`${m.prefix}${m.command} teks_atas|teks_bawah\``);
    }
  
    await m.react('🕕');
  
    try {
      const targetMsg = isQuotedImage ? m.quoted : m;
      const buffer = await downloadMediaMessage(
        targetMsg,
        'buffer',
        {},
        { logger: console }
      );
  
      const imageUrl = await uploadImage(buffer);
      
      const apiUrl = `https://api.neoxr.eu/api/memegenvid?image=${encodeURIComponent(imageUrl)}&top=${encodeURIComponent(top)}&bottom=${encodeURIComponent(bottom)}&apikey=${config.APIkey.neoxr}`;
      
      const response = await axios.get(apiUrl);
      if (!response.data.status || !response.data.data?.url) {
        return m.reply('❌ Nakaam bana raha meme, possibility API ho raha Issue.');
      }
  
      const stickerUrl = response.data.data.url;
      const stickerBuffer = await axios.get(stickerUrl, { responseType: 'arraybuffer' }).then(res => res.data);
  
      await sock.sendImageAsSticker(m.chat, stickerBuffer, m, {
          packname: config.sticker.packname,
          author: config.sticker.author
      });
  
      await m.react('✅');
    } catch (error) { globalThis.__haimiyaCatch?.(error);
      await m.react('☢');
      m.reply(te(m.prefix, m.command, m.pushName));
    }
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
