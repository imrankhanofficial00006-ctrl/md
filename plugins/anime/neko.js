// cr: Abdul MD
// anime/neko — ek file: metadata + code feature (gabungan se engine5/plugins/anime/neko.js)
const __hm = require("../../lib/adapter/e5.js")
const __meta = {
  "name": "neko",
  "command": [
    "neko"
  ],
  "category": "anime",
  "desc": "Command neko",
  "usage": "",
  "limit": true
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/anime").split('\\').join('/')
module.exports = __hm.plugin("anime/neko", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/neko.js'
  const __hmExports = {};
  const handler = async (m, { sock }) => {
  	await sock.sendMessage(m.chat, { react: { text: '⏳', key: m.key } }).catch(() => null);
  
  	try {
  		const buffer = await global.fetchApi('kyzz', '/api/image/neko', {}, {
  			responseType: 'arraybuffer',
  			headers: {
  				'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)'
  			}
  		});
  
  		await sock.sendMessage(m.chat, { react: { text: '🐱', key: m.key } }).catch(() => null);
  
  		const caption = `🐱 *NEKO*\n\n© ${global.namaBot}`;
  
  		return await sock.sendMessage(m.chat, {
  			image: Buffer.from(buffer),
  			caption: caption
  		}, { quoted: m });
  
  	} catch (e) {
  		console.error('[NEKO ERROR]:', e.message);
  		await sock.sendMessage(m.chat, { react: { text: '❌', key: m.key } }).catch(() => null);
  		return m.reply('❌ Nakaam fetch kar raha hai tasveer Neko.');
  	}
  };
  
  handler.command = ['neko'];
  handler.limit = true;
  
  const __hmDefault = handler;
  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  return __hmExports
})
