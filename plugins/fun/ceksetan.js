// cr: Abdul MD
// fun/ceksetan — ek file: metadata + code feature (gabungan se engine5/plugins/fun/ceksetan.js)
const __hm = require("../../lib/adapter/e5.js")
const __meta = {
  "name": "ceksetan",
  "command": [
    "ceksetan",
    "setancheck"
  ],
  "category": "fun",
  "desc": "Feature ceksetan",
  "usage": ".ceksetan",
  "limit": true
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/fun").split('\\').join('/')
module.exports = __hm.plugin("fun/ceksetan", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/ceksetan.js'
  const __hmExports = {};
  const { generateFunCard } = require("../../lib/ext/lib/canvas/fun.js");
  
  const getCleanTag = (jid) => {
  	if (!jid) return '';
  	return String(jid).split('@')[0].split(':')[0];
  };
  
  const getTarget = async (m, text, user, getUser) => {
  	let targetJid = null;
  	let targetName = '';
  
  	if (m.mentionedJid && m.mentionedJid.length > 0) {
  		targetJid = m.mentionedJid[0];
  	} else if (m.quoted && m.quoted.sender) {
  		targetJid = m.quoted.sender;
  	} else if (text && text.trim().length > 0) {
  		const cleanNum = text.replace(/[^0-9]/g, '');
  		if (cleanNum.length >= 7 && cleanNum.length <= 15) {
  			targetJid = cleanNum + '@s.whatsapp.net';
  		} else {
  			targetName = text.trim();
  		}
  	} else {
  		targetJid = m.sender;
  	}
  
  	let cardName = targetName;
  	let captionTag = targetName;
  
  	if (targetJid) {
  		const cleanTag = getCleanTag(targetJid);
  		captionTag = `@${cleanTag}`;
  
  		if (!cardName) {
  			let uData = null;
  			if (targetJid === m.sender && user) {
  				uData = user;
  			} else if (typeof getUser === 'function') {
  				try { uData = await getUser(targetJid); } catch (_) {}
  			}
  			
  			const foundName = uData?.name || uData?.nama || (m.quoted?.sender === targetJid ? m.quoted?.pushName : null);
  			if (foundName && foundName !== 'User' && !/^\d+$/.test(foundName)) {
  				cardName = foundName;
  			} else if (targetJid === m.sender && m.pushName) {
  				cardName = m.pushName;
  			} else {
  				cardName = `@${cleanTag}`;
  			}
  		}
  	}
  
  	return { targetJid, targetName: cardName, captionTag: captionTag || cardName };
  };
  
  const getPercentage = () => Math.floor(Math.random() * 101);
  
  const getAnalysis = (pct) => {
  	let comment = '', categoryVal = '';
  	if (pct > 85) { comment = 'Dajjal minder dekhein kelakuan lu jo super usil!'; categoryVal = 'King Demon 😈'; }
  	else if (pct > 60) { comment = 'Hobby ngomporin temen taake noisy.'; categoryVal = 'Worker Stove 👺'; }
  	else if (pct > 30) { comment = 'Kabhi kabhi naughty dikit agar dobara iseng.'; categoryVal = 'Usil Normal 😜'; }
  	else { comment = 'Bacha sholeh/sholehah idaman mertua!'; categoryVal = 'Angel Earth 😇'; }
  	return { comment, categoryVal };
  };
  
  const handler = async (m, { sock, text, user, getUser }) => {
  	const { targetJid, targetName, captionTag } = await getTarget(m, text, user, getUser);
  	const percentage = getPercentage();
  	const { comment, categoryVal } = getAnalysis(percentage);
  
  	let ppUrl = null;
  	if (targetJid && sock?.profilePictureUrl) {
  		try { 
  			ppUrl = await sock.profilePictureUrl(targetJid, 'image').catch(() => null); 
  		} catch (_) {}
  	}
  
  	const cardBuffer = await generateFunCard({
  		title: '👻 Check karein KESETANAN AURA',
  		badgeText: `💀 ${percentage}% DEVIL`,
  		titleBg: '#475569',
  		badgeBg: '#ffea00',
  		name: targetName,
  		rate: percentage,
  		categoryLabel: 'Aura Kesetanan',
  		categoryValue: categoryVal,
  		descLabel: 'Note Analisis',
  		descValue: comment,
  		footerText: 'Perbanyak Ibadat & dua kar raha hai agar terhindar se godaan!',
  		barColor: '#64748b',
  		ppUrl
  	}).catch(() => null);
  
  	const caption = `🎯 *ʜᴀsɪʟ ᴄʜᴇᴄᴋ* 🎯\n\n` +
  		`• 👤 *ᴛᴀʀɢᴇᴛ:* ${captionTag}\n` +
  		`• 📊 *ᴘᴇʀsᴇɴᴛᴀsᴇ:* *${percentage}%*\n` +
  		`• 🏷️ *sᴛᴀᴛᴜs:* ${categoryVal}\n` +
  		`• 💬 *ᴄᴀᴛᴀᴛᴀɴ:* _"${comment}"_\n\n` +
  		`© ${global.namaBot}`;
  
  	await sock.sendMessage(m.chat, { react: { text: '👻', key: m.key } }).catch(() => null);
  
  	const mentions = targetJid ? [targetJid] : [];
  	if (cardBuffer) {
  		return sock.sendMessage(m.chat, {
  			image: cardBuffer,
  			caption,
  			mentions
  		}, { quoted: m });
  	} else {
  		return sock.sendMessage(m.chat, {
  			text: caption,
  			mentions
  		}, { quoted: m });
  	}
  };
  
  handler.help = ["ceksetan"];
  handler.tags = ["fun"];
  handler.command = ["ceksetan", "setancheck"];
  handler.limit = true
  
  const __hmDefault = handler;
  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  return __hmExports
})
