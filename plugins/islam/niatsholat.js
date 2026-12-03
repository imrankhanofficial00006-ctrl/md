// cr: Abdul MD
// islamic/niatsholat — ek file: metadata + code feature (gabungan se engine2/plugins/islamic/niatsholat.js)
const __hm = require("../../lib/adapter/e2.js")
const __meta = {
  "command": ["niatsolat"],
  "category": "islam",
  "owner": false,
  "group": false,
  "admin": false,
  "botAdmin": false,
  "desc": "Feature niatsolat (Abdul MD Pack)"
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/islamic").split('\\').join('/')
module.exports = __hm.plugin("islamic/niatsholat", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/niatsholat.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  /**
   * Creator : Abdul MD
   * 
   * note : don't claim this code
   */
  
  const axios = __hmDef(require("axios"));
  
  const handler = async (m, { sock, conn, text, usedPrefix, command, reply }) => {
  	const client = sock || conn;
  	let waktu = text?.trim().toLowerCase() || 'Fajr';
  
  	if (waktu === 'isya' || waktu === "isya'") waktu = 'isha';
  
  	try {
  		await global.react?.(client, m, '🕒').catch(() => {});
  
  		const apiUrl = global.API('kyzz', '/api/islamic/niat-sholat', { waktu }, 'apikey');
  		const { data } = await axios.get(apiUrl, { timeout: 15000 });
  
  		if (!data?.status || !data?.result) {
  			await global.react?.(client, m, '❌').catch(() => {});
  			return reply(`❌ Niat Namaz ke liye waqt *${waktu}* nahi mila.\nOptions waqt: Fajr, Zuhr, Asr, Maghrib, isha.`);
  		}
  
  		const res = data.result;
  		const caption = `🕌 *NIAT NAMAZ ${res.waktu.toUpperCase()}*\n\n` +
  			`📖 *Arab:*\n${res.arabic}\n\n` +
  			`🔤 *Latin:*\n${res.latin}\n\n` +
  			`🇮🇩 *Translation:*\n${res.translation_id}\n\n` +
  			`💡 *Options Waqt:* Fajr, Zuhr, Asr, Maghrib, isha`;
  
  		await reply(caption);
  		await global.react?.(client, m, '✅').catch(() => {});
  
  	} catch (err) {
  		console.error('[NIAT NAMAZ ERROR]', err);
  		await global.react?.(client, m, '❌').catch(() => {});
  		return reply('❌ Koi error aa gaya hai waqt fetch kar raha hai Niat Namaz!');
  	}
  };
  
  handler.help = ['niatsholat <waktu>'];
  handler.tags = ['islamic'];
  handler.command = ['niatsolat'];
  handler.limit = true;
  
  handler.register = true;
  
  const __hmDefault = handler;
  
  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  return __hmExports
})
