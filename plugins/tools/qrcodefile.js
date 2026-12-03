// cr: Abdul MD
// tools/qrcodefile — ek file: metadata + code feature (gabungan se engine7/plugins/tools/qrcodefile.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "qrcodefile",
  "command": [
    "qrcodefile",
    "qrfile",
    "fileqr",
    "filetoqr",
    "qruguu"
  ],
  "category": "tools",
  "desc": "Mengupload media/file ke hosting Reserve aur banayein QR Code contains URL file wo",
  "usage": ".qrcodefile (send karein caption ke sath ya reply media/file/viewonce/Document)",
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
module.exports = __hm.plugin("tools/qrcodefile", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/qrcodefile.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const axios = __hmDef(require("axios"));
  const FormData = __hmDef(require("form-data"));
  const QRCode = __hmDef(require("qrcode"));
  const mime = __hmDef(require("mime-types"));
  
  const pluginConfig = {
      name: 'qrcodefile',
      alias: ['qrfile', 'fileqr', 'filetoqr', 'qruguu'],
      category: 'tools',
      description: 'Mengupload media/file ke hosting Reserve aur bana raha QR Code contains URL file wo',
      usage: '.qrcodefile (bhejein ke sath caption ya reply media/file/viewonce/Document)',
      example: '.qrcodefile',
      isOwner: false,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 10,
      energi: 1,
      isEnabled: true
  };
  
  const SIZE = 1024;
  const FOREGROUND = "#000000";
  const BACKGROUND = "#FFFFFF";
  const UA = "Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/147.0.0.0 Mobile Safari/537.36";
  
  async function uploadFile(buffer, filename, mimeType) {
    const attempts = [
      {
        name: 'Catbox',
        run: async () => {
          const form = new FormData();
          form.append('reqtype', 'fileupload');
          form.append('fileToUpload', buffer, {
            filename,
            contentType: mimeType || 'application/octet-stream'
          });
          const res = await axios.post('https://catbox.moe/user/api.php', form, {
            timeout: 120000,
            maxBodyLength: Infinity,
            maxContentLength: Infinity,
            headers: form.getHeaders()
          });
          const url = typeof res.data === 'string' ? res.data.trim() : '';
          if (!/^https?:\/\//i.test(url)) throw new Error('Response Catbox nahi contains URL');
          return url;
        }
      },
      {
        name: 'Qu.ax',
        run: async () => {
          const form = new FormData();
          form.append('file', buffer, {
            filename,
            contentType: mimeType || 'application/octet-stream'
          });
          const res = await axios.post('https://qu.ax/upload.php', form, {
            timeout: 120000,
            maxBodyLength: Infinity,
            maxContentLength: Infinity,
            headers: { ...form.getHeaders(), accept: '*/*' }
          });
          const url = res.data?.files?.[0]?.url || null;
          if (res.data?.success !== true || !url) throw new Error('Response Qu.ax ghalat hai');
          return String(url).replaceAll('\\/', '/');
        }
      },
      {
        name: 'Uguu',
        run: async () => {
          const form = new FormData();
          form.append('files[]', buffer, {
            filename,
            contentType: mimeType || 'application/octet-stream'
          });
          const res = await axios.post('https://uguu.se/upload.php', form, {
            timeout: 120000,
            maxBodyLength: Infinity,
            maxContentLength: Infinity,
            headers: {
              ...form.getHeaders(),
              accept: '*/*',
              origin: 'https://uguu.se',
              referer: 'https://uguu.se/',
              'user-agent': UA
            }
          });
          const url = res.data?.files?.[0]?.url || null;
          if (res.data?.success !== true || !url) throw new Error('Response Uguu ghalat hai');
          return String(url).replaceAll('\\/', '/');
        }
      }
    ];
  
    const failures = [];
    for (const attempt of attempts) {
      try {
        return await attempt.run();
      } catch (error) {
        const status = error?.response?.status;
        failures.push(`${attempt.name}: ${status ? `HTTP ${status}` : (error?.paigham || 'nakaam')}`);
        console.warn(`[QRCodeFile] Upload ${attempt.name} gagal:`, status || error?.message || error);
      }
    }
    throw new Error(`Sab server upload nakaam. ${failures.join(' | ')}`);
  }
  
  async function makeQrBuffer(url) {
    return await QRCode.toBuffer(url, {
      type: "png",
      errorCorrectionLevel: "H",
      margin: 4,
      width: SIZE,
      color: {
        dark: FOREGROUND,
        light: BACKGROUND
      }
    });
  }
  
  async function handler(m, { usedPrefix, prefix, command, sock, conn }) {
    const clientBot = sock || conn;
    const pfx = usedPrefix || prefix || '.';
  
    // Lein target paigham (sakta hai se paigham khud ke sath caption ya paigham jo direply)
    const target = m.quoted ? m.quoted : m;
  
    // Bedah structure paigham Baileys taur par mendalam ke liye mendeteksi media (Included viewOnce, forwarded, wagera)
    const rawMsg = target.message || target.msg || target;
    const innerMsg = 
      rawMsg.viewOnceMessage?.message || 
      rawMsg.viewOnceMessageV2?.message || 
      rawMsg.documentWithCaptionMessage?.message ||
      rawMsg.ephemeralMessage?.message ||
      rawMsg;
  
    const mediaObj = 
      innerMsg.imageMessage || 
      innerMsg.videoMessage || 
      innerMsg.audioMessage || 
      innerMsg.documentMessage || 
      innerMsg.stickerMessage ||
      rawMsg.imageMessage ||
      rawMsg.videoMessage ||
      rawMsg.audioMessage ||
      rawMsg.documentMessage ||
      rawMsg.stickerMessage;
  
    const mimeType = mediaObj?.mimetype || target.mimetype || '';
    const hasMedia = Boolean(mediaObj || target.mediaMessage || /image|video|audio|document|sticker/i.test(mimeType));
  
    if (!hasMedia) {
      return await m.reply(
        `*Format Ghalat!*\n\n` +
        `📌 *Use karne ka tareeqa:*\n` +
        `• Bhejein media ke sath caption \`${pfx}${command}\`\n` +
        `• Ya reply Photo/video/Document/paigham media kya pun ke sath command \`${pfx}${command}\``
      );
    }
  
    if (typeof m.react === 'function') await m.react('⏳');
  
    try {
      let mediaBuffer;
  
      // Koshish karein download karein use kar raha hai Function download default target/quoted/klien
      if (typeof target.download === 'function') {
        mediaBuffer = await target.download();
      } else if (typeof m.download === 'function') {
        mediaBuffer = await m.download();
      } else if (clientBot.downloadMediaMessage) {
        mediaBuffer = await clientBot.downloadMediaMessage(target);
      }
  
      if (!mediaBuffer && target.msg && typeof target.msg.download === 'function') {
        mediaBuffer = await target.msg.download();
      }
  
      if (!mediaBuffer) {
        throw new Error("Download karne mein nakami hui file media. Make sure karein aap mereply ya send kar raha hai file media jo valid.");
      }
  
      const ext = mime.extension(mimeType) || 'bin';
      const filename = `file_${Date.now()}.${ext}`;
  
      const uploadedUrl = await uploadFile(mediaBuffer, filename, mimeType || "application/octet-stream");
      const qrBuffer = await makeQrBuffer(uploadedUrl);
  
      let caption = `📲 *FILE UPLOADED TO QR CODE*\n────────────────────────────\n\n`;
      caption += `🔗 *URL File:* ${uploadedUrl}\n`;
      caption += `📁 *MIME Type:* ${mimeType || 'unknown'}\n\n`;
      caption += `────────────────────────────\n`;
      caption += `💡 *Note:* QR Code contains URL file jo uploaded. Period storage following kebijakan server upload jo kamyab istemal hota hai.`;
  
      await clientBot.sendMessage(
        m.chat,
        {
          image: qrBuffer,
          caption: caption
        },
        { quoted: m }
      );
  
      if (typeof m.react === 'function') await m.react('✅');
  
    } catch (error) {
      console.error('QRCodeFile Plugin Error:', error);
      if (typeof m.react === 'function') await m.react('❌');
      await m.reply('❌ *FAILED*\n\n> ' + (error.message || String(error)));
    }
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
