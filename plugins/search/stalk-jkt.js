// cr: Abdul MD
// stalker/stalk-jkt — ek file: metadata + code feature (gabungan se engine2/plugins/stalker/stalk-jkt.js)
const __hm = require("../../lib/adapter/e2.js")
const __meta = {
  "command": [
    "jkt48stalk",
    "jktstalk",
    "stalkjkt"
  ],
  "category": "search",
  "owner": false,
  "group": false,
  "admin": false,
  "botAdmin": false,
  "desc": "Feature stalkjkt (Abdul MD Pack)"
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/stalker").split('\\').join('/')
module.exports = __hm.plugin("stalker/stalk-jkt", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/stalk-jkt.js'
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
  
  	if (!text) return doReply(`🔍 *Format:* ${usedPrefix + command} <nama_member>\n*Misaal:* ${usedPrefix + command} freya`);
  
  	try {
  		if (typeof global.react === 'function') await global.react(client, m, 'loading');
  		const url = global.API('kyzz', '/api/stalker/jkt', { username: text.trim() }, 'apikey');
  		const { data } = await axios.get(url, { timeout: 15000 });
  		if (!data?.status || !data?.result) return doReply(`❌ Member JKT48 "${text}" nahi mila.`);
  
  		const r = data.result;
  		let cap = `🌸 *JKT48 MEMBER STALKER*\n\n`;
  		cap += `• *Naam:* ${r.name || r.fullname || '-'}\n`;
  		cap += `• *Panggilan:* ${r.nickname || '-'}\n`;
  		cap += `• *Team:* ${r.team || '-'}\n`;
  		cap += `• *Generasi:* ${r.generation || '-'}\n`;
  		cap += `• *Tareekh Born:* ${r.birthdate ? r.birthdate.split('T')[0] : '-'}\n`;
  		cap += `• *Golongan HP:* ${r.bloodType || '-'}\n`;
  		cap += `• *Horoskop:* ${r.horoscope || '-'}\n`;
  		cap += `• *Ooncha Body:* ${r.height || '-'}\n`;
  
  		const img = r.picture || r.avatar || r.image;
  		if (img) {
  			await client.sendMessage(m.chat, { image: { url: img }, caption: cap.trim() }, { quoted: m });
  		} else {
  			await doReply(cap.trim());
  		}
  		if (typeof global.react === 'function') await global.react(client, m, 'success');
  	} catch (e) {
  		console.error('[STALK-JKT]', e.response?.data || e);
  		if (typeof global.react === 'function') await global.react(client, m, 'error');
  		doReply(`❌ Nakaam stalk JKT48: ${e.response?.data?.error || e.message}`);
  	}
  };
  
  handler.help = ['stalkjkt <nama>'];
  handler.tags = ['stalker'];
  handler.command = /^(stalkjkt|jktstalk|jkt48stalk)$/i;
  handler.limit = true;
  handler.register = true;
  const __hmDefault = handler;
  
  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  return __hmExports
})
