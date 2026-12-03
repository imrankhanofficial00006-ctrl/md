// cr: Abdul MD
// islamic/ayatkursi — ek file: metadata + code feature (gabungan se engine2/plugins/islamic/ayatkursi.js)
const __hm = require("../../lib/adapter/e2.js")
const __meta = {
  "command": [
    "akursi",
    "ayatkursi"
  ],
  "category": "islam",
  "owner": false,
  "group": false,
  "admin": false,
  "botAdmin": false,
  "desc": "Feature ayatkursi (Abdul MD Pack)"
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/islamic").split('\\').join('/')
module.exports = __hm.plugin("islamic/ayatkursi", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/ayatkursi.js'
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
  
  		const apiUrl = global.API('kyzz', '/api/islamic/ayat-kursi', {}, 'apikey');
  		const { data } = await axios.get(apiUrl, { timeout: 15000 });
  
  		if (!data?.status || !data?.result) {
  			await global.react?.(client, m, '❌').catch(() => {});
  			return reply('❌ Nakaam fetch kar raha hai data Ayat Chair.');
  		}
  
  		const res = data.result;
  		const caption = `🕋 *AYAT CHAIR*\n` +
  			`📜 *Surah:* ${res.surah} (Ayat ${res.ayat})\n\n` +
  			`📖 *Arab:*\n${res.arabic}\n\n` +
  			`🔤 *Latin:*\n${res.latin}\n\n` +
  			`🇮🇩 *Translation:*\n${res.translation_id}`;
  
  		await reply(caption);
  		await global.react?.(client, m, '✅').catch(() => {});
  
  	} catch (err) {
  		console.error('[AYAT CHAIR ERROR]', err);
  		await global.react?.(client, m, '❌').catch(() => {});
  		return reply('❌ Koi error aa gaya hai waqt fetch kar raha hai Ayat Chair!');
  	}
  };
  
  handler.help = ['ayatkursi'];
  handler.tags = ['islamic'];
  handler.command = ['ayatkursi', 'akursi'];
  handler.limit = true;
  
  handler.register = true;
  
  const __hmDefault = handler;
  
  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  return __hmExports
})
