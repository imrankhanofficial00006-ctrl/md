// cr: Abdul MD
// bypass/safelinku — ek file: metadata + code feature (gabungan se engine5/plugins/bypass/safelinku.js)
const __hm = require("../../lib/adapter/e5.js")
const __meta = {
  "name": "safelinku",
  "command": [
    "safelinku"
  ],
  "category": "tools",
  "desc": "Feature safelinku <url>",
  "usage": ".safelinku <url>",
  "limit": true
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/bypass").split('\\').join('/')
module.exports = __hm.plugin("bypass/safelinku", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/safelinku.js'
  const __hmExports = {};
  const handler = async (m, { sock, args, text, reply, example }) => {
  	const rawUrl = args[0] || (m.quoted ? (m.quoted.text || '') : text);
  
  	if (!rawUrl) {
  		return reply(
  			`🔓 *BYPASS SAFELINKU* 🎀\n\n` +
  			`Link daalein Safelinku jo chahte hain di-bypass!\n\n` +
  			`• 📌 *ᴄᴏɴᴛᴏʜ:* ${example('https://safelinku.com/xxxx')}`
  		);
  	}
  
  	const match = rawUrl.match(/https?:\/\/[^\s]+/i);
  	const targetUrl = match ? match[0] : (rawUrl.startsWith('http') ? rawUrl : `https://${rawUrl}`);
  
  	await sock.sendMessage(m.chat, { react: { text: '⏳', key: m.key } });
  
  	try {
  		const res = await global.fetchApi('kyzz', '/api/bypass/safelinku', {
  			url: targetUrl
  		}, { timeout: 30000 });
  
  		if (!res || !res.status) {
  			await sock.sendMessage(m.chat, { react: { text: '❌', key: m.key } });
  			return reply(`❌ Nakaam bypass Safelinku: ${res?.message || 'Link valid nahi hai ya expired.'}`);
  		}
  
  		const result = res.result || res.data || res;
  		const resultUrl = typeof result === 'string' ? result : (result.url || result.destinationUrl || result.destination || result.link || result.result || '-');
  
  		let caption = `🔓 *SAFELINKU BYPASS Nateeja*\n\n`;
  		caption += `🔗 *Original:* ${targetUrl}\n`;
  		caption += `🎯 *Nateeja:* ${resultUrl}\n\n`;
  		caption += `© ${global.namaBot || 'Abdul MD'}`;
  
  		await reply(caption.trim());
  		await sock.sendMessage(m.chat, { react: { text: '✨', key: m.key } });
  	} catch (e) {
  		console.error('[SAFELINKU ERROR]', e.response?.data || e.message);
  		await sock.sendMessage(m.chat, { react: { text: '⚠️', key: m.key } });
  		return reply(`❌ Koi error aa gaya hai: ${e.response?.data?.message || e.message}`);
  	}
  };
  
  handler.help = ['safelinku <url>'];
  handler.tags = ['tools'];
  handler.command = ['safelinku'];
  handler.limit = true;
  
  const __hmDefault = handler;
  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  return __hmExports
})
