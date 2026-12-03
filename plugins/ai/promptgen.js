// cr: Abdul MD
// ai/promptgen — ek file: metadata + code feature (gabungan se engine5/plugins/ai/promptgen.js)
const __hm = require("../../lib/adapter/e5.js")
const __meta = {
  "name": "promptgen",
  "command": [
    "promptgen",
    "promptai",
    "genprompt",
    "prompt"
  ],
  "category": "ai",
  "desc": "Feature promptgen <deskripsi>",
  "usage": ".promptgen <deskripsi>",
  "limit": true
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/ai").split('\\').join('/')
module.exports = __hm.plugin("ai/promptgen", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/promptgen.js'
  const __hmExports = {};
  const handler = async (m, { sock, text, reply, usedPrefix, command }) => {
  	const botName = global.namaBot
  	const query = text || (m.quoted ? (m.quoted.text || m.quoted.caption) : '');
  
  	if (!query) {
  		return reply(
  			`🎨 *AI PROMPT GENERATOR*\n\n` +
  			`Format:\n` +
  			`• \`${usedPrefix + command} <tafseel ide / konsep>\`\n` +
  			`• Ya reply karein paigham ke sath \`${usedPrefix + command}\`\n\n` +
  			`*Contoh:*\n` +
  			`• \`${usedPrefix + command} tasveer Dragon mein back Mountain es aesthetic 8k\``
  		);
  	}
  
  	await sock.sendMessage(m.chat, { react: { text: '⏳', key: m.key } }).catch(() => null);
  
  	try {
  		const json = await global.fetchApi('kyzz', 'api/ai/prompt-generator', {
  			text: query.trim()
  		});
  
  		if (!json?.status || !json?.result) {
  			throw new Error(json?.message || 'Server Prompt Generator nahi returning respon valid.');
  		}
  
  		const english = json.result.english || json.result.en || '-';
  		const indonesian = json.result.indonesian || json.result.id || '-';
  
  		const caption = [
  			'✨ *AI PROMPT GENERATOR*',
  			'─────────────────────────',
  			`📌 *Input:* ${json.input || query.trim()}`,
  			'',
  			'🌐 *English (Stable Diffusion / Midjourney):*',
  			`\`\`\`${english}\`\`\``,
  			'',
  			'🇮🇩 *Language Indonesia:*',
  			`\`\`\`${indonesian}\`\`\``,
  			'',
  			`© ${botName}`
  		].join('\n');
  
  		await reply(caption);
  		await sock.sendMessage(m.chat, { react: { text: '✨', key: m.key } }).catch(() => null);
  
  	} catch (e) {
  		console.error('[PROMPT GEN ERROR]:', e.response?.data || e.message || e);
  		await sock.sendMessage(m.chat, { react: { text: '❌', key: m.key } }).catch(() => null);
  		return reply(`❌ Nakaam bana raha prompt AI: ${e.response?.data?.message || e.message || e}`);
  	}
  };
  
  handler.help = ['promptgen <deskripsi>', 'promptai <deskripsi>', 'genprompt <deskripsi>', 'prompt <deskripsi>'];
  handler.tags = ['ai', 'tools'];
  handler.command = ['promptgen', 'promptai', 'genprompt', 'prompt'];
  handler.limit = true;
  
  const __hmDefault = handler;
  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  return __hmExports
})
