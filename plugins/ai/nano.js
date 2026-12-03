// cr: Abdul MD
// ai-image/nano — ek file: metadata + code feature (gabungan se engine5/plugins/ai-image/nano.js)
const __hm = require("../../lib/adapter/e5.js")
const __meta = {
  "name": "nano",
  "command": [
    "nano",
    "nanobanana"
  ],
  "category": "ai",
  "desc": "Feature nano <prompt>",
  "usage": ".nano <prompt>",
  "limit": true
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/ai-image").split('\\').join('/')
module.exports = __hm.plugin("ai-image/nano", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/nano.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const FormData = __hmDef(require("form-data"));
  const axios = __hmDef(require("axios"));
  
  async function uploadToUguu(buffer) {
    const form = new FormData();
    form.append('files[]', buffer, {
      filename: `upload_${Date.now()}.jpg`,
      contentType: 'image/jpeg'
    });
  
    const { data } = await axios.post('https://uguu.se/upload', form, {
      headers: { ...form.getHeaders() }
    });
  
    if (!data?.files?.[0]?.url) throw new Error('Nakaam uploading tasveer ke Uguu.');
    return data.files[0].url;
  }
  
  const handler = async (m, { sock, qmsg, mime, text, usedPrefix, command, reply }) => {
    const isImage = /image\/(png|jpe?g|webp)/.test(mime || '');
  
    if (!isImage) {
      return reply(`*Format Ghalat!*\n\nReply/bhejein tasveer phir type karein:\n*Misaal:* ${usedPrefix + command} Tabdeel karein toh muskurana`);
    }
  
    if (!text) {
      return reply(`*Text Prompt Khali!*\n\n*Misaal:* ${usedPrefix + command} Tabdeel karein toh muskurana`);
    }
  
    await sock.sendMessage(m.chat, { react: { text: '✨', key: m.key } }).catch(() => null);
  
    try {
      const media = await qmsg.download().catch(() => null);
      if (!media) throw new Error('Download karne mein nakami hui tasveer.');
  
      const urlGambar = await uploadToUguu(media);
  
      // Lein seedha binary buffer se endpoint FAA Nano Banana
      const apiUrl = `https://api-faa.my.id/faa/nano-banana?url=${encodeURIComponent(urlGambar)}&prompt=${encodeURIComponent(text.trim())}`;
      const res = await axios.get(apiUrl, {
        responseType: 'arraybuffer',
        timeout: 60000
      });
  
      const resultBuffer = Buffer.from(res.data);
  
      await sock.sendMessage(
        m.chat,
        {
          image: resultBuffer,
          caption: `✨ *Prompt:* ${text.trim()}`,
          contextInfo: {
            isForwarded: true,
            forwardingScore: 9999,
            forwardedNewsletterMessageInfo: {
              newsletterName: global.namech || "Abdul MD Channel",
              newsletterJid: global.idch || "120363424132521336@newsletter"
            }
          }
        },
        { quoted: m }
      );
  
      await sock.sendMessage(m.chat, { react: { text: '✅', key: m.key } }).catch(() => null);
  
    } catch (e) {
      console.error('[NANOBANANA ERROR]:', e);
      await sock.sendMessage(m.chat, { react: { text: '❌', key: m.key } }).catch(() => null);
      reply(`❌ Nakaam mengedit tasveer: ${e.response?.data?.message || e.message || e}`);
    }
  };
  
  handler.help = ['nano <prompt>', 'nanobanana <prompt>'];
  handler.tags = ['ai', 'maker'];
  handler.command = ['nano', 'nanobanana'];
  handler.limit = true;
  
  const __hmDefault = handler;
  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  return __hmExports
})
