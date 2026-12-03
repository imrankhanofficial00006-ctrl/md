// cr: Abdul MD
// ai-image/tosatan — ek file: metadata + code feature (gabungan se engine5/plugins/ai-image/tosatan.js)
const __hm = require("../../lib/adapter/e5.js")
const __meta = {
  "name": "tosatan",
  "command": [
    "tosatan"
  ],
  "category": "ai",
  "desc": "Feature tosatan (reply Image)",
  "usage": ".tosatan (reply Image)",
  "limit": true
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/ai-image").split('\\').join('/')
module.exports = __hm.plugin("ai-image/tosatan", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/tosatan.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const axios = __hmDef(require("axios"));
  const FormData = __hmDef(require("form-data"));
  
  async function uploadUguu(buffer, filename = 'image.jpg') {
    const form = new FormData();
    form.append('files[]', buffer, { filename, contentType: 'image/jpeg' });
    const { data } = await axios.post('https://uguu.se/upload', form, { headers: { ...form.getHeaders() } });
    return data?.files?.[0]?.url || null;
  }
  
  const handler = async (m, { sock, qmsg, mime, reply, usedPrefix, command }) => {
    if (!/^image\//.test(mime || '')) {
      return reply(`❌ Reply ya bhejein tasveer ke sath command *${usedPrefix + command}*`);
    }
  
    await sock.sendMessage(m.chat, { react: { text: '🕒', key: m.key } }).catch(() => null);
  
    try {
      const buffer = await qmsg.download().catch(() => null);
      if (!buffer) return reply('❌ Nakaam download kar raha tasveer!');
  
      const uguuUrl = await uploadUguu(buffer, `${command}-${Date.now()}.jpg`);
      if (!uguuUrl) return reply('❌ Nakaam uploading tasveer ke Uguu!');
  
      const apiUrl = `https://api-faa.my.id/faa/tosatan?url=${encodeURIComponent(uguuUrl)}`;
      const response = await axios.get(apiUrl, { responseType: 'arraybuffer', timeout: 60000 });
      const resultBuffer = Buffer.from(response.data);
  
      await sock.sendMessage(m.chat, { image: resultBuffer, caption: '✅ Done' }, { quoted: m });
      await sock.sendMessage(m.chat, { react: { text: '✅', key: m.key } }).catch(() => null);
  
    } catch (e) {
      console.error('[TOSATAN ERROR]:', e);
      await sock.sendMessage(m.chat, { react: { text: '❌', key: m.key } }).catch(() => null);
      reply('❌ Process karne mein nakami hui tasveer!');
    }
  };
  
  handler.help = ['tosatan (reply gambar)'];
  handler.tags = ['maker'];
  handler.command = ['tosatan'];
  handler.limit = true;
  
  const __hmDefault = handler;
  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  return __hmExports
})
