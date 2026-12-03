// cr: Abdul MD
// stalker/stalk-tguser — ek file: metadata + code feature (gabungan se engine2/plugins/stalker/stalk-tguser.js)
const __hm = require("../../lib/adapter/e2.js")
const __meta = {
  "command": [
    "stalktg",
    "tgstalk"
  ],
  "category": "search",
  "owner": false,
  "group": false,
  "admin": false,
  "botAdmin": false,
  "desc": "Feature stalktg (Abdul MD Pack)"
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/stalker").split('\\').join('/')
module.exports = __hm.plugin("stalker/stalk-tguser", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/stalk-tguser.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  /**
   * Creator : Abdul MD
   * 
   * note : don't claim this code
   */
  
  const axios = __hmDef(require("axios"));
  
  let handler = async (m, { conn, sock, text, usedPrefix, command, reply }) => {
  	const client = conn || sock;
  	const doReply = typeof reply === 'function' ? reply : typeof m.reply === 'function' ? m.reply.bind(m) : (txt) => client.sendMessage(m.chat, { text: txt }, { quoted: m });
  
  	if (!text) return doReply(`🔍 *Format:* ${usedPrefix + command} <username_user>\n*Misaal:* ${usedPrefix + command} alex`);
  
  	try {
  		if (typeof global.react === 'function') await global.react(client, m, 'loading');
  		const url = global.API('kyzz', '/api/stalker/telegram-user', { username: text.replace(/^@/, '').trim() }, 'apikey');
  		const { data } = await axios.get(url, { timeout: 15000 });
  		if (!data?.status && !data?.username && !data?.name) return doReply(`❌ User Telegram "${text}" nahi mila.`);
  
  		const r = data.result || data;
  		let cap = `👤 *TELEGRAM USER STALKER*\n\n`;
  		cap += `• *Naam:* ${r.name || r.title || '-'}\n`;
  		cap += `• *Username:* @${r.username || text}\n`;
  		cap += `• *Bio:* ${r.bio || r.description || '-'}\n`;
  		if (r.id) cap += `• *ID:* ${r.id}\n`;
  
  		const img = r.photoUrl || r.avatar;
  		if (img) {
  			await client.sendMessage(m.chat, { image: { url: img }, caption: cap.trim() }, { quoted: m });
  		} else {
  			await doReply(cap.trim());
  		}
  		if (typeof global.react === 'function') await global.react(client, m, 'success');
  	} catch (e) {
  		console.error('[STALK-TGUSER]', e.response?.data || e);
  		if (typeof global.react === 'function') await global.react(client, m, 'error');
  		doReply(`❌ Nakaam stalk User Telegram: ${e.response?.data?.error || e.message}`);
  	}
  };
  
  handler.help = ['stalktg <username>'];
  handler.tags = ['stalker'];
  handler.command = /^(stalktg|tgstalk)$/i;
  handler.limit = true;
  handler.register = true;
  const __hmDefault = handler;
  
  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  return __hmExports
})
