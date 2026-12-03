// cr: Abdul MD
// fun/cekstalker — ek file: metadata + code feature (gabungan se engine5/plugins/fun/cekstalker.js)
const __hm = require("../../lib/adapter/e5.js")
const __meta = {
  "name": "cekstalker",
  "command": [
    "cekstalker",
    "stalkerrate"
  ],
  "category": "fun",
  "desc": "Feature cekstalker",
  "usage": ".cekstalker",
  "limit": true
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/fun").split('\\').join('/')
module.exports = __hm.plugin("fun/cekstalker", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/cekstalker.js'
  const __hmExports = {};
  const { generateFunCard } = require("../../lib/ext/lib/canvas/fun.js");
  
  const getCleanTag = (jid) => {
  	if (!jid) return '';
  	return String(jid).split('@')[0].split(':')[0];
  };
  
  const GAYA_STALKER = [
  	{ tipe: 'Stalker Profesional 😎', desc: 'Aksar kepoin story pahunch gaya ke postingan 3 saal phir!' },
  	{ tipe: 'Pengagum Secret 🤫', desc: 'Sirf brave ngeliatin Profile Photo baghair brave nge-chat.' },
  	{ tipe: 'Detektif Media Sosial 🕵️‍♂️', desc: 'Pata hai sab seluk beluk dost & Activity harianmu.' },
  	{ tipe: 'Stalker Failed 😅', desc: 'Niatnya kepoin story lekin kepencet love postingan purana!' }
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
  
  	const rate = Math.floor(Math.random() * 60) + 40;
  	const stalker = GAYA_STALKER[Math.floor(Math.random() * GAYA_STALKER.length)];
  
  	let ppUrl = null;
  	if (targetJid && sock?.profilePictureUrl) {
  		try { 
  			ppUrl = await sock.profilePictureUrl(targetJid, 'image').catch(() => null); 
  		} catch (_) {}
  	}
  
  	const cardBuffer = await generateFunCard({
  		title: '🕵️‍♂️ Check karein LEVEL STALKER',
  		badgeText: `🔍 ${rate}% STALKER`,
  		titleBg: '#0f766e',
  		badgeBg: '#ffea00',
  		name: cardName,
  		rate,
  		categoryLabel: 'Type Stalker',
  		categoryValue: stalker.tipe,
  		descLabel: 'Perilaku Detected',
  		descValue: stalker.desc,
  		footerText: 'Dhyaan se mein menjelajahi linimasa sosial media!',
  		barColor: '#14b8a6',
  		ppUrl
  	}).catch(() => null);
  
  	const replyText = `🕵️‍♂️ *Check karein LEVEL STALKER* 🕵️‍♂️\n\n` +
  		`👤 *Subjek:* ${captionTag}\n` +
  		`🔍 *Level Stalker:* *${rate}%*\n` +
  		`🎭 *Type Stalker:* ${stalker.tipe}\n\n` +
  		`📝 *Details:* _"${stalker.desc}"_\n\n` +
  		`© ${global.namaBot}`;
  
  	await sock.sendMessage(m.chat, { react: { text: '🕵️‍♂️', key: m.key } }).catch(() => null);
  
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
  
  handler.help = ['cekstalker'];
  handler.tags = ['fun'];
  handler.command = ['cekstalker', 'stalkerrate'];
  handler.limit = true
  
  const __hmDefault = handler;
  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  return __hmExports
})
