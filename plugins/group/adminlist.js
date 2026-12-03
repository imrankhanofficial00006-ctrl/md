// cr: Abdul MD
// group/adminlist — ek file: metadata + code feature (gabungan se engine5/plugins/group/adminlist.js)
const __hm = require("../../lib/adapter/e5.js")
const __meta = {
  "name": "adminlist",
  "command": ["adminlist"],
  "category": "group",
  "desc": "Feature adminlist",
  "usage": ".adminlist",
  "group": true
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/grup").split('\\').join('/')
module.exports = __hm.plugin("grup/adminlist", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/adminlist.js'
  const __hmExports = {};
  const handler = async (m, { sock, reply, groupMetadata }) => {
  	const botName = global.namaBot;
  
  	if (!m.isGroup) {
  		return reply('Feature ye sirf sakta hai istemal hota hai di mein group.');
  	}
  
  	await sock.sendMessage(m.chat, { react: { text: '\u23F3', key: m.key } }).catch(() => null);
  
  	try {
  		const metadata = groupMetadata || await sock.groupMetadata(m.chat);
  		const participants = metadata?.participants || [];
  
  		const admins = participants
  			.filter((p) => p.admin === 'admin' || p.admin === 'superadmin')
  			.map((p) => p.id);
  
  		if (!admins.length) {
  			await sock.sendMessage(m.chat, { react: { text: '\u274C', key: m.key } }).catch(() => null);
  			return reply('Nahi maujood hai admin jo Detected Group mein ye.');
  		}
  
  		const listText = admins.map((jid, i) => `${i + 1}. @${jid.split('@')[0]}`).join('\n');
  
  		const caption = [
  			'*DAFTAR ADMIN GRUP*',
  			'----------------------------------------',
  			`*Naam Group:* ${metadata.subject || '-'}`,
  			`*Total Admin:* ${admins.length}`,
  			'',
  			listText,
  			'',
  			`© ${botName}`
  		].join('\n');
  
  		await sock.sendMessage(
  			m.chat,
  			{
  				text: caption,
  				mentions: admins
  			},
  			{ quoted: m }
  		);
  
  		await sock.sendMessage(m.chat, { react: { text: '\u2728', key: m.key } }).catch(() => null);
  
  	} catch (err) {
  		console.error('[ADMINLIST ERROR]:', err);
  		await sock.sendMessage(m.chat, { react: { text: '\u274C', key: m.key } }).catch(() => null);
  		return reply('Nakaam fetch kar raha hai list admin group.');
  	}
  };
  
  handler.help = ['adminlist', 'listadmin'];
  handler.tags = ['group'];
  handler.command = ['adminlist'];
  handler.group = true;
  
  const __hmDefault = handler;
  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  return __hmExports
})
