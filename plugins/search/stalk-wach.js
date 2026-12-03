// cr: Abdul MD
// stalker/stalk-wach — ek file: metadata + code feature (gabungan se engine2/plugins/stalker/stalk-wach.js)
const __hm = require("../../lib/adapter/e2.js")
const __meta = {
  "command": [
    "stalkwach",
    "wachstalk"
  ],
  "category": "search",
  "owner": false,
  "group": false,
  "admin": false,
  "botAdmin": false,
  "desc": "Feature stalkwach (Abdul MD Pack)"
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/stalker").split('\\').join('/')
module.exports = __hm.plugin("stalker/stalk-wach", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/stalk-wach.js'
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
  
  	if (!text) return doReply(`🔍 *Format:* ${usedPrefix + command} <link_saluran>\n*Misaal:* ${usedPrefix + command} https://whatsapp.com/channel/0029Vb7JOvhEwEjnQgO8Ui3d`);
  
  	try {
  		if (typeof global.react === 'function') await global.react(client, m, 'loading');
  		const url = global.API('kyzz', '/api/stalker/wa-sl-stalk', { url: text.trim() }, 'apikey');
  		const { data } = await axios.get(url, { timeout: 15000 });
  		if (!data?.status || !data?.result) return doReply(`❌ Channel WhatsApp nahi mila ya link ghalat.`);
  
  		const r = data.result;
  		let cap = `📢 *WHATSAPP CHANNEL STALKER*\n\n`;
  		cap += `• *Naam Channel:* ${r.name || '-'}\n`;
  		cap += `• *Tafseel:* ${r.desc || r.description || '-'}\n`;
  		if (r.followers) cap += `• *Followers:* ${r.followers}\n`;
  		if (r.role) cap += `• *Role:* ${r.role}\n`;
  		if (r.verified !== undefined) cap += `• *Verified:* ${r.verified ? 'Ya ✔️' : 'Nahi'}\n`;
  
  		const img = r.image || r.avatar;
  		if (img) {
  			await client.sendMessage(m.chat, { image: { url: img }, caption: cap.trim() }, { quoted: m });
  		} else {
  			await doReply(cap.trim());
  		}
  		if (typeof global.react === 'function') await global.react(client, m, 'success');
  	} catch (e) {
  		console.error('[STALK-WACH]', e.response?.data || e);
  		if (typeof global.react === 'function') await global.react(client, m, 'error');
  		doReply(`❌ Nakaam stalk Channel WhatsApp: ${e.response?.data?.error || e.message}`);
  	}
  };
  
  handler.help = ['stalkwach <link_saluran>'];
  handler.tags = ['stalker'];
  handler.command = /^(stalkwach|wachstalk)$/i;
  handler.limit = true;
  handler.register = true;
  const __hmDefault = handler;
  
  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  return __hmExports
})
