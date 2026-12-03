// cr: Abdul MD
// ephoto/brandcrowd — ek file: metadata + code feature (gabungan se engine5/plugins/ephoto/brandcrowd.js)
const __hm = require("../../lib/adapter/e5.js")
const __meta = {
  "name": "brandcrowd",
  "command": [
    "brandcrowd",
    "bcrowd",
    "logomaker"
  ],
  "category": "image",
  "desc": "Feature brandcrowd <Name brand>",
  "usage": ".brandcrowd <nama brand>",
  "limit": true
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/ephoto").split('\\').join('/')
module.exports = __hm.plugin("ephoto/brandcrowd", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/brandcrowd.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const brandcrowd = __hmDef(require("../../lib/ext/lib/scrape/brandcrowd.js"));
  
  const handler = async (m, { sock, text, prefix, command, reply }) => {
  	const pfx = prefix || '.';
  	const botName = global.namaBot;
  	const input = text || (m.quoted && (m.quoted.text || m.quoted.caption));
  
  	if (!input) {
  		return reply(
  			'🎨 *BRANDCROWD LOGO MAKER*\n\n' +
  			'Search karein inspirasi aur generate logo automatic ki bunyad par Name brand/effort aap.\n\n' +
  			'*Format Usage:*\n' +
  			`• \`${pfx + command} <naam brand / text>\`\n\n` +
  			'*Contoh:*\n' +
  			`• \`${pfx + command} Abdul MD Cafe\`\n` +
  			`• \`${pfx + command} Zyro Cyber\``
  		);
  	}
  
  	await sock.sendMessage(m.chat, { react: { text: '⏳', key: m.key } }).catch(() => null);
  
  	try {
  		const logos = await brandcrowd.searchLogos(input.trim());
  
  		if (!logos || !logos.length) {
  			await sock.sendMessage(m.chat, { react: { text: '❌', key: m.key } }).catch(() => null);
  			return reply(`❌ Nahi mila template logo ke liye naam: *${input.trim()}*`);
  		}
  
  		const randomLogo = logos[Math.floor(Math.random() * logos.length)];
  
  		const caption = [
  			'🎨 *BRANDCROWD LOGO DESIGN*',
  			'',
  			`• 🏷️ *Brand:* ${input.trim()}`,
  			`• 📦 *Total Options:* ${logos.length} Desain`,
  			'',
  			`Dobara type karein command \`${pfx + command}${input.trim()}\` ke liye talash kar raha variasi desain baqi.`,
  			'',
  			`© ${botName}`
  		].join('\n');
  
  		await sock.sendMessage(
  			m.chat,
  			{
  				image: { url: randomLogo },
  				caption
  			},
  			{ quoted: m }
  		);
  
  		await sock.sendMessage(m.chat, { react: { text: '✨', key: m.key } }).catch(() => null);
  
  	} catch (e) {
  		console.error('[BRANDCROWD ERROR]:', e);
  		await sock.sendMessage(m.chat, { react: { text: '❌', key: m.key } }).catch(() => null);
  		return reply(`❌ Nakaam fetch kar raha hai template logo: ${e.message || e}`);
  	}
  };
  
  handler.help = ['brandcrowd <nama brand>'];
  handler.tags = ['maker', 'internet'];
  handler.command = ['brandcrowd', 'bcrowd', 'logomaker'];
  handler.limit = true
  
  const __hmDefault = handler;
  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  return __hmExports
})
