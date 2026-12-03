// cr: Abdul MD
// ai/powerbrain — ek file: metadata + code feature (gabungan se engine5/plugins/ai/powerbrain.js)
const __hm = require("../../lib/adapter/e5.js")
const __meta = {
  "name": "powerbrain",
  "command": [
    "powerbrain",
    "powerbrainai"
  ],
  "category": "ai",
  "desc": "Feature powerbrain <pertanyaan>",
  "usage": ".powerbrain <pertanyaan>",
  "limit": true
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/ai").split('\\').join('/')
module.exports = __hm.plugin("ai/powerbrain", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/powerbrain.js'
  const __hmExports = {};
  const handler = async (m, { sock, text, reply, usedPrefix, command }) => {
  	const botName = global.namaBot
  	const query = text || (m.quoted ? (m.quoted.text || m.quoted.caption) : '');
  
  	if (!query) {
  		return reply(
  			`🧠 *POWERBRAIN AI ASSISTANT*\n\n` +
  			`Format:\n` +
  			`• \`${usedPrefix + command} <sawal / prompt>\`\n` +
  			`• Ya reply karein paigham ke sath \`${usedPrefix + command}\`\n\n` +
  			`*Contoh:*\n` +
  			`• \`${usedPrefix + command} Kaun Abdul MD\``
  		);
  	}
  
  	await sock.sendMessage(m.chat, { react: { text: '⏳', key: m.key } }).catch(() => null);
  
  	try {
  		const json = await global.fetchApi('faa', 'faa/powerbrain-ai', {
  			text: query.trim()
  		});
  
  		if (!json?.status || !json?.result) {
  			throw new Error(json?.message || 'Server PowerBrain AI nahi de raha hai respon valid.');
  		}
  
  		const resultText = (json.result || '').toString().trim();
  		if (!resultText) {
  			throw new Error('Jawab se PowerBrain AI khali.');
  		}
  
  		await reply(`${resultText}\n\n© ${botName}`);
  		await sock.sendMessage(m.chat, { react: { text: '✨', key: m.key } }).catch(() => null);
  
  	} catch (e) {
  		console.error('[POWERBRAIN ERROR]:', e.response?.data || e.message || e);
  		await sock.sendMessage(m.chat, { react: { text: '❌', key: m.key } }).catch(() => null);
  		return reply(`❌ Nakaam fetch kar raha hai jawab se PowerBrain AI: ${e.response?.data?.message || e.message || e}`);
  	}
  };
  
  handler.help = ['powerbrain <pertanyaan>', 'powerbrainai <pertanyaan>'];
  handler.tags = ['ai'];
  handler.command = ['powerbrain', 'powerbrainai'];
  handler.limit = true;
  
  const __hmDefault = handler;
  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  return __hmExports
})
