// cr: Abdul MD
// ai/airealtime — ek file: metadata + code feature (gabungan se engine5/plugins/ai/airealtime.js)
const __hm = require("../../lib/adapter/e5.js")
const __meta = {
  "name": "airealtime",
  "command": [
    "airealtime",
    "aireal",
    "airealt"
  ],
  "category": "ai",
  "desc": "Feature airealtime <pertanyaan>",
  "usage": ".airealtime <pertanyaan>",
  "limit": true
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/ai").split('\\').join('/')
module.exports = __hm.plugin("ai/airealtime", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/airealtime.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const axios = __hmDef(require("axios"));
  
  const handler = async (m, { sock, text, reply, usedPrefix, command }) => {
  	const botName = global.namaBot;
  	const query = text || (m.quoted ? (m.quoted.text || m.quoted.caption) : '');
  
  	if (!query) {
  		return reply(
  			`⚡ *REALTIME AI ASSISTANT*\n\n` +
  			`Format:\n` +
  			`• \`${usedPrefix + command} <sawal / prompt>\`\n` +
  			`• Ya reply karein paigham ke sath \`${usedPrefix + command}\`\n\n` +
  			`*Contoh:*\n` +
  			`• \`${usedPrefix + command} Kaun President indonesia abhi?\``
  		);
  	}
  
  	await sock.sendMessage(m.chat, { react: { text: '⏳', key: m.key } }).catch(() => null);
  
  	try {
  		const json = await global.fetchApi('faa', 'faa/ai-realtime', {
  			text: query.trim()
  		});
  
  		if (!json?.status || !json?.result) {
  			throw new Error(json?.message || 'Server AI Realtime nahi returning respon valid.');
  		}
  
  		const resultText = (json.result || '').toString().trim();
  		if (!resultText) {
  			throw new Error('Jawab se AI Realtime khali.');
  		}
  
  		await reply(`${resultText}\n\n© ${botName}`);
  		await sock.sendMessage(m.chat, { react: { text: '✨', key: m.key } }).catch(() => null);
  
  	} catch (e) {
  		console.error('[AI REALTIME ERROR]:', e.response?.data || e.message || e);
  		await sock.sendMessage(m.chat, { react: { text: '❌', key: m.key } }).catch(() => null);
  		return reply(`❌ Nakaam fetch kar raha hai jawab se Realtime AI: ${e.response?.data?.message || e.message || e}`);
  	}
  };
  
  handler.help = ['airealtime <pertanyaan>', 'aireal <pertanyaan>'];
  handler.tags = ['ai'];
  handler.command = ['airealtime', 'aireal', 'airealt'];
  handler.limit = true;
  
  const __hmDefault = handler;
  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  return __hmExports
})
