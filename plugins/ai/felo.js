// cr: Abdul MD
// ai/felo — ek file: metadata + code feature (gabungan se engine5/plugins/ai/felo.js)
const __hm = require("../../lib/adapter/e5.js")
const __meta = {
  "name": "felo",
  "command": [
    "felo",
    "feloai"
  ],
  "category": "ai",
  "desc": "Feature felo <pertanyaan>",
  "usage": ".felo <pertanyaan>",
  "limit": true
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/ai").split('\\').join('/')
module.exports = __hm.plugin("ai/felo", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/felo.js'
  const __hmExports = {};
  const handler = async (m, { sock, text, reply, usedPrefix, command }) => {
  	const botName = global.namaBot
  	const query = text || (m.quoted ? (m.quoted.text || m.quoted.caption) : '');
  
  	if (!query) {
  		return reply(
  			`🔍 *FELO AI Talash ASSISTANT*\n\n` +
  			`Format:\n` +
  			`• \`${usedPrefix + command} <sawal / topik talash>\`\n` +
  			`• Ya reply karein paigham ke sath \`${usedPrefix + command}\`\n\n` +
  			`*Contoh:*\n` +
  			`• \`${usedPrefix + command} Kya wo bot wa\``
  		);
  	}
  
  	await sock.sendMessage(m.chat, { react: { text: '⏳', key: m.key } }).catch(() => null);
  
  	try {
  		const json = await global.fetchApi('faa', 'faa/feloai', {
  			text: query.trim()
  		});
  
  		if (!json?.status || !json?.result) {
  			throw new Error(json?.message || 'Failed hasil kar raha hai respon se server Felo AI.');
  		}
  
  		let hasil = (json.result || '').toString().trim();
  		if (!hasil) {
  			throw new Error('Jawab Felo AI khali.');
  		}
  
  		if (Array.isArray(json.sources) && json.sources.length > 0) {
  			const sumber = json.sources
  				.slice(0, 5)
  				.map((v, i) => `${i + 1}. *${v.title || 'Source'}*\n🔗 ${v.url}`)
  				.join('\n\n');
  
  			hasil += `\n\n📚 *Source Referensi:*\n${sumber}`;
  		}
  
  		await reply(`${hasil}\n\n© ${botName}`);
  		await sock.sendMessage(m.chat, { react: { text: '✨', key: m.key } }).catch(() => null);
  
  	} catch (e) {
  		console.error('[FELO AI ERROR]:', e.response?.data || e.message || e);
  		await sock.sendMessage(m.chat, { react: { text: '❌', key: m.key } }).catch(() => null);
  		return reply(`❌ Nakaam fetch kar raha hai data se Felo AI: ${e.response?.data?.message || e.message || e}`);
  	}
  };
  
  handler.help = ['felo <pertanyaan>', 'feloai <pertanyaan>'];
  handler.tags = ['ai', 'search'];
  handler.command = ['felo', 'feloai'];
  handler.limit = true;
  
  const __hmDefault = handler;
  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  return __hmExports
})
