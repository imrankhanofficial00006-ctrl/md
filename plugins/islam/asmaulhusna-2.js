// cr: Abdul MD
// islamic/asmaulhusna — ek file: metadata + code feature (gabungan se engine2/plugins/islamic/asmaulhusna.js)
const __hm = require("../../lib/adapter/e2.js")
const __meta = {
  "command": [
    "asma"
  ],
  "category": "islam",
  "owner": false,
  "group": false,
  "admin": false,
  "botAdmin": false,
  "desc": "Feature asma (Abdul MD Pack)"
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/islamic").split('\\').join('/')
module.exports = __hm.plugin("islamic/asmaulhusna", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/asmaulhusna.js'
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
  
  	let num = parseInt(text?.trim());
  	if (isNaN(num) || num < 1 || num > 99) {
  		num = Math.floor(Math.random() * 99) + 1;
  	}
  
  	try {
  		await global.react?.(client, m, '🕒').catch(() => {});
  
  		const apiUrl = global.API('kyzz', '/api/islamic/asmaul-husna', { nomor: num }, 'apikey');
  		const { data } = await axios.get(apiUrl, { timeout: 15000 });
  
  		if (!data?.status || !data?.result) {
  			await global.react?.(client, m, '❌').catch(() => {});
  			return reply('❌ Nakaam fetch kar raha hai data Asmaul Husna.');
  		}
  
  		const res = data.result;
  		const caption = `✨ *ASMAUL HUSNA* (${res.index}/99)\n\n` +
  			`📖 *Arab:* ${res.arabic}\n` +
  			`🔤 *Latin:* ${res.latin}\n` +
  			`🇮🇩 *Meaning (ID):* ${res.translation_id}\n` +
  			`🇬🇧 *Meaning (EN):* ${res.translation_en}\n\n` +
  			`💡 *Tips:* Type karein \`${usedPrefix}${command} 1\` - \`${usedPrefix}${command} 99\` ke liye number khaas.`;
  
  		await reply(caption);
  		await global.react?.(client, m, '✅').catch(() => {});
  
  	} catch (err) {
  		console.error('[ASMAUL HUSNA ERROR]', err);
  		await global.react?.(client, m, '❌').catch(() => {});
  		return reply('❌ Koi error aa gaya hai waqt fetch kar raha hai Asmaul Husna!');
  	}
  };
  
  handler.help = ['asmaulhusna <nomor 1-99>'];
  handler.tags = ['islamic'];
  handler.command = ['asmaulhusna', 'asma'];
  handler.limit = true;
  
  handler.register = true;
  
  const __hmDefault = handler;
  
  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  return __hmExports
})
