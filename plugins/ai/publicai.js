// cr: Abdul MD
// ai/publicai — ek file: metadata + code feature (gabungan se engine5/plugins/ai/publicai.js)
const __hm = require("../../lib/adapter/e5.js")
const __meta = {
  "name": "publicai",
  "command": [
    "publicai"
  ],
  "category": "ai",
  "desc": "Feature publicai <pertanyaan>",
  "usage": ".publicai <pertanyaan>",
  "limit": true
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/ai").split('\\').join('/')
module.exports = __hm.plugin("ai/publicai", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/publicai.js'
  const __hmExports = {};
  const handler = async (m, { sock, text, reply, usedPrefix, command }) => {
  	const botName = global.namaBot
  	const query = text || (m.quoted ? (m.quoted.text || m.quoted.caption) : '');
  
  	if (!query) {
  		return reply(
  			`🌐 *PUBLIC AI ASSISTANT*\n\n` +
  			`Format:\n` +
  			`• \`${usedPrefix + command} <sawal / prompt>\`\n` +
  			`• Ya reply karein paigham ke sath \`${usedPrefix + command}\`\n\n` +
  			`*Contoh:*\n` +
  			`• \`${usedPrefix + command} Explain karein kya wo kecerdasan buatan\``
  		);
  	}
  
  	await sock.sendMessage(m.chat, { react: { text: '⏳', key: m.key } }).catch(() => null);
  
  	try {
  		const json = await global.fetchApi('faa', 'faa/publicai', {
  			text: query.trim()
  		});
  
  		if (!json?.status || !json?.result) {
  			throw new Error(json?.message || 'Server Public AI nahi de raha hai respon valid.');
  		}
  
  		const resultText = (json.result || '').toString().trim();
  		if (!resultText) {
  			throw new Error('Jawab se Public AI khali.');
  		}
  
  		await reply(`${resultText}\n\n© ${botName}`);
  		await sock.sendMessage(m.chat, { react: { text: '✨', key: m.key } }).catch(() => null);
  
  	} catch (e) {
  		console.error('[PUBLIC AI ERROR]:', e.response?.data || e.message || e);
  		await sock.sendMessage(m.chat, { react: { text: '❌', key: m.key } }).catch(() => null);
  		return reply(`❌ Nakaam fetch kar raha hai respon se Public AI: ${e.response?.data?.message || e.message || e}`);
  	}
  };
  
  handler.help = ['publicai <pertanyaan>'];
  handler.tags = ['ai'];
  handler.command = ['publicai'];
  handler.limit = true;
  
  const __hmDefault = handler;
  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  return __hmExports
})
