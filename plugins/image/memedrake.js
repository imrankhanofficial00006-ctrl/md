// cr: Abdul MD
// maker/memedrake — ek file: metadata + code feature (gabungan se engine5/plugins/maker/memedrake.js)
const __hm = require("../../lib/adapter/e5.js")
const __meta = {
  "name": "memedrake",
  "command": [
    "memedrake",
    "drake"
  ],
  "category": "image",
  "desc": "Feature memedrake <teks1>|<teks2>",
  "usage": ".memedrake <teks1>|<teks2>",
  "limit": true
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/maker").split('\\').join('/')
module.exports = __hm.plugin("maker/memedrake", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/memedrake.js'
  const __hmExports = {};
  const handler = async (m, { sock, text, reply, usedPrefix, command }) => {
  	const botName = global.namaBot;
  	const query = text || (m.quoted ? (m.quoted.text || m.quoted.caption) : '');
  
  	if (!query || !query.includes('|')) {
  		return reply(
  			`🎭 *DRAKE MEME GENERATOR*\n\n` +
  			`Format:\n` +
  			`• \`${usedPrefix + command} text upar | text neeche\`\n` +
  			`• Ya reply karein paigham ke sath \`${usedPrefix + command} text upar | text neeche\`\n\n` +
  			`*Contoh:*\n` +
  			`• \`${usedPrefix + command} Study Coding | Rebahan Seharian\``
  		);
  	}
  
  	const [teks1, teks2] = query.split('|').map(v => v.trim());
  	if (!teks1 || !teks2) {
  		return reply(
  			`❌ *Format Nahi Complete!*\n\n` +
  			`Text upar aur text neeche fill karna lazmi hai aur dipisahkan ke sath Sign pipa (\`|\`).\n` +
  			`*Misaal:* \`${usedPrefix + command} Study | Rebahan\``
  		);
  	}
  
  	await sock.sendMessage(m.chat, { react: { text: '⏳', key: m.key } }).catch(() => null);
  
  	try {
  		const res = await global.fetchApi('kyzz', 'api/meme/meme-drake', {
  			teks1: teks1,
  			teks2: teks2
  		}, {
  			responseType: 'arraybuffer'
  		});
  
  		let imageBuffer;
  		if (Buffer.isBuffer(res)) {
  			imageBuffer = res;
  		} else if (res?.data && Buffer.isBuffer(res.data)) {
  			imageBuffer = res.data;
  		} else if (res instanceof ArrayBuffer) {
  			imageBuffer = Buffer.from(res);
  		} else if (typeof res === 'object' && res?.status === false) {
  			throw new Error(res?.message || 'Process karne mein error aa gaya meme Drake.');
  		} else {
  			imageBuffer = Buffer.from(res);
  		}
  
  		const caption = [
  			'🎭 *DRAKE MEME*',
  			'─────────────────────────',
  			`❌ ${teks1}`,
  			`✅ ${teks2}`,
  			'',
  			`© ${botName}`
  		].join('\n');
  
  		await sock.sendMessage(m.chat, {
  			image: imageBuffer,
  			caption
  		}, { quoted: m });
  
  		await sock.sendMessage(m.chat, { react: { text: '✨', key: m.key } }).catch(() => null);
  
  	} catch (e) {
  		console.error('[MEME DRAKE ERROR]:', e.response?.data || e.message || e);
  		await sock.sendMessage(m.chat, { react: { text: '❌', key: m.key } }).catch(() => null);
  		return reply(`❌ Nakaam bana raha meme Drake: ${e.response?.data?.message || e.message || e}`);
  	}
  };
  
  handler.help = ['memedrake <teks1>|<teks2>', 'drake <teks1>|<teks2>'];
  handler.tags = ['maker', 'tools'];
  handler.command = ['memedrake', 'drake'];
  handler.limit = true;
  
  const __hmDefault = handler;
  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  return __hmExports
})
