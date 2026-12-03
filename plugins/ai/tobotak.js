// cr: Abdul MD
// ai-image/tobotak — ek file: metadata + code feature (gabungan se engine5/plugins/ai-image/tobotak.js)
const __hm = require("../../lib/adapter/e5.js")
const __meta = {
  "name": "tobotak",
  "command": [
    "tobotak"
  ],
  "category": "ai",
  "desc": "Feature tobotak (reply Image)",
  "usage": ".tobotak (reply Image)",
  "limit": true
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/ai-image").split('\\').join('/')
module.exports = __hm.plugin("ai-image/tobotak", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/tobotak.js'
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
  
  const PROMPT_BOTAK = "Transform the person in the image to appear completely bald, keeping their facial structure, expression, and skin tone natural and unchanged. The bald effect should look realistic with proper lighting and shading on the scalp. Do not modify the face — only remove all visible hair.";
  
  const handler = async (m, { sock, qmsg, mime, reply, usedPrefix, command }) => {
    if (!/^image\//.test(mime || '')) {
      return reply(`❌ Reply ya bhejein tasveer ke sath command *${usedPrefix + command}*`);
    }
  
    await sock.sendMessage(m.chat, { react: { text: '🪮', key: m.key } }).catch(() => null);
  
    try {
      const buffer = await qmsg.download().catch(() => null);
      if (!buffer) return reply('❌ Nakaam download kar raha tasveer!');
  
      const uguuUrl = await uploadUguu(buffer, `${command}-${Date.now()}.jpg`);
      if (!uguuUrl) return reply('❌ Nakaam uploading tasveer server par Uguu!');
  
      const apiUrl = `https://api-faa.my.id/faa/editfoto?url=${encodeURIComponent(uguuUrl)}&prompt=${encodeURIComponent(PROMPT_BOTAK)}`;
      const response = await axios.get(apiUrl, { responseType: 'arraybuffer', timeout: 60000 });
      const resultBuffer = Buffer.from(response.data);
  
      await sock.sendMessage(m.chat, { image: resultBuffer, caption: '🧑‍🦲 *kamyab*' }, { quoted: m });
      await sock.sendMessage(m.chat, { react: { text: '✅', key: m.key } }).catch(() => null);
  
    } catch (e) {
      console.error('[TOBOTAK ERROR]:', e);
      await sock.sendMessage(m.chat, { react: { text: '❌', key: m.key } }).catch(() => null);
      reply('❌ Error: ' + (e.message || e));
    }
  };
  
  handler.help = ['tobotak (reply gambar)'];
  handler.tags = ['maker', 'ai'];
  handler.command = ['tobotak'];
  handler.limit = true;
  
  const __hmDefault = handler;
  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  return __hmExports
})
