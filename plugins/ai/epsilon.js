// cr: Abdul MD
// ai/epsilon — ek file: metadata + code feature (gabungan se engine5/plugins/ai/epsilon.js)
const __hm = require("../../lib/adapter/e5.js")
const __meta = {
  "name": "epsilon",
  "command": [
    "epsilon",
    "epsilonai"
  ],
  "category": "ai",
  "desc": "Feature epsilon <topik>",
  "usage": ".epsilon <topik>",
  "limit": true
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/ai").split('\\').join('/')
module.exports = __hm.plugin("ai/epsilon", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/epsilon.js'
  const __hmExports = {};
  const handler = async (m, { sock, text, reply, usedPrefix, command }) => {
  	const botName = global.namaBot
  	const query = text || (m.quoted ? (m.quoted.text || m.quoted.caption) : '');
  
  	if (!query) {
  		return reply(
  			`📚 *EPSILON AI (ACADEMIC / RESEARCH)*\n\n` +
  			`Format:\n` +
  			`• \`${usedPrefix + command} <topik / unwan penelitian>\`\n` +
  			`• Ya reply karein paigham ke sath \`${usedPrefix + command}\`\n\n` +
  			`*Contoh:*\n` +
  			`• \`${usedPrefix + command} machine learning in cybersecurity\``
  		);
  	}
  
  	await sock.sendMessage(m.chat, { react: { text: '⏳', key: m.key } }).catch(() => null);
  
  	try {
  		const json = await global.fetchApi('faa', 'faa/epsilon-ai', {
  			text: query.trim()
  		});
  
  		if (!json?.status || !Array.isArray(json?.result) || !json.result.length) {
  			throw new Error(json?.message || 'Maujood nahi hai data jurnal/makalah jo found.');
  		}
  
  		const listHasil = json.result.slice(0, 5).map((v, i) => [
  			`📌 *${i + 1}. ${v.title || 'Untitled'}*`,
  			`✍️ *Writer:* ${v.authors || '-'}`,
  			`📅 *Saal:* ${v.year || '-'}`,
  			`🔗 *Link:* ${v.url || '-'}`,
  			'',
  			`📄 *Abstrak:*`,
  			`_${(v.abstract || 'Maujood nahi hai abstrak').slice(0, 300)}..._`
  		].join('\n')).join('\n\n─────────────────────────\n\n');
  
  		const response = [
  			`📚 *Nateeja PENELITIAN EPSILON AI*`,
  			`🔍 *Query:* ${query.trim()}`,
  			'─────────────────────────',
  			'',
  			listHasil,
  			'',
  			`© ${botName}`
  		].join('\n');
  
  		await reply(response);
  		await sock.sendMessage(m.chat, { react: { text: '✨', key: m.key } }).catch(() => null);
  
  	} catch (e) {
  		console.error('[EPSILON AI ERROR]:', e.response?.data || e.message || e);
  		await sock.sendMessage(m.chat, { react: { text: '❌', key: m.key } }).catch(() => null);
  		return reply(`❌ Nakaam fetch kar raha hai referensi ilmiah se Epsilon AI: ${e.response?.data?.message || e.message || e}`);
  	}
  };
  
  handler.help = ['epsilon <topik>', 'epsilonai <topik>'];
  handler.tags = ['ai', 'tools'];
  handler.command = ['epsilon', 'epsilonai'];
  handler.limit = true;
  
  const __hmDefault = handler;
  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  return __hmExports
})
