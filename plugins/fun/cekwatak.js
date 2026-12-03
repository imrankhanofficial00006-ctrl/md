// cr: Abdul MD
// fun/cekwatak — ek file: metadata + code feature (gabungan se engine5/plugins/fun/cekwatak.js)
const __hm = require("../../lib/adapter/e5.js")
const __meta = {
  "name": "cekwatak",
  "command": ["cekwatak", "watak"],
  "category": "fun",
  "desc": "Feature cekwatak",
  "usage": ".cekwatak",
  "limit": true
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/fun").split('\\').join('/')
module.exports = __hm.plugin("fun/cekwatak", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/cekwatak.js'
  const __hmExports = {};
  const { generateFunCard } = require("../../lib/ext/lib/canvas/fun.js");
  
  const getCleanTag = (jid) => {
  	if (!jid) return '';
  	return String(jid).split('@')[0].split(':')[0];
  };
  
  const WATAK_LIST = [
  	{ tipe: 'Sanguinis (Periang & Ceria) ✨', desc: 'Pasand bersosialisasi, ceria, & hamesha toh pusat Attention.' },
  	{ tipe: 'Koleris (Pemimpin & Tegas) 👑', desc: 'Berjiwa pemimpin, mandiri, ambisius, & brave fetch kar raha hai risk.' },
  	{ tipe: 'Melankolis (Perasa & Detail) 🎨', desc: 'Pemikir mendalam, perfeksionis, bohat loyal, & perasa smooth.' },
  	{ tipe: 'Plegmatis (Damai & Chill) 🌿', desc: 'Penyabar, nahi pasand conflict, Listener jo accha, & sukoon.' }
  ];
  
  const handler = async (m, { sock, text }) => {
  	let targetJid = null;
  	let name = text?.trim();
  
  	if (m.mentionedJid && m.mentionedJid.length > 0) {
  		targetJid = m.mentionedJid[0];
  	} else if (m.quoted && m.quoted.sender) {
  		targetJid = m.quoted.sender;
  	} else if (!name) {
  		targetJid = m.sender;
  	}
  
  	let captionTag = name;
  	let cardName = name;
  
  	if (targetJid) {
  		const cleanTag = getCleanTag(targetJid);
  		captionTag = `@${cleanTag}`;
  		if (!cardName) {
  			cardName = (targetJid === m.sender && m.pushName) ? m.pushName : (m.quoted?.sender === targetJid && m.quoted?.pushName ? m.quoted.pushName : `@${cleanTag}`);
  		}
  	}
  
  	const watak = WATAK_LIST[Math.floor(Math.random() * WATAK_LIST.length)];
  	const empati = Math.floor(Math.random() * 50) + 50;
  
  	let ppUrl = null;
  	if (targetJid && sock?.profilePictureUrl) {
  		try { 
  			ppUrl = await sock.profilePictureUrl(targetJid, 'image').catch(() => null); 
  		} catch (_) {}
  	}
  
  	const cardBuffer = await generateFunCard({
  		title: '🧠 ANALISIS CHARACTER ASLI',
  		badgeText: `💖 ${empati}% EMPATI`,
  		titleBg: '#0284c7',
  		badgeBg: '#ffea00',
  		name: cardName,
  		rate: empati,
  		categoryLabel: 'Type Kepribadian',
  		categoryValue: watak.tipe,
  		descLabel: 'Karakteristik Main',
  		descValue: watak.desc,
  		footerText: 'Kenali khud & hargai Character kepribadian sesamamu!',
  		barColor: '#38bdf8',
  		ppUrl
  	}).catch(() => null);
  
  	const replyText = `🧠 *ANALISIS TRAIT & CHARACTER ASLI* 🧠\n\n` +
  		`👤 *Subjek:* ${captionTag}\n` +
  		`🎭 *Type Kepribadian:* ${watak.tipe}\n` +
  		`💖 *Level Empati:* ${empati}%\n\n` +
  		`📝 *Karakteristik:* _"${watak.desc}"_\n\n` +
  		`© ${global.namaBot}`;
  
  	await sock.sendMessage(m.chat, { react: { text: '🧠', key: m.key } }).catch(() => null);
  
  	const mentions = targetJid ? [targetJid] : [];
  	if (cardBuffer) {
  		return sock.sendMessage(m.chat, {
  			image: cardBuffer,
  			caption: replyText,
  			mentions
  		}, { quoted: m });
  	} else {
  		return sock.sendMessage(m.chat, {
  			text: replyText,
  			mentions
  		}, { quoted: m });
  	}
  };
  
  handler.help = ['cekwatak'];
  handler.tags = ['fun'];
  handler.command = ['cekwatak', 'watak'];
  handler.limit = true
  
  const __hmDefault = handler;
  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  return __hmExports
})
