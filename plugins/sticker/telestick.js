// cr: Abdul MD
// sticker/telestick — ek file: metadata + code feature (gabungan se engine7/plugins/sticker/telestick.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "telestick",
  "command": [
    "telestick",
    "tgsticker",
    "telegramsticker"
  ],
  "category": "sticker",
  "desc": "Lein sticker pack se Telegram aur bhejein ke taur par sticker pack WhatsApp",
  "usage": ".telestick <url>",
  "owner": false,
  "group": true,
  "private": false,
  "premium": false,
  "cooldown": 30,
  "energi": 3,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/sticker").split('\\').join('/')
module.exports = __hm.plugin("sticker/telestick", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/telestick.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const { HAIMIYA_DEVELOPER } = require("../../lib/ext/config.e7.js");
  const axios = __hmDef(require("axios"));
  const _sharp = __hmDef(require("sharp"));
  const config = __hmDef(require("../../lib/ext/config.e7.js"));
  
  const sharp = _sharp;
  
  const pluginConfig = {
    name: 'telestick',
    alias: ['tgsticker', 'telegramsticker'],
    category: 'sticker',
    description: 'Lein sticker pack se Telegram aur bhejein ke taur par sticker pack WhatsApp',
    usage: '.telestick <url>',
    example: '.telestick https://t.me/addstickers/AnimeSticker',
    isOwner: false,
    isPremium: false,
    isGroup: true,
    isPrivate: false,
    cooldown: 30,
    energi: 3,
    isEnabled: true,
  };
  
  function getBotToken() {
    return String(config.telegram?.botToken || '').trim();
  }
  
  async function toWebp(buffer) {
    return sharp(buffer)
      .resize(512, 512, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
      .webp({ quality: 80 })
      .toBuffer();
  }
  
  async function handler(m, { sock }) {
    const url = String(m.args?.[0] || '').trim();
    const match = url.match(/^https:\/\/t\.me\/addstickers\/([^/?#]+)$/i);
    if (!match) return m.reply(`📌 Misaal: ${m.prefix}telestick https://t.me/addstickers/AnimeSticker`);
    if (!m.isGroup) return m.reply('❌ Feature ye sirf group.');
  
    const botToken = getBotToken();
    if (!botToken) {
      return m.reply('❌ Telegram Bot Token abhi nahi filled mein config.telegram.botToken.');
    }
    if (typeof sock.sendStickerPack !== 'function') {
      return m.reply('❌ WhatsApp client Abdul MD nahi supporting pengiriman sticker pack automatic.');
    }
  
    await m.react('⏳');
    try {
      const base = `https://api.telegram.org/bot${botToken}`;
      const { data: setRes } = await axios.get(`${base}/getStickerSet`, {
        params: { name: match[1] },
        timeout: 20000,
      });
      const stickerSet = setRes?.result;
      if (!stickerSet?.stickers?.length) throw new Error('Sticker pack Telegram nahi mila.');
  
      const buffers = [];
      for (const sticker of stickerSet.stickers.slice(0, 20)) {
        try {
          const { data: fileRes } = await axios.get(`${base}/getFile`, {
            params: { file_id: sticker.file_id },
            timeout: 15000,
          });
          const filePath = fileRes?.result?.file_path;
          if (!filePath) continue;
          const { data: fileBuffer } = await axios.get(`https://api.telegram.org/file/bot${botToken}/${filePath}`, {
            responseType: 'arraybuffer',
            timeout: 30000,
          });
          buffers.push(await toWebp(Buffer.from(fileBuffer)));
        } catch {}
      }
  
      if (!buffers.length) throw new Error('Nahi maujood hai sticker jo kamyab downloaded.');
  
      const packName = stickerSet.title || 'Telegram Sticker';
      await sock.sendStickerPack(m.chat, buffers, m, {
        name: packName,
        packname: packName,
        publisher: HAIMIYA_DEVELOPER || 'Abdul MD',
        author: HAIMIYA_DEVELOPER || 'Abdul MD',
        description: `Telegram sticker pack: ${packName}`,
        emojis: ['❤'],
      });
  
      await m.react('✅');
      await m.reply(`✅ Sticker Telegram kamyab moved.\n📦 Pack: ${packName}\n🧩 Sticker: ${buffers.length}`);
    } catch (error) {
      console.error('[TELESTICK]', error?.message || error);
      await m.react('❌');
      await m.reply(`❌ Nakaam fetch kar raha hai sticker Telegram: ${error?.message || 'Unknown error'}`);
    }
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
