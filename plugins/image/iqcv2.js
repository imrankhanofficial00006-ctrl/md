// cr: Abdul MD
// maker/iqcv2 — ek file: metadata + code feature (gabungan se engine5/plugins/maker/iqcv2.js)
const __hm = require("../../lib/adapter/e5.js")
const __meta = {
  "name": "iqcv2",
  "command": [
    "iqcv2"
  ],
  "category": "image",
  "desc": "Feature iqcv2 <teks>",
  "usage": ".iqcv2 <teks>",
  "limit": true
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/maker").split('\\').join('/')
module.exports = __hm.plugin("maker/iqcv2", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/iqcv2.js'
  const __hmExports = {};
  async function uploadUguu(buffer) {
  	const formData = new FormData();
  	formData.append('files[]', new Blob([buffer]), 'upload.jpg');
  
  	const res = await fetch('https://uguu.se/upload.php', {
  		method: 'POST',
  		body: formData
  	});
  	const json = await res.json();
  	return json.files[0]?.url;
  }
  
  const handler = async (m, { sock, text, prefix, command, reply }) => {
  	const p = prefix || '.';
  	const q = m.quoted ? m.quoted : m;
  	const mime = (q.msg || q).mimetype || '';
  	const input = text || (m.quoted && (m.quoted.text || m.quoted.caption));
  
  	if (!input && !/image/.test(mime)) {
  		return reply(
  			'✨ *IPHONE QUOTED CHAT (V2)*\n\n' +
  			'Send ya reply karein Image disertai Text.\n\n' +
  			'*Format Usage:*\n' +
  			`• \`${p + command} <text>\` (ke sath/reply tasveer)\n\n` +
  			'*Contoh:*\n' +
  			`• \`${p + command} Salam cihuyy\``
  		);
  	}
  
  	await sock.sendMessage(m.chat, { react: { text: '⏳', key: m.key } }).catch(() => null);
  
  	try {
  		let imageUrl = '';
  		if (/image/.test(mime)) {
  			const media = await q.download();
  			imageUrl = await uploadUguu(media);
  		}
  
  		// Siapkan waqt waqt ye (HH.mm)
  		const now = new Date();
  		const hours = String(now.getHours()).padStart(2, '0');
  		const minutes = String(now.getMinutes()).padStart(2, '0');
  		const currentTime = `${hours}.${minutes}`;
  
  		const payload = {
  			sender: 'other',
  			message: input ? input.trim() : ' ',
  			imageUrl,
  			timestamp: currentTime,
  			time: currentTime,
  			status: {
  				carrierName: 'INDOSAT',
  				batteryPercentage: 88,
  				signalStrength: 4,
  				wifi: true
  			},
  			backgroundUrl: '',
  			readStatus: true,
  			emojiStyle: 'apple'
  		};
  
  		// Panggil via helper central settings.js mein ke sath responseType arraybuffer
  		const resData = await global.postApi('siputzx', '/v2/iphone-quoted', payload, {
  			responseType: 'arraybuffer'
  		});
  
  		const imageBuffer = Buffer.from(resData);
  
  		// Bhejein seedha gambarnya se buffer
  		await sock.sendMessage(
  			m.chat,
  			{
  				image: imageBuffer,
  				caption: '✨ *IPhone Quoted Chat V2*'
  			},
  			{ quoted: m }
  		);
  
  		await sock.sendMessage(m.chat, { react: { text: '✨', key: m.key } }).catch(() => null);
  
  	} catch (e) {
  		console.error('[IQCV2 ERROR]:', e);
  		await sock.sendMessage(m.chat, { react: { text: '❌', key: m.key } }).catch(() => null);
  		return reply(`❌ Process karne mein nakami hui tasveer: ${e.message || e}`);
  	}
  };
  
  handler.help = ['iqcv2 <teks>'];
  handler.tags = ['maker'];
  handler.command = ['iqcv2'];
  handler.limit = true;
  
  const __hmDefault = handler;
  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  return __hmExports
})
