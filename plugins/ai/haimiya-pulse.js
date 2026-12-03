// cr: Abdul MD
// ai/haimiya — ek file: metadata + code feature (gabungan se engine5/plugins/ai/haimiya.js)
const __hm = require("../../lib/adapter/e5.js")
const __meta = {
  "name": "Abdul MD",
  "command": [
    "abdul-pulse"
  ],
  "category": "ai",
  "desc": "Feature Abdul MD <Message>",
  "usage": ".abdul <pesan>",
  "limit": true
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/ai").split('\\').join('/')
module.exports = __hm.plugin("ai/haimiya", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/haimiya.js'
  const __hmExports = {};
  const handler = async (m, { sock, text, reply, example }) => {
  	if (!text) return reply(example('hai'));
  
  	await sock.sendMessage(m.chat, { react: { text: '⏳', key: m.key } });
  
  	try {
  		const data = await global.fetchApi('kyzz', '/api/ai/alya', {
  			message: text,
  			session: m.sender
  		});
  
  		if (!data.status) {
  			await sock.sendMessage(m.chat, { react: { text: '❌', key: m.key } });
  			return reply(data.message || 'Error aa gaya hai se API.');
  		}
  
  		const responseText = data.reply || data.result?.reply || data.result || 'Maujood nahi hai Reply.';
  
  		await sock.sendMessage(m.chat, { react: { text: '✨', key: m.key } });
  		return reply(responseText);
  
  	} catch (e) {
  		console.error('[Abdul MD ERROR]', e.response?.data || e.message);
  		await sock.sendMessage(m.chat, { react: { text: '⚠️', key: m.key } });
  		return reply('❌ Nakaam contacting Abdul MD.');
  	}
  };
  
  handler.help = ['Abdul MD <pesan>'];
  handler.tags = ['ai'];
  handler.command = ['Abdul MD'];
  handler.limit = true;
  
  const __hmDefault = handler;
  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  return __hmExports
})
