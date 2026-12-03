// cr: Abdul MD
// islamic/tafsir — ek file: metadata + code feature (gabungan se engine2/plugins/islamic/tafsir.js)
const __hm = require("../../lib/adapter/e2.js")
const __meta = {
  "command": [
    "tafsir"
  ],
  "category": "islam",
  "owner": false,
  "group": false,
  "admin": false,
  "botAdmin": false,
  "desc": "Feature tafsir (Abdul MD Pack)"
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/islamic").split('\\').join('/')
module.exports = __hm.plugin("islamic/tafsir", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/tafsir.js'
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
  	const query = text?.trim();
  
  	if (!query) {
  		return reply(`Istemal karein format:\n*${usedPrefix}${command} <kata key>*\n\nMisaal:\n*${usedPrefix}${command} sabar*`);
  	}
  
  	try {
  		await global.react?.(client, m, '🕒').catch(() => {});
  
  		const apiUrl = global.API('kyzz', '/api/islamic/tafsir', { query }, 'apikey');
  		const { data } = await axios.get(apiUrl, { timeout: 15000 });
  
  		if (!data?.status || !Array.isArray(data?.result) || data.result.length === 0) {
  			await global.react?.(client, m, '❌').catch(() => {});
  			return reply(`❌ Tafsir ke sath Word key *"${query}"* nahi mila.`);
  		}
  
  		let txt = `📖 *TAFSIR AL-QUR'AN*\n🔍 *Word Key:* ${query}\n📊 *Total:* ${data.count || data.result.length} nateeja\n\n`;
  
  		data.result.forEach((item, i) => {
  			let t = item.tafsir || '';
  			if (t.length > 700) {
  				t = t.substring(0, 700) + '...';
  			}
  			txt += `*${i + 1}. Surah ${item.surah} (Ayat ${item.nomorAyat})*\n${t}\n\n───────────────────\n\n`;
  		});
  
  		await reply(txt.trim());
  		await global.react?.(client, m, '✅').catch(() => {});
  
  	} catch (err) {
  		console.error('[TAFSIR ERROR]', err);
  		await global.react?.(client, m, '❌').catch(() => {});
  		return reply('❌ Koi error aa gaya hai waqt talash kar raha Tafsir!');
  	}
  };
  
  handler.help = ['tafsir <kata kunci>'];
  handler.tags = ['islamic'];
  handler.command = ['tafsir'];
  handler.limit = true;
  
  handler.register = true;
  
  const __hmDefault = handler;
  
  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  return __hmExports
})
