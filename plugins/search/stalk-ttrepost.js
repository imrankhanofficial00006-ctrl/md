// cr: Abdul MD
// stalker/stalk-ttrepost — ek file: metadata + code feature (gabungan se engine2/plugins/stalker/stalk-ttrepost.js)
const __hm = require("../../lib/adapter/e2.js")
const __meta = {
  "command": [
    "stalkttrepost",
    "ttrepost"
  ],
  "category": "search",
  "owner": false,
  "group": false,
  "admin": false,
  "botAdmin": false,
  "desc": "Feature stalkttrepost (Abdul MD Pack)"
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/stalker").split('\\').join('/')
module.exports = __hm.plugin("stalker/stalk-ttrepost", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/stalk-ttrepost.js'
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
  
  	if (!text) return doReply(`🔍 *Format:* ${usedPrefix + command} <username>\n*Misaal:* ${usedPrefix + command} dimeh493`);
  
  	try {
  		if (typeof global.react === 'function') await global.react(client, m, 'loading');
  		const url = global.API('kyzz', '/api/stalker/tiktok-repost', { username: text.replace(/^@/, '').trim() }, 'apikey');
  		const { data } = await axios.get(url, { timeout: 15000 });
  		if (!data?.status || !data?.result) return doReply(`❌ Data repost TikTok "${text}" nahi mila.`);
  
  		const r = data.result;
  		let cap = `🔁 *TIKTOK REPOST VIEWER*\n\n`;
  		cap += `• *Username:* ${data.username || text}\n`;
  		if (Array.isArray(r)) {
  			cap += `• *Total Repost:* ${r.length}\n\n`;
  			for (const [i, item] of r.slice(0, 5).entries()) {
  				cap += `*${i + 1}.* ${item.title || item.desc || 'Video'}\n> ${item.url || item.videoUrl || '-'}\n\n`;
  			}
  		} else {
  			cap += `• *Nateeja:* ${JSON.stringify(r).slice(0, 300)}\n`;
  		}
  
  		await doReply(cap.trim());
  		if (typeof global.react === 'function') await global.react(client, m, 'success');
  	} catch (e) {
  		console.error('[STALK-TTREPOST]', e.response?.data || e);
  		if (typeof global.react === 'function') await global.react(client, m, 'error');
  		doReply(`❌ Nakaam lein repost TikTok: ${e.response?.data?.error || e.message}`);
  	}
  };
  
  handler.help = ['stalkttrepost <username>'];
  handler.tags = ['stalker'];
  handler.command = /^(stalkttrepost|ttrepost)$/i;
  handler.limit = true;
  handler.register = true;
  const __hmDefault = handler;
  
  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  return __hmExports
})
