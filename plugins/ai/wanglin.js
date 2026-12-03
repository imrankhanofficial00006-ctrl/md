// cr: Abdul MD
// ai/wanglin — ek file: metadata + code feature (gabungan se engine5/plugins/ai/wanglin.js)
const __hm = require("../../lib/adapter/e5.js")
const __meta = {
  "name": "wanglin",
  "command": [
    "wanglin",
    "renegade"
  ],
  "category": "ai",
  "desc": "Feature wanglin <pertanyaan>",
  "usage": ".wanglin <pertanyaan>",
  "limit": true
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/ai").split('\\').join('/')
module.exports = __hm.plugin("ai/wanglin", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/wanglin.js'
  const __hmExports = {};
  const handler = async (m, { sock, text, reply, usedPrefix, command }) => {
  	const botName = global.namaBot
  	const query = text || (m.quoted ? (m.quoted.text || m.quoted.caption) : '');
  
  	if (!query) {
  		return reply(
  			`🔮 *WANG LIN (RENEGADE IMMORTAL)*\n\n` +
  			`Format:\n` +
  			`• \`${usedPrefix + command} <paigham / sawal>\`\n` +
  			`• Ya reply karein paigham ke sath \`${usedPrefix + command}\`\n\n` +
  			`*Contoh:*\n` +
  			`• \`${usedPrefix + command} Kaun khud asal mein?\``
  		);
  	}
  
  	await sock.sendMessage(m.chat, { react: { text: '⏳', key: m.key } }).catch(() => null);
  
  	try {
  		const session = m.sender ? m.sender.split('@')[0] : 'session';
  		const json = await global.fetchApi('kyzz', 'api/ai/wanglin', {
  			message: query.trim(),
  			session
  		});
  
  		const replyText = json?.result?.reply || json?.result?.message || (typeof json?.result === 'string' ? json.result : null);
  
  		if (!json?.status || !replyText) {
  			throw new Error(json?.message || 'Process karne mein error aa gaya respon se server Wang Lin AI.');
  		}
  
  		const caption = [
  			'🔮 *Wang Lin:*',
  			'',
  			replyText.trim(),
  			'',
  			`© ${botName}`
  		].join('\n');
  
  		await reply(caption);
  		await sock.sendMessage(m.chat, { react: { text: '✨', key: m.key } }).catch(() => null);
  
  	} catch (e) {
  		console.error('[WANGLIN AI ERROR]:', e.response?.data || e.message || e);
  		await sock.sendMessage(m.chat, { react: { text: '❌', key: m.key } }).catch(() => null);
  		return reply(`❌ Nakaam berkomunikasi ke sath Wang Lin: ${e.response?.data?.message || e.message || e}`);
  	}
  };
  
  handler.help = ['wanglin <pertanyaan>', 'renegade <pertanyaan>'];
  handler.tags = ['ai'];
  handler.command = ['wanglin', 'renegade'];
  handler.limit = true;
  
  const __hmDefault = handler;
  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  return __hmExports
})
