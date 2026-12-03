// cr: Abdul MD
// fun/cekbodoh — ek file: metadata + code feature (gabungan se engine5/plugins/fun/cekbodoh.js)
const __hm = require("../../lib/adapter/e5.js")
const __meta = {
  "name": "cekbodoh",
  "command": [
    "cekbodoh",
    "cektolol",
    "tololcek"
  ],
  "category": "fun",
  "desc": "Feature cekbodoh",
  "usage": ".cekbodoh",
  "limit": true
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/fun").split('\\').join('/')
module.exports = __hm.plugin("fun/cekbodoh", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/cekbodoh.js'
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
  	if (pct > 85) { comment = 'Tolol murni baghair rekayasa! Aksar bhool gaya Name khud!'; categoryVal = 'Tolol Abadi 🗿'; }
  	else if (pct > 60) { comment = 'Aksar kebalik use sendal jepit.'; categoryVal = 'Agak Kam 🤪'; }
  	else if (pct > 30) { comment = 'Kabhi kabhi lemot lekin aslinya smart.'; categoryVal = 'Lemot Sesaat 🐌'; }
  	else { comment = 'Genius! Smart tiada tanding!'; categoryVal = 'Jenius Abadi 🎓'; }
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
  		title: '🧠 Check karein KEBODOHAN / TOLOL',
  		badgeText: `📊 ${percentage}% RATE`,
  		titleBg: '#ef4444',
  		badgeBg: '#ffea00',
  		name: targetName,
  		rate: percentage,
  		categoryLabel: 'Type Kebodohan',
  		categoryValue: categoryVal,
  		descLabel: 'Note Analisis',
  		descValue: comment,
  		footerText: 'Mat tersinggung, ye sirf ke liye hiburan semata!',
  		barColor: '#f87171',
  		ppUrl
  	}).catch(() => null);
  
  	const caption = `🎯 *ʜᴀsɪʟ ᴄʜᴇᴄᴋ* 🎯\n\n` +
  		`• 👤 *ᴛᴀʀɢᴇᴛ:* ${captionTag}\n` +
  		`• 📊 *ᴘᴇʀsᴇɴᴛᴀsᴇ:* *${percentage}%*\n` +
  		`• 🏷️ *sᴛᴀᴛᴜs:* ${categoryVal}\n` +
  		`• 💬 *ᴄᴀᴛᴀᴛᴀɴ:* _"${comment}"_\n\n` +
  		`© ${global.namaBot}`;
  
  	await sock.sendMessage(m.chat, { react: { text: '🧠', key: m.key } }).catch(() => null);
  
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
  
  handler.help = ["cekbodoh"];
  handler.tags = ["fun"];
  handler.command = ["cekbodoh", "cektolol", "tololcek"];
  handler.limit = true
  
  const __hmDefault = handler;
  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  return __hmExports
})
