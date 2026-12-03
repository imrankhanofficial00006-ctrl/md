// cr: Abdul MD
// ai-image/aiedit — ek file: metadata + code feature (gabungan se engine5/plugins/ai-image/aiedit.js)
const __hm = require("../../lib/adapter/e5.js")
const __meta = {
  "name": "aiedit",
  "command": [
    "aiedit"
  ],
  "category": "ai",
  "desc": "Feature aiedit <prompt>",
  "usage": ".aiedit <prompt>",
  "limit": true
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/ai-image").split('\\').join('/')
module.exports = __hm.plugin("ai-image/aiedit", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/aiedit.js'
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
  
  const handler = async (m, { sock, qmsg, mime, text, reply, usedPrefix, command }) => {
    if (!/^image\//.test(mime || '')) {
      return reply(`❌ Reply ke *tasveer* ya bhejein tasveer ke sath caption *${usedPrefix + command} [prompt]*`);
    }
    if (!text) {
      return reply(`📝 Daalein prompt baad command.\n\nMisaal:\n${usedPrefix + command} tabdeel karein toh gaya cyberpunk ke sath latar neon Blue`);
    }
  
    await sock.sendMessage(m.chat, { react: { text: '🪄', key: m.key } }).catch(() => null);
  
    try {
      const buffer = await qmsg.download().catch(() => null);
      if (!buffer) return reply('❌ Nakaam download kar raha tasveer!');
  
      const uguuUrl = await uploadUguu(buffer, `aiedit-${Date.now()}.jpg`);
      if (!uguuUrl) return reply('❌ Nakaam uploading tasveer server par!');
  
      const apiUrl = `https://api-faa.my.id/faa/editfoto?url=${encodeURIComponent(uguuUrl)}&prompt=${encodeURIComponent(text.trim())}`;
      const response = await axios.get(apiUrl, { responseType: 'arraybuffer', timeout: 60000 });
      const resultBuffer = Buffer.from(response.data);
  
      await sock.sendMessage(m.chat, { image: resultBuffer, caption: '✨ *kamyab*' }, { quoted: m });
      await sock.sendMessage(m.chat, { react: { text: '✅', key: m.key } }).catch(() => null);
  
    } catch (e) {
      console.error('[AIEDIT ERROR]:', e);
      await sock.sendMessage(m.chat, { react: { text: '❌', key: m.key } }).catch(() => null);
      reply('❌ Error: ' + (e.message || e));
    }
  };
  
  handler.help = ['aiedit <prompt>'];
  handler.tags = ['maker', 'ai'];
  handler.command = ['aiedit'];
  handler.limit = true;
  
  const __hmDefault = handler;
  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  return __hmExports
})
