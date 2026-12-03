// cr: Abdul MD
// fun/pacarcheck — ek file: metadata + code feature (gabungan se engine5/plugins/fun/pacarcheck.js)
const __hm = require("../../lib/adapter/e5.js")
const __meta = {
  "name": "pacarcheck",
  "command": ["pacarcheck", "pacaranrate"],
  "category": "fun",
  "desc": "Feature pacarcheck",
  "usage": ".pacarcheck",
  "limit": true
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/fun").split('\\').join('/')
module.exports = __hm.plugin("fun/pacarcheck", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/pacarcheck.js'
  const __hmExports = {};
  const { generateFunCard } = require("../../lib/ext/lib/canvas/fun.js");
  
  const getCleanTag = (jid) => {
  	if (!jid) return '';
  	return String(jid).split('@')[0].split(':')[0];
  };
  
  const DATING_REASONS = [
  	'Karena senyumannya bikin meleleh seharian! 😍',
  	'Kyunki agar chat karein nyambung bohot se A-Z! 🗣️',
  	'Kyunki tatapan matanya banayein galat tingkah! 😳',
  	'Kyunki aksar jajanin Coffee estetik har weekend! ☕',
  	'Kyunki agar berantem seedha sent Food Tasty! 🍕',
  	'Karena humornya sefrekuensi bikin ketawa melulu! 🤣'
  ];
  
  const handler = async (m, { sock, text, usedPrefix }) => {
  	let targetJid = null;
  	let name = text?.trim();
  
  	if (m.mentionedJid && m.mentionedJid.length > 0) {
  		targetJid = m.mentionedJid[0];
  	} else if (m.quoted && m.quoted.sender) {
  		targetJid = m.quoted.sender;
  	} else if (!name) {
  		return sock.sendMessage(m.chat, { 
  			text: `👩‍❤️️‍👨 *Check karein POTENSI DATING*\n\nTag gebetan ya type karein namanya!\nMisaal: *${usedPrefix}pacarcheck @user*\n\n© ${global.namaBot}` 
  		}, { quoted: m });
  	}
  
  	let captionTag = name;
  	let cardName = name;
  
  	if (targetJid) {
  		const cleanTag = getCleanTag(targetJid);
  		captionTag = `@${cleanTag}`;
  		if (!cardName) {
  			cardName = (m.quoted?.sender === targetJid && m.quoted?.pushName) ? m.quoted.pushName : `@${cleanTag}`;
  		}
  	}
  
  	const rate = Math.floor(Math.random() * 51) + 50;
  	const reason = DATING_REASONS[Math.floor(Math.random() * DATING_REASONS.length)];
  
  	let ppUrl = null;
  	if (targetJid && sock?.profilePictureUrl) {
  		try { 
  			ppUrl = await sock.profilePictureUrl(targetJid, 'image').catch(() => null); 
  		} catch (_) {}
  	}
  
  	const cardBuffer = await generateFunCard({
  		title: '👩‍❤️‍👨 Check karein POTENSI DATING',
  		badgeText: `💖 ${rate}% MATCH`,
  		titleBg: '#ec4899',
  		badgeBg: '#ffea00',
  		name: cardName,
  		rate,
  		categoryLabel: 'Status Gebetan',
  		categoryValue: rate > 75 ? 'Calon Partner Idaman 💕' : 'Sakta Diusahakan 💓',
  		descLabel: 'Reason Cocok Dating',
  		descValue: reason,
  		footerText: 'Use karein .tembak @user ke liye jadian berpacaran!',
  		barColor: '#ec4899',
  		ppUrl
  	}).catch(() => null);
  
  	const replyText = `👩‍❤️‍👨 *Nateeja Check karein POTENSI DATING* 👩‍❤️‍👨\n\n` +
  		`👤 *Target:* ${captionTag}\n` +
  		`💖 *Potensi Dating:* *${rate}%*\n` +
  		`💡 *Reason:* _"${reason}"_\n\n` +
  		`👉 _Gunakan .tembak ${captionTag} ke liye melamar jadian abhi!_ 💕\n\n` +
  		`© ${global.namaBot}`;
  
  	await sock.sendMessage(m.chat, { react: { text: '💖', key: m.key } }).catch(() => null);
  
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
  
  handler.help = ['pacarcheck'];
  handler.tags = ['fun'];
  handler.command = ['pacarcheck', 'pacaranrate'];
  handler.limit = true
  
  const __hmDefault = handler;
  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  return __hmExports
})
