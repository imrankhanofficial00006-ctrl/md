// cr: Abdul MD
// fun/cekdosa — ek file: metadata + code feature (gabungan se engine5/plugins/fun/cekdosa.js)
const __hm = require("../../lib/adapter/e5.js")
const __meta = {
  "name": "cekdosa",
  "command": [
    "cekdosa",
    "dosacheck"
  ],
  "category": "fun",
  "desc": "Feature cekdosa",
  "usage": ".cekdosa",
  "limit": true
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/fun").split('\\').join('/')
module.exports = __hm.plugin("fun/cekdosa", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/cekdosa.js'
  const __hmExports = {};
  const { generateFunCard } = require("../../lib/ext/lib/canvas/fun.js");
  
  const getCleanTag = (jid) => {
  	if (!jid) return '';
  	return String(jid).split('@')[0].split(':')[0];
  };
  
  const DOSA_LIST = [
  	'Makan gorengan 5 ngakunya cuma 2 ke abang kang gorengan 🥟',
  	'Pura-pura budek pas emak manggil nyuruh Buy karein royco 🙉',
  	'Nge-read chat gebetan 3 Day phir naya bales "haha iya" 💀',
  	'Minjem korek api temen lekin seedha enter karein kantong Pants 🚬',
  	'Pura-pura sleep pas temen dobara ke liye-ke liye Bill nongkrong 😴',
  	'Nyolong wifi Neighbor sath sath download game 50GB 📶',
  	'Stalking Account Ex use fake account pahunch gaya kepencet like postingan 3 Year phir 📱',
  	'Baat karein "otw" halanke naya wake up sleep abhi bhi iler-an 🛵',
  	'Ngetik "hahaha" chat mein halanke mukanya flat kayak triplek 🗿',
  	'Balikin piring hajatan tetangga tapi isinya malah remahan biskuit 🍽️'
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
  
  	const dosa = DOSA_LIST[Math.floor(Math.random() * DOSA_LIST.length)];
  	const dosaLevel = Math.floor(Math.random() * 50) + 50;
  
  	let ppUrl = null;
  	if (targetJid && sock?.profilePictureUrl) {
  		try { 
  			ppUrl = await sock.profilePictureUrl(targetJid, 'image').catch(() => null); 
  		} catch (_) {}
  	}
  
  	const cardBuffer = await generateFunCard({
  		title: '😈 DETEKTOR GUNAH CHOTA',
  		badgeText: `🔥 ${dosaLevel}% GUNAH`,
  		titleBg: '#dc2626',
  		badgeBg: '#ffea00',
  		name: cardName,
  		rate: dosaLevel,
  		categoryLabel: 'Category Violation',
  		categoryValue: 'Gunah Chota Funny 🙈',
  		descLabel: 'Gunah Detected',
  		descValue: dosa,
  		footerText: 'Foran Maaf kijiye & fix karein kelakuan ya!',
  		barColor: '#ef4444',
  		ppUrl
  	}).catch(() => null);
  
  	const replyText = `😈 *DETEKTOR GUNAH CHOTA SMALLEST* 😈\n\n` +
  		`👤 *Pelaku:* ${captionTag}\n` +
  		`🔥 *Level Kenaikan Gunah:* *${dosaLevel}%*\n` +
  		`📜 *Gunah Detected:* _"${dosa}"_\n\n` +
  		`_Saran: Foran Maaf kijiye aur tobat ya guys!_ 🙏\n\n` +
  		`© ${global.namaBot}`;
  
  	await sock.sendMessage(m.chat, { react: { text: '😈', key: m.key } }).catch(() => null);
  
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
  
  handler.help = ['cekdosa'];
  handler.tags = ['fun'];
  handler.command = ['cekdosa', 'dosacheck'];
  handler.limit = true
  
  const __hmDefault = handler;
  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  return __hmExports
})
