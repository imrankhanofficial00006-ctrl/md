// cr: Abdul MD
// fun/guesshilo — ek file: metadata + code feature (gabungan se engine5/plugins/fun/guesshilo.js)
const __hm = require("../../lib/adapter/e5.js")
const __meta = {
  "name": "guesshilo",
  "command": ["guesshilo", "tebakhilo"],
  "category": "fun",
  "desc": "Feature guesshilo",
  "usage": ".guesshilo",
  "limit": true
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/fun").split('\\').join('/')
module.exports = __hm.plugin("fun/guesshilo", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/guesshilo.js'
  const __hmExports = {};
  const SESSIONS = new Map();
  const randInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
  
  const handler = async (m, { sock, args, usedPrefix, command }) => {
  	const cmd = command.toLowerCase();
  	const prefix = usedPrefix || '.';
  
  	if (cmd === 'guesshilo' || cmd === 'hilo') {
  		const target = randInt(1, 100);
  		SESSIONS.set(m.chat, target);
  
  		await sock.sendMessage(m.chat, { react: { text: '🔢', key: m.key } }).catch(() => null);
  
  		const text = `🔢 *HIGHER OR LOWER* 🔢\n\n` +
  			`Main ke paas hai number khufiya darmiyan 1 pahunch gaya 100.\n` +
  			`Jawab ke sath: *${prefix}tebakhilo [number]*, bot hoga memberitahu kya number rahasianya zyada ooncha ya zyada neecha.\n\n` +
  			`© ${global.namaBot}`;
  
  		return sock.sendMessage(m.chat, { text }, { quoted: m });
  	}
  
  	if (cmd === 'tebakhilo') {
  		const guess = parseInt(args[0]);
  		const target = SESSIONS.get(m.chat);
  
  		if (target === undefined) {
  			return sock.sendMessage(m.chat, {
  				text: `❌ Abhi nahi maujood hai game on di obrolan ye!\nType karein *${prefix}guesshilo* ke liye start kar raha hai game naya.\n\n© ${global.namaBot}`
  			}, { quoted: m });
  		}
  
  		if (isNaN(guess)) {
  			return sock.sendMessage(m.chat, {
  				text: `📌 *Format Ghalat!*\nIstemal ka tareeqa: *${prefix}tebakhilo [number]*\n\nMisaal: *${prefix}tebakhilo 50*\n\n© ${global.namaBot}`
  			}, { quoted: m });
  		}
  
  		if (guess === target) {
  			SESSIONS.delete(m.chat);
  			await sock.sendMessage(m.chat, { react: { text: '🎉', key: m.key } }).catch(() => null);
  
  			const text = `🎉 *EXACT BOHOT!* 🎉\n\n` +
  				`Tebakanmu sahi, number rahasianya waqai *${target}*!\n` +
  				`Shukriya ho chuka playing.\n\n` +
  				`© ${global.namaBot}`;
  
  			return sock.sendMessage(m.chat, { text }, { quoted: m });
  		} else if (guess < target) {
  			await sock.sendMessage(m.chat, { react: { text: '📈', key: m.key } }).catch(() => null);
  
  			const text = `📈 *Zyada OONCHA!*\n\n` +
  				`Number khufiya zyada *OONCHA* se *${guess}*! Koshish karein Guess karein dobara.\n\n` +
  				`© ${global.namaBot}`;
  
  			return sock.sendMessage(m.chat, { text }, { quoted: m });
  		} else {
  			await sock.sendMessage(m.chat, { react: { text: '📉', key: m.key } }).catch(() => null);
  
  			const text = `📉 *Zyada NEECHA!*\n\n` +
  				`Number khufiya zyada *NEECHA* se *${guess}*! Koshish karein Guess karein dobara.\n\n` +
  				`© ${global.namaBot}`;
  
  			return sock.sendMessage(m.chat, { text }, { quoted: m });
  		}
  	}
  };
  
  handler.help = ['guesshilo', 'tebakhilo'];
  handler.tags = ['fun'];
  handler.command = ['guesshilo', 'tebakhilo'];
  handler.limit = true
  
  const __hmDefault = handler;
  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  return __hmExports
})
