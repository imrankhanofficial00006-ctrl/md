// cr: Abdul MD
// maker/reminder — ek file: metadata + code feature (gabungan se engine5/plugins/maker/reminder.js)
const __hm = require("../../lib/adapter/e5.js")
const __meta = {
  "name": "reminder",
  "command": [
    "reminder"
  ],
  "category": "image",
  "desc": "Feature reminder",
  "usage": ".reminder",
  "limit": true
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/maker").split('\\').join('/')
module.exports = __hm.plugin("maker/reminder", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/reminder.js'
  const __hmExports = {};
  const handler = async (m, { text, prefix, command, sock, reply }) => {
  	const pfx = prefix || '.';
  
  	if (!text) {
  		return reply(
  			`*Misaal:*\n\`${pfx + command} test|Abdul MD\``
  		);
  	}
  
  	const [msg, author = global.namaOwner || m.pushName] = text.split('|');
  
  	await sock.sendMessage(m.chat, { react: { text: '⏳', key: m.key } }).catch(() => null);
  
  	try {
  		const buffer = await global.fetchApi('kyzz', '/api/canvas/reminder', {
  			text: msg.trim(),
  			author: author.trim()
  		}, {
  			responseType: 'arraybuffer'
  		});
  
  		await sock.sendMessage(m.chat, { react: { text: '✨', key: m.key } }).catch(() => null);
  
  		return await sock.sendMessage(m.chat, {
  			image: Buffer.from(buffer),
  			caption: `📌 *REMINDER*\n\n📝 "${msg.trim()}"\n👤 — *${author.trim()}*`
  		}, { quoted: m });
  
  	} catch (e) {
  		console.error('[REMINDER ERROR]:', e);
  		await sock.sendMessage(m.chat, { react: { text: '❌', key: m.key } }).catch(() => null);
  		return reply('❌ Nakaam bana raha reminder.');
  	}
  };
  
  handler.help = ['reminder'];
  handler.tags = ['maker'];
  handler.command = ['reminder'];
  handler.limit = true;
  
  const __hmDefault = handler;
  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  return __hmExports
})
