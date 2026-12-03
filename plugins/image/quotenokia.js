// cr: Abdul MD
// maker/quotenokia — ek file: metadata + code feature (gabungan se engine5/plugins/maker/quotenokia.js)
const __hm = require("../../lib/adapter/e5.js")
const __meta = {
  "name": "quotenokia",
  "command": [
    "quotenokia",
    "qnokia"
  ],
  "category": "image",
  "desc": "Feature quotenokia",
  "usage": ".quotenokia",
  "limit": true
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/maker").split('\\').join('/')
module.exports = __hm.plugin("maker/quotenokia", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/quotenokia.js'
  const __hmExports = {};
  const handler = async (m, { text, prefix, command, sock, reply }) => {
  	const pfx = prefix || '.';
  
  	if (!text) {
  		return reply(
  			`*Misaal:*\n\`${pfx + command} Salam World|Abdul MD\``
  		);
  	}
  
  	const [message, sender = global.namaOwner || m.pushName] = text.split('|');
  
  	await sock.sendMessage(m.chat, { react: { text: '⏳', key: m.key } }).catch(() => null);
  
  	try {
  		const buffer = await global.fetchApi('kyzz', '/api/canvas/quote-nokia', {
  			message: message.trim(),
  			sender: sender.trim()
  		}, {
  			responseType: 'arraybuffer'
  		});
  
  		await sock.sendMessage(m.chat, { react: { text: '✨', key: m.key } }).catch(() => null);
  
  		return await sock.sendMessage(m.chat, {
  			image: Buffer.from(buffer),
  			mimetype: 'image/png',
  			caption: `📱 *QUOTE NOKIA*\n\n💬 "${message.trim()}"\n👤 — *${sender.trim()}*`
  		}, { quoted: m });
  
  	} catch (e) {
  		console.error('[QUOTE NOKIA ERROR]:', e);
  		await sock.sendMessage(m.chat, { react: { text: '❌', key: m.key } }).catch(() => null);
  		return reply('❌ Nakaam bana raha Quote Nokia.');
  	}
  };
  
  handler.help = ['quotenokia'];
  handler.tags = ['maker'];
  handler.command = ['quotenokia', 'qnokia'];
  handler.limit = true;
  
  const __hmDefault = handler;
  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  return __hmExports
})
