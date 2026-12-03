// cr: Abdul MD
// islamic/bacaansholat — ek file: metadata + code feature (gabungan se engine2/plugins/islamic/bacaansholat.js)
const __hm = require("../../lib/adapter/e2.js")
const __meta = {
  "command": [
    "bacaansholat",
    "bacaansolat"
  ],
  "category": "islam",
  "owner": false,
  "group": false,
  "admin": false,
  "botAdmin": false,
  "desc": "Feature bacaansholat (Abdul MD Pack)"
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/islamic").split('\\').join('/')
module.exports = __hm.plugin("islamic/bacaansholat", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/bacaansholat.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  /**
   * Creator : Abdul MD
   * 
   * note : don't claim this code
   */
  
  const axios = __hmDef(require("axios"));
  
  const handler = async (m, { sock, conn, reply }) => {
  	const client = sock || conn;
  
  	try {
  		await global.react?.(client, m, '🕒').catch(() => {});
  
  		const apiUrl = global.API('kyzz', '/api/islamic/bacaan-sholat', {}, 'apikey');
  		const { data } = await axios.get(apiUrl, { timeout: 15000 });
  
  		if (!data?.status || !Array.isArray(data?.result)) {
  			await global.react?.(client, m, '❌').catch(() => {});
  			return reply('❌ Nakaam fetch kar raha hai data Bacaan Namaz.');
  		}
  
  		let txt = `🕌 *BACAAN NAMAZ COMPLETE*\n\n`;
  		data.result.forEach((item, i) => {
  			txt += `*${i + 1}. ${item.nama}*\n`;
  			if (item.arabic) txt += `📖 ${item.arabic}\n`;
  			if (item.latin) txt += `🔤 _${item.latin}_\n`;
  			if (item.terjemahan) txt += `🇮🇩 ${item.terjemahan}\n`;
  			txt += `\n───────────────────\n\n`;
  		});
  
  		await reply(txt.trim());
  		await global.react?.(client, m, '✅').catch(() => {});
  
  	} catch (err) {
  		console.error('[BACAAN NAMAZ ERROR]', err);
  		await global.react?.(client, m, '❌').catch(() => {});
  		return reply('❌ Koi error aa gaya hai waqt fetch kar raha hai Bacaan Namaz!');
  	}
  };
  
  handler.help = ['bacaansholat'];
  handler.tags = ['islamic'];
  handler.command = ['bacaansholat', 'bacaansolat'];
  handler.limit = true;
  
  handler.register = true;
  
  const __hmDefault = handler;
  
  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  return __hmExports
})
