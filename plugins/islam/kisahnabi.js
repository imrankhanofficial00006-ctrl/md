// cr: Abdul MD
// islamic/kisahnabi — ek file: metadata + code feature (gabungan se engine2/plugins/islamic/kisahnabi.js)
const __hm = require("../../lib/adapter/e2.js")
const __meta = {
  "command": [
    "kisahnabi",
    "nabi"
  ],
  "category": "islam",
  "owner": false,
  "group": false,
  "admin": false,
  "botAdmin": false,
  "desc": "Feature kisahnabi (Abdul MD Pack)"
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/islamic").split('\\').join('/')
module.exports = __hm.plugin("islamic/kisahnabi", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/kisahnabi.js'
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
  	const nama = text?.trim();
  
  	if (!nama) {
  		return reply(`Istemal karein format:\n*${usedPrefix}${command} <naam nabi>*\n\nMisaal:\n*${usedPrefix}${command} adam*\n*${usedPrefix}${command} muhammad*`);
  	}
  
  	try {
  		await global.react?.(client, m, '🕒').catch(() => {});
  
  		const apiUrl = global.API('kyzz', '/api/islamic/kisah-nabi', { nama }, 'apikey');
  		const { data } = await axios.get(apiUrl, { timeout: 15000 });
  
  		if (!data?.status || !data?.result) {
  			await global.react?.(client, m, '❌').catch(() => {});
  			return reply(`❌ Story nabi *${nama}* nahi mila.`);
  		}
  
  		const res = data.result;
  		let desc = res.description || '';
  		if (desc.length > 3000) {
  			desc = desc.substring(0, 3000) + '...\n\n_(Story cut kyunki bohot lamba hai)_';
  		}
  
  		const caption = `📜 *STORY ${res.name.toUpperCase()}*\n\n` +
  			`👶 *Birth:* ${res.thn_kelahiran || '-'}\n` +
  			`⏳ *Age:* ${res.usia || '-'} saal\n` +
  			`📍 *Jagah:* ${res.tmp || '-'}\n\n` +
  			`📖 *Story:*\n${desc}`;
  
  		if (res.image_url && /^https?:\/\//i.test(res.image_url)) {
  			await client.sendMessage(m.chat, {
  				image: { url: res.image_url },
  				caption
  			}, { quoted: m }).catch(async () => {
  				await reply(caption);
  			});
  		} else {
  			await reply(caption);
  		}
  
  		await global.react?.(client, m, '✅').catch(() => {});
  
  	} catch (err) {
  		console.error('[STORY NABI ERROR]', err);
  		await global.react?.(client, m, '❌').catch(() => {});
  		return reply('❌ Koi error aa gaya hai waqt fetch kar raha hai Story Nabi!');
  	}
  };
  
  handler.help = ['kisahnabi <nama nabi>'];
  handler.tags = ['islamic'];
  handler.command = ['kisahnabi', 'nabi'];
  handler.limit = true;
  
  handler.register = true;
  
  const __hmDefault = handler;
  
  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  return __hmExports
})
