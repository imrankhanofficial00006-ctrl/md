// cr: Abdul MD
// fun/aura — ek file: metadata + code feature (gabungan se engine5/plugins/fun/aura.js)
const __hm = require("../../lib/adapter/e5.js")
const __meta = {
  "name": "aura",
  "command": [
    "aura",
    "auracheck"
  ],
  "category": "fun",
  "desc": "Feature aura",
  "usage": ".aura",
  "limit": true
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/fun").split('\\').join('/')
module.exports = __hm.plugin("fun/aura", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/aura.js'
  const __hmExports = {};
  const { generateFunCard } = require("../../lib/ext/lib/canvas/fun.js");
  
  const getCleanTag = (jid) => {
  	if (!jid) return '';
  	return String(jid).split('@')[0].split(':')[0];
  };
  
  const KECANTIKAN_TYPES = [
  	'Bidadari Surga Turun Ke Bumi ✨👸',
  	'Ladki Skena Estetik Korean Look 💄🌸',
  	'Sweet Natural Baghair Filter 💕',
  	'Cute Menggemaskan Kayak Anime Girl 👧',
  	'Elegan & Anggun Mempesona 🌹'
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
  
  	const rate = Math.floor(Math.random() * 51) + 50;
  	const type = KECANTIKAN_TYPES[Math.floor(Math.random() * KECANTIKAN_TYPES.length)];
  
  	let ppUrl = null;
  	if (targetJid && sock?.profilePictureUrl) {
  		try { 
  			ppUrl = await sock.profilePictureUrl(targetJid, 'image').catch(() => null); 
  		} catch (_) {}
  	}
  
  	const cardBuffer = await generateFunCard({
  		title: '👸 Check karein AURA KECANTIKAN',
  		badgeText: `✨ ${rate}% AURA`,
  		titleBg: '#f43f5e',
  		badgeBg: '#ffea00',
  		name: cardName,
  		rate,
  		categoryLabel: 'Category Aura',
  		categoryValue: type,
  		descLabel: 'Effect Pesona Aura',
  		descValue: 'Tetaplah muskurana kyunki senyummu menyinari World!',
  		footerText: 'Kecantikan sejati bersinar se kindness hatimu!',
  		barColor: '#f43f5e',
  		ppUrl
  	}).catch(() => null);
  
  	const replyText = `👸 *Check karein SCORE KECANTIKAN / AURA* 👸\n\n` +
  		`👤 *Subjek:* ${captionTag}\n` +
  		`✨ *Score Aura Kecantikan:* *${rate}%*\n` +
  		`👑 *Category Aura:* ${type}\n\n` +
  		`_Pesan: Tetaplah muskurana kyunke senyummu menyinari hariku!_ 💖\n\n` +
  		`© ${global.namaBot}`;
  
  	await sock.sendMessage(m.chat, { react: { text: '✨', key: m.key } }).catch(() => null);
  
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
  
  handler.help = ['aura'];
  handler.tags = ['fun'];
  handler.command = ['aura', 'cekaura', 'auracheck'];
  handler.limit = true
  
  const __hmDefault = handler;
  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  return __hmExports
})
