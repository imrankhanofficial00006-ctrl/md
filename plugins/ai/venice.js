// cr: Abdul MD
// ai/venice — ek file: metadata + code feature (gabungan se engine5/plugins/ai/venice.js)
const __hm = require("../../lib/adapter/e5.js")
const __meta = {
  "name": "venice",
  "command": [
    "venice",
    "veniceai"
  ],
  "category": "ai",
  "desc": "Feature venice <Message>",
  "usage": ".venice <pesan>",
  "limit": true
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/ai").split('\\').join('/')
module.exports = __hm.plugin("ai/venice", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/venice.js'
  const __hmExports = {};
  const handler = async (m, { sock, text, reply, example }) => {
  	if (!text) {
  		return reply(
  			`*Usage Example:*\n` +
  			`• ${example('Salam, kya haal hai?')}\n` +
  			`• ${example('Batayein lelucon funny aaj')}`
  		);
  	}
  
  	await sock.sendMessage(m.chat, { react: { text: '⏳', key: m.key } });
  
  	try {
  		const res = await global.fetchApi('kyzz', '/api/ai/venice', {
  			message: text.trim()
  		}, { timeout: 45000 });
  
  		if (!res || !res.status || !res.result) {
  			await sock.sendMessage(m.chat, { react: { text: '❌', key: m.key } });
  			return reply('❌ Nakaam hasil kar raha hai respon se Venice AI.');
  		}
  
  		let answer = typeof res.result === 'string' ? res.result : (res.result?.text || JSON.stringify(res.result));
  
  		await reply(answer.trim());
  		await sock.sendMessage(m.chat, { react: { text: '✨', key: m.key } });
  	} catch (e) {
  		console.error('[VENICE AI ERROR]', e.response?.data || e.message);
  		await sock.sendMessage(m.chat, { react: { text: '⚠️', key: m.key } });
  		return reply(`❌ Koi error aa gaya hai par Venice AI: ${e.response?.data?.message || e.message}`);
  	}
  };
  
  handler.help = ['venice <pesan>'];
  handler.tags = ['ai'];
  handler.command = ['venice', 'veniceai'];
  handler.limit = true;
  
  const __hmDefault = handler;
  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  return __hmExports
})
