// cr: Abdul MD
// maker/pakustadz — ek file: metadata + code feature (gabungan se engine5/plugins/maker/pakustadz.js)
const __hm = require("../../lib/adapter/e5.js")
const __meta = {
  "name": "pakustadz",
  "command": [
    "pakustadz",
    "ustadz",
    "ustad"
  ],
  "category": "image",
  "desc": "Feature pakustadz",
  "usage": ".pakustadz",
  "limit": true
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/maker").split('\\').join('/')
module.exports = __hm.plugin("maker/pakustadz", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/pakustadz.js'
  const __hmExports = {};
  const handler = async (m, { sock, text, prefix, command, reply }) => {
  	const pfx = prefix || '.';
  	const query = text || m.quoted?.text || '';
  
  	if (!query) {
  		return reply(`Istemal karein format:\n*${pfx}${command} <sawal/text>*\n\nMisaal:\n*${pfx}${command} Kya hukumnya Menikahi cwe Bondol?*`);
  	}
  
  	await sock.sendMessage(m.chat, { react: { text: '⏳', key: m.key } }).catch(() => null);
  
  	try {
  		const buffer = await global.fetchApi('kyzz', '/api/canvas/pak-ustadz', {
  			text: query.trim()
  		}, {
  			responseType: 'arraybuffer'
  		});
  
  		if (!buffer || buffer.length === 0) {
  			await sock.sendMessage(m.chat, { react: { text: '❌', key: m.key } }).catch(() => null);
  			return reply('❌ Nakaam bana raha tasveer Pak Ustadz.');
  		}
  
  		await sock.sendMessage(m.chat, { react: { text: '✨', key: m.key } }).catch(() => null);
  
  		return await sock.sendMessage(m.chat, {
  			image: Buffer.from(buffer),
  			caption: `👳‍♂️ *PAK USTADZ JAWAB DIYA*\n\n❓ *Ask:* ${query.trim()}`
  		}, { quoted: m });
  
  	} catch (err) {
  		console.error('[PAK USTADZ ERROR]:', err);
  		await sock.sendMessage(m.chat, { react: { text: '❌', key: m.key } }).catch(() => null);
  		return reply('❌ Koi error aa gaya hai waqt processing Pak Ustadz!');
  	}
  };
  
  handler.help = ['pakustadz'];
  handler.tags = ['maker'];
  handler.command = ['pakustadz', 'ustadz', 'ustad'];
  handler.limit = true;
  
  const __hmDefault = handler;
  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  return __hmExports
})
