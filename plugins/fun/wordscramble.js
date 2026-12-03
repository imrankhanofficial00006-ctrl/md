// cr: Abdul MD
// fun/wordscramble — ek file: metadata + code feature (gabungan se engine5/plugins/fun/wordscramble.js)
const __hm = require("../../lib/adapter/e5.js")
const __meta = {
  "name": "wordscramble",
  "command": ["wordscramble", "scramble", "jawabscramble"],
  "category": "fun",
  "desc": "Feature wordscramble",
  "usage": ".wordscramble",
  "limit": true
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/fun").split('\\').join('/')
module.exports = __hm.plugin("fun/wordscramble", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/wordscramble.js'
  const __hmExports = {};
  const SESSIONS = new Map();
  
  const SCRAMBLE_DATA = [
  	{ word: 'COMPUTER', hint: 'Tool elektronik ke liye mengolah data' },
  	{ word: 'ADVENTURE', hint: 'Journey full challenge aur eksplorasi' },
  	{ word: 'PERSAHABATAN', hint: 'Connection paas aur tulus deliver Dost' },
  	{ word: 'HAPPINESS', hint: 'Feeling khush, sukoon, aur puas' },
  	{ word: 'TEKNOLOGI', hint: 'Science terapan ke liye memudahkan Life insaan' },
  	{ word: 'IMAJINASI', hint: 'Power khayal ya kreativitas mein thought' },
  	{ word: 'PROGRAMMER', hint: 'Profession Creator aur Developer Device naram' },
  	{ word: 'KECERDASAN', hint: 'Skill soch raha hai aur complete kar raha hai Issue' },
  	{ word: 'ASTRONOT', hint: 'Log jo dilatih ke liye menjelajahi Outer Space' },
  	{ word: 'NUSANTARA', hint: 'Sebutan kepulauan mein Region Indonesia' },
  	{ word: 'MATH', hint: 'Science ke bare mein bilangan, Formula, aur kalkulasi' },
  	{ word: 'SMARTPHONE', hint: 'Mobile Phone smart ke sath beragam Feature aur App' },
  	{ word: 'LABORATORIUM', hint: 'Room sirf ke liye riset aur eksperimen ilmiah' },
  	{ word: 'HEMISFER', hint: 'Belahan Ball Earth ya Brain' },
  	{ word: 'FOTOSINTESIS', hint: 'Process Plant Green create kar raha hai makanannya khud' }
  ];
  
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const randInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
  
  function scrambleWord(word) {
  	const arr = word.split('');
  	for (let i = arr.length - 1; i > 0; i--) {
  		const j = randInt(0, i);
  		[arr[i], arr[j]] = [arr[j], arr[i]];
  	}
  	return arr.join('');
  }
  
  const handler = async (m, { sock, text, args, usedPrefix, command }) => {
  	const cmd = command.toLowerCase();
  	const prefix = usedPrefix || '.';
  
  	if (cmd === 'wordscramble' || cmd === 'scramble' || cmd === 'tebakkata') {
  		const item = pick(SCRAMBLE_DATA);
  		SESSIONS.set(m.chat, item.word.toLowerCase());
  
  		await sock.sendMessage(m.chat, { react: { text: '🔀', key: m.key } }).catch(() => null);
  
  		const message = `🔀 *GUESS WORD RANDOM* 🔀\n\n` +
  			`Arrangement Letter: *${scrambleWord(item.word)}*\n` +
  			`💡 Hint: _${item.hint}_\n\n` +
  			`Jawab ke sath: *${prefix}jawabscramble [Word]*\n\n` +
  			`© ${global.namaBot}`;
  
  		return sock.sendMessage(m.chat, { text: message }, { quoted: m });
  	}
  
  	if (cmd === 'jawabscramble') {
  		const ans = (args.join(' ') || text || '').toLowerCase().trim();
  		const correct = SESSIONS.get(m.chat);
  
  		if (!correct) {
  			return sock.sendMessage(m.chat, {
  				text: `❌ Abhi nahi maujood hai game on chat mein ye!\nType karein *${prefix}wordscramble* ke liye start kar raha hai game naya.\n\n© ${global.namaBot}`
  			}, { quoted: m });
  		}
  
  		if (!ans) {
  			return sock.sendMessage(m.chat, {
  				text: `📌 *Format Ghalat!*\nType karein Word tebakanmu: *${prefix}jawabscramble <kata>*\n\nMisaal: *${prefix}jawabscramble Computer*\n\n© ${global.namaBot}`
  			}, { quoted: m });
  		}
  
  		if (ans === correct) {
  			SESSIONS.delete(m.chat);
  			await sock.sendMessage(m.chat, { react: { text: '🎉', key: m.key } }).catch(() => null);
  
  			const message = `🎉 *Sahi BOHOT!* 🎉\n\n` +
  				`Word jo exact hai: *${correct.toUpperCase()}*! Hebat!\n\n` +
  				`© ${global.namaBot}`;
  
  			return sock.sendMessage(m.chat, { text: message }, { quoted: m });
  		} else {
  			await sock.sendMessage(m.chat, { react: { text: '❌', key: m.key } }).catch(() => null);
  
  			const message = `❌ *Ghalat!*\n\n` +
  				`Tebakanmu abhi nahi exact, chalein koshish karein Guess karein dobara!\n\n` +
  				`© ${global.namaBot}`;
  
  			return sock.sendMessage(m.chat, { text: message }, { quoted: m });
  		}
  	}
  };
  
  handler.help = ['wordscramble', 'jawabscramble'];
  handler.tags = ['fun'];
  handler.command = ['wordscramble', 'scramble', 'jawabscramble'];
  handler.limit = true
  
  const __hmDefault = handler;
  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  return __hmExports
})
