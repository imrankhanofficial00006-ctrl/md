// cr: Abdul MD
// ai-image/topanda — ek file: metadata + code feature (gabungan se engine5/plugins/ai-image/topanda.js)
const __hm = require("../../lib/adapter/e5.js")
const __meta = {
  "name": "topanda",
  "command": [
    "topanda"
  ],
  "category": "ai",
  "desc": "Feature topanda (reply Photo)",
  "usage": ".topanda (reply Photo)",
  "limit": true
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/ai-image").split('\\').join('/')
module.exports = __hm.plugin("ai-image/topanda", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/topanda.js'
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
  
  const PROMPT = 'transform into cute panda hoodie or panda martial artist, bamboo forest background, cute and soft style, while keeping the same original face';
  
  const handler = async (m, { sock, qmsg, mime, reply, usedPrefix, command }) => {
    if (!/^image\//.test(mime || '')) return reply(`❌ Reply/bhejein tasveer ke sath caption *${usedPrefix + command}*`);
    await sock.sendMessage(m.chat, { react: { text: '🐼', key: m.key } }).catch(() => null);
  
    try {
      const buffer = await qmsg.download().catch(() => null);
      if (!buffer) return reply('❌ Nakaam download kar raha tasveer!');
  
      const uguuUrl = await uploadUguu(buffer, `${command}-${Date.now()}.jpg`);
      if (!uguuUrl) return reply('❌ Nakaam upload tasveer ke Uguu!');
  
      const apiUrl = `https://api-faa.my.id/faa/editfoto?url=${encodeURIComponent(uguuUrl)}&prompt=${encodeURIComponent(PROMPT)}`;
      const response = await axios.get(apiUrl, { responseType: 'arraybuffer', timeout: 60000 });
  
      await sock.sendMessage(m.chat, { image: Buffer.from(response.data), caption: '✅ Done' }, { quoted: m });
      await sock.sendMessage(m.chat, { react: { text: '✅', key: m.key } }).catch(() => null);
    } catch (e) {
      console.error(`[${command.toUpperCase()} ERROR]:`, e);
      await sock.sendMessage(m.chat, { react: { text: '❌', key: m.key } }).catch(() => null);
      reply('❌ Process karne mein nakami hui tasveer par API Edit Photo!');
    }
  };
  
  handler.help = ['topanda (reply foto)'];
  handler.tags = ['maker', 'ai'];
  handler.command = ['topanda'];
  handler.limit = true;
  
  const __hmDefault = handler;
  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  return __hmExports
})
