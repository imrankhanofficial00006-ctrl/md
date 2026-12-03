// cr: Abdul MD
// stalker/stalk-tiktok — ek file: metadata + code feature (gabungan se engine2/plugins/stalker/stalk-tiktok.js)
const __hm = require("../../lib/adapter/e2.js")
const __meta = {
  "command": [
    "stalktiktok"
  ],
  "category": "search",
  "owner": false,
  "group": false,
  "admin": false,
  "botAdmin": false,
  "desc": "Feature stalktiktok (Abdul MD Pack)"
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/stalker").split('\\').join('/')
module.exports = __hm.plugin("stalker/stalk-tiktok", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/stalk-tiktok.js'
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
  
  	if (!text) return doReply(`🔍 *Format:* ${usedPrefix + command} <username>\n*Misaal:* ${usedPrefix + command} mrbeast`);
  
  	try {
  		if (typeof global.react === 'function') await global.react(client, m, 'loading');
  		const url = global.API('kyzz', '/api/stalker/tiktok', { username: text.replace(/^@/, '').trim() }, 'apikey');
  		const { data } = await axios.get(url, { timeout: 15000 });
  		if (!data?.status || !data?.result) return doReply(`❌ Account TikTok "${text}" nahi mila.`);
  
  		const r = data.result;
  		let cap = `🎵 *TIKTOK STALKER*\n\n`;
  		cap += `• *Nickname:* ${r.nickname || '-'}\n`;
  		cap += `• *Username:* ${r.username || text}\n`;
  		cap += `• *Bio:* ${r.signature || r.bio || '-'}\n`;
  		cap += `• *Followers:* ${r.followers ?? r.followerCount ?? '-'}\n`;
  		cap += `• *Following:* ${r.following ?? r.followingCount ?? '-'}\n`;
  		cap += `• *Likes:* ${r.likes ?? r.heartCount ?? '-'}\n`;
  		cap += `• *Total Video:* ${r.videoCount ?? '-'}\n`;
  		cap += `• *Verified:* ${r.verified ? 'Ya ✔️' : 'Nahi'}\n`;
  		cap += `• *Account Privat:* ${r.privateAccount ? 'Ya 🔒' : 'Nahi 🔓'}\n`;
  
  		const avatar = r.avatarLarger || r.avatar || r.avatarThumb;
  		if (avatar) {
  			await client.sendMessage(m.chat, { image: { url: avatar }, caption: cap.trim() }, { quoted: m });
  		} else {
  			await doReply(cap.trim());
  		}
  		if (typeof global.react === 'function') await global.react(client, m, 'success');
  	} catch (e) {
  		console.error('[STALK-TIKTOK]', e.response?.data || e);
  		if (typeof global.react === 'function') await global.react(client, m, 'error');
  		doReply(`❌ Nakaam stalk TikTok: ${e.response?.data?.error || e.message}`);
  	}
  };
  
  handler.help = ['stalktiktok <username>'];
  handler.tags = ['stalker'];
  handler.command = /^(stalktiktok|tiktokstalk)$/i;
  handler.limit = true;
  handler.register = true;
  const __hmDefault = handler;
  
  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  return __hmExports
})
