// cr: Abdul MD
// tools/enlargerai — ek file: metadata + code feature (gabungan se engine7/plugins/tools/enlargerai.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "enlargerai",
  "command": [
    "enlargerai",
    "enlargeraiphotos",
    "enlarger"
  ],
  "category": "tools",
  "desc": "Upgrading quality Image (HD, Retouch, Sharpen) ke sath Enlargerai",
  "usage": ".enlargerai [mode] [reply/send karein Image]",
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
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/tools").split('\\').join('/')
module.exports = __hm.plugin("tools/enlargerai", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/enlargerai.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  /***
    @ Base: https://play.google.com/store/apps/details?id=com.app.aiimglarger
    @ Author: Abdul MD
    @ Note: Upscale, Retouch, and Sharpen image via Enlargerai (PhotoAI/ImgLarger).
  ***/
  
  const axios = __hmDef(require("axios"));
  const FormData = __hmDef(require("form-data"));
  const fs = __hmDef(require("fs"));
  const crypto = __hmDef(require("crypto"));
  const { Buffer } = require("buffer");
  
  const CONFIG = {
      BASE_URL: "https://photoai.imglarger.com/api/PhoAi",
      HEADERS: {
          'User-Agent': 'Dart/3.9 (dart:io)',
          'Accept-Encoding': 'gzip'
      }
  };
  
  const generateRandomUser = () => `${crypto.randomBytes(8).toString('hex')}_aiimglarger`;
  
  const prepareFile = async (input) => {
      if (Buffer.isBuffer(input)) return input;
      if (typeof input === 'string') {
          if (input.startsWith('http')) {
              const res = await axios.get(input, { responseType: 'arraybuffer' });
              return Buffer.from(res.data);
          }
          if (fs.existsSync(input)) return fs.readFileSync(input);
      }
      return null;
  };
  
  const pollStatus = async (code, type) => {
      const maxAttempts = 20;
      let attempts = 0;
  
      while (attempts < maxAttempts) {
          try {
              const { data } = await axios.post(`${CONFIG.BASE_URL}/CheckStatus`, {
                  code: code,
                  type: parseInt(type),
                  username: generateRandomUser()
              }, {
                  headers: { ...CONFIG.HEADERS, 'Content-Type': 'application/json;charset=UTF-8' }
              });
  
              if (data.data?.status === 'success') {
                  return { success: true, url: data.data.downloadUrls[0], data: data.data };
              }
  
              if (data.data?.status === 'failed') {
                  return { success: false, msg: 'Process ho raha hai nakaam on server' };
              }
  
              await new Promise(resolve => setTimeout(resolve, 3000));
              attempts++;
          } catch (e) {
              return { success: false, msg: e.message };
          }
      }
      return { success: false, msg: 'Timeout' };
  };
  
  const enlargerai = {
      upscale: async (imageInput, scale = '4') => {
          try {
              const file = await prepareFile(imageInput);
              if (!file) return { success: false, msg: 'File tasveer ghalat hai' };
  
              const form = new FormData();
              form.append('type', '0');
              form.append('username', generateRandomUser());
              form.append('scaleRadio', scale.toString());
              form.append('file', file, { filename: 'image.jpg', contentType: 'image/jpeg' });
  
              const { data } = await axios.post(`${CONFIG.BASE_URL}/Upload`, form, {
                  headers: { ...CONFIG.HEADERS, ...form.getHeaders() }
              });
  
              if (data.code === 200 && data.data) {
                  return await pollStatus(data.data, 0);
              }
              return { success: false, msg: data.msg || 'Upload failed' };
          } catch (error) {
              return { success: false, msg: error.message };
          }
      },
  
      retouch: async (imageInput) => {
          try {
              const file = await prepareFile(imageInput);
              if (!file) return { success: false, msg: 'File tasveer ghalat hai' };
  
              const form = new FormData();
              form.append('type', '3');
              form.append('username', generateRandomUser());
              form.append('file', file, { filename: 'image.jpg', contentType: 'image/jpeg' });
  
              const { data } = await axios.post(`${CONFIG.BASE_URL}/Upload`, form, {
                  headers: { ...CONFIG.HEADERS, ...form.getHeaders() }
              });
  
              if (data.code === 200 && data.data) {
                  return await pollStatus(data.data, 3);
              }
              return { success: false, msg: data.msg || 'Upload failed' };
          } catch (error) {
              return { success: false, msg: error.message };
          }
      },
  
      sharpen: async (imageInput) => {
          try {
              const file = await prepareFile(imageInput);
              if (!file) return { success: false, msg: 'File tasveer ghalat hai' };
  
              const form = new FormData();
              form.append('type', '1');
              form.append('username', generateRandomUser());
              form.append('file', file, { filename: 'image.jpg', contentType: 'image/jpeg' });
  
              const { data } = await axios.post(`${CONFIG.BASE_URL}/Upload`, form, {
                  headers: { ...CONFIG.HEADERS, ...form.getHeaders() }
              });
  
              if (data.code === 200 && data.data) {
                  return await pollStatus(data.data, 1);
              }
              return { success: false, msg: data.msg || 'Upload failed' };
          } catch (error) {
              return { success: false, msg: error.message };
          }
      }
  };
  
  const pluginConfig = {
      name: 'enlargerai',
      alias: ['enlargeraiphotos', 'enlarger'],
      category: 'tools',
      description: 'Upgrading quality tasveer (HD, Retouch, Sharpen) ke sath Enlargerai',
      usage: '.enlargerai [mode] [reply/bhejein tasveer]',
      example: '.enlargerai upscale',
      isOwner: false,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 10,
      energi: 1,
      isEnabled: true
  };
  
  async function handler(m, { command, text, prefix }) {
      const pfx = prefix || m.prefix || '.';
  
      // Deteksi media tasveer se paigham seedha ya quote/reply
      const q = m.quoted ? m.quoted : m;
      const mime = (q.msg || q).mimetype || '';
  
      if (!/image\/(jpe?g|png|webp)/.test(mime)) {
          if (m.react) await m.react('❌');
          return m.reply(
              `🖼️ *ENLARGERAI TOOLKIT*\n\n` +
              `Bhejein ya reply karein tasveer ke sath command neeche diye gaye:\n` +
              `• \`${pfx}enlargerai\` ya \`${pfx}enlargerai upscale\` - Upgrade karein Resolusi (4x HD)\n` +
              `• \`${pfx}enlargerai retouch\` - Perhalus & Fix karein Face\n` +
              `• \`${pfx}enlargerai sharpen\` - Tajamkan Tasveer Buram`
          );
      }
  
      if (m.react) await m.react('⏳');
  
      try {
          const mediaBuffer = await q.download();
          if (!mediaBuffer) {
              if (m.react) await m.react('❌');
              return m.reply('❌ Nakaam download kar raha media tasveer se WhatsApp.');
          }
  
          let res;
          const subCommand = text.trim().toLowerCase();
  
          if (subCommand === 'retouch') {
              res = await enlargerai.retouch(mediaBuffer);
          } else if (subCommand === 'sharpen' || subCommand === 'unblur') {
              res = await enlargerai.sharpen(mediaBuffer);
          } else {
              // Default: upscale HD (4x)
              res = await enlargerai.upscale(mediaBuffer, '4');
          }
  
          if (!res || !res.success || !res.url) {
              if (m.react) await m.react('❌');
              return m.reply(`❌ *Process Nakaam:* ${res?.msg || 'Error aa gaya hai par server Enlargerai.'}`);
          }
  
          if (m.react) await m.react('✅');
  
          // Pengiriman Reply tasveer HD
          if (m.pluginMediaReply) {
              return await m.pluginMediaReply(res.url, '✨ *Success upgraded ki taraf se Enlargerai!*');
          } else {
              return await m.reply({ image: { url: res.url }, caption: '✨ *Kamyab upgraded ki taraf se Enlargerai!*' });
          }
  
      } catch (error) {
          console.error('Enlargerai Plugin Error:', error);
          if (m.react) await m.react('❌');
          return m.reply('❌ *Error aa gaya hai*\n\n> ' + (error.message || error));
      }
  }
  
  
  const __hmDefault = handler;
  
  Object.defineProperty(__hmExports, "enlargerai", { enumerable: true, get: () => enlargerai });
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  return __hmExports
})
