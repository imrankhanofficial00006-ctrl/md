// cr: Abdul MD
// maker/sertifikattolol — ek file: metadata + code feature (gabungan se engine5/plugins/maker/sertifikattolol.js)
const __hm = require("../../lib/adapter/e5.js")
const __meta = {
  "name": "sertifikattolol",
  "command": [
    "sertifikattolol",
    "sertitolol"
  ],
  "category": "image",
  "desc": "Feature sertifikattolol",
  "usage": ".sertifikattolol",
  "limit": true
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/maker").split('\\').join('/')
module.exports = __hm.plugin("maker/sertifikattolol", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/sertifikattolol.js'
  const __hmExports = {};
  const handler = async (m, { sock, text, prefix, command, reply }) => {
  	const pfx = prefix || '.';
  	const name = text?.trim();
  
  	if (!name) {
  		return reply(`Naam likhein!\n\n*Misaal:*\n\`${pfx}${command} Ujang\``);
  	}
  
  	await sock.sendMessage(m.chat, { react: { text: '⏳', key: m.key } }).catch(() => null);
  
  	try {
  		const buffer = await global.fetchApi('kyzz', '/api/canvas/sertifikat-tolol', { 
  			name 
  		}, { 
  			responseType: 'arraybuffer' 
  		});
  
  		await sock.sendMessage(m.chat, { react: { text: '✨', key: m.key } }).catch(() => null);
  
  		return await sock.sendMessage(m.chat, {
  			image: Buffer.from(buffer),
  			caption: `📜 *CERTIFICATE TOLOL*\n\n👤 Given ko: *${name}*`
  		}, { quoted: m });
  
  	} catch (e) {
  		console.error('[CERTIFICATE TOLOL ERROR]:', e);
  		await sock.sendMessage(m.chat, { react: { text: '❌', key: m.key } }).catch(() => null);
  		return reply(`❌ Error: ${e.message || e}`);
  	}
  };
  
  handler.help = ['sertifikattolol'];
  handler.tags = ['maker'];
  handler.command = ['sertifikattolol', 'sertitolol'];
  handler.limit = true;
  
  const __hmDefault = handler;
  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  return __hmExports
})
