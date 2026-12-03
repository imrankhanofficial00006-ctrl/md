// cr: Abdul MD
// maker/fakecall — ek file: metadata + code feature (gabungan se engine5/plugins/maker/fakecall.js)
const __hm = require("../../lib/adapter/e5.js")
const __meta = {
  "name": "fakecall",
  "command": [
    "fakecall",
    "fakevc"
  ],
  "category": "image",
  "desc": "Feature fakecall <Name | durasi>",
  "usage": ".fakecall <nama | durasi>",
  "limit": true
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/maker").split('\\').join('/')
module.exports = __hm.plugin("maker/fakecall", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/fakecall.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const FormData = __hmDef(require("form-data"));
  const { downloadMediaMessage } = require("@whiskeysockets/baileys");
  
  const getMediaBuffer = async (sock, msgObj) => {
  	try {
  		const realMsg = msgObj.fakeObj ? msgObj.fakeObj : (msgObj.message ? msgObj : { message: msgObj.msg || msgObj, key: msgObj.key || {} });
  		return await downloadMediaMessage(realMsg, 'buffer', {}, { reuploadRequest: sock.updateMediaMessage });
  	} catch (e) {
  		try {
  			if (typeof sock.downloadMediaMessage === 'function') {
  				return await sock.downloadMediaMessage(msgObj);
  			}
  		} catch (err) {
  			console.error('[GET MEDIA BUFFER ERROR]:', err.message);
  		}
  	}
  	return null;
  };
  
  const handler = async (m, { sock, text, prefix, command, reply }) => {
  	const pfx = prefix || '.';
  	const q = m.quoted ? m.quoted : m;
  	const inner = q.message || q.msg || q;
  	const mime = q.mimetype || q.mediaType || inner.mimetype || inner.imageMessage?.mimetype || '';
  	const mtype = q.mtype || inner.mtype || '';
  
  	const isImage = /image/.test(mime) || mtype === 'imageMessage' || !!inner.imageMessage;
  
  	if (!isImage) {
  		return reply(`Bhejein ya reply karein tasveer ke sath caption:\n*${pfx}${command} naam | Duration*\n\nMisaal:\n*${pfx}${command} Bini | 01:08:00*\n*${pfx}${command} Ayang*`);
  	}
  
  	let nama = 'Bini';
  	let durasi = '00:15:30';
  
  	const input = (text || '').trim();
  	if (input) {
  		if (input.includes('|')) {
  			const split = input.split('|');
  			nama = split[0].trim() || nama;
  			durasi = split[1].trim() || durasi;
  		} else {
  			nama = input;
  		}
  	} else if (m.pushName) {
  		nama = m.pushName;
  	}
  
  	await sock.sendMessage(m.chat, { react: { text: '⏳', key: m.key } }).catch(() => null);
  
  	try {
  		const mediaBuffer = await getMediaBuffer(sock, q);
  		if (!mediaBuffer || mediaBuffer.length === 0) {
  			await sock.sendMessage(m.chat, { react: { text: '❌', key: m.key } }).catch(() => null);
  			return reply('❌ Nakaam download kar raha Profile Photo!');
  		}
  
  		const form = new FormData();
  		form.append('profile', mediaBuffer, { filename: 'profile.jpg', contentType: 'image/jpeg' });
  		form.append('Name', nama);
  		form.append('Duration', durasi);
  
  		const resultBuffer = await global.postApi('kyzz', '/api/canvas/fake-call', form, {
  			responseType: 'arraybuffer'
  		});
  
  		if (!resultBuffer || resultBuffer.length === 0) {
  			await sock.sendMessage(m.chat, { react: { text: '❌', key: m.key } }).catch(() => null);
  			return reply('❌ Nakaam bana raha tasveer fake call.');
  		}
  
  		await sock.sendMessage(m.chat, { react: { text: '✨', key: m.key } }).catch(() => null);
  
  		return await sock.sendMessage(m.chat, {
  			image: Buffer.from(resultBuffer),
  			caption: `📞 *FAKE CALL*\n\n👤 *Naam:* ${nama}\n⏱️ *Duration:* ${durasi}`
  		}, { quoted: m });
  
  	} catch (err) {
  		console.error('[FAKE CALL ERROR]:', err);
  		await sock.sendMessage(m.chat, { react: { text: '❌', key: m.key } }).catch(() => null);
  		return reply('❌ Koi error aa gaya hai waqt bana raha fake call!');
  	}
  };
  
  handler.help = ['fakecall <nama | durasi>'];
  handler.tags = ['maker'];
  handler.command = ['fakecall', 'fc', 'fakevc'];
  handler.limit = true;
  
  const __hmDefault = handler;
  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  return __hmExports
})
