// cr: Abdul MD
// fun/trivia — ek file: metadata + code feature (gabungan se engine5/plugins/fun/trivia.js)
const __hm = require("../../lib/adapter/e5.js")
const __meta = {
  "name": "trivia",
  "command": [
    "trivia",
    "jawabtrivia"
  ],
  "category": "fun",
  "desc": "Feature trivia",
  "usage": ".trivia",
  "limit": true
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/fun").split('\\').join('/')
module.exports = __hm.plugin("fun/trivia", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/trivia.js'
  const __hmExports = {};
  const SESSIONS = new Map();
  
  const TRIVIA = [
  	{ q: 'Kya Mother City Japan?', a: 'tokyo' },
  	{ q: 'Kitna Amount benua duniya mein?', a: '7' },
  	{ q: 'Planet kya jo dijuluki Planet Red?', a: 'mars' },
  	{ q: 'Kya Name Eye Money Japan?', a: 'yen' },
  	{ q: 'Animal kya jo dijuluki King Forest?', a: 'Lion' },
  	{ q: 'Kitna Amount Day mein Year kabisat?', a: '366' },
  	{ q: 'Kya Language pemrograman jo created ki taraf se Brendan Eich?', a: 'javascript' },
  	{ q: 'Kya Name gas jo dihirup insaan ke liye bernapas?', a: 'Oxygen' },
  	{ q: 'Kaun President pehla Republik Indonesia?', a: 'soekarno' },
  	{ q: 'Kya mamalia Biggest duniya mein?', a: 'Whale Blue' },
  	{ q: 'Unsur Chemistry ke sath Symbol Au hai?', a: 'Gold' },
  	{ q: 'Kitna Amount Color par Rainbow?', a: '7' },
  	{ q: 'Mountain Highest duniya mein hai?', a: 'everest' },
  	{ q: 'Organ Body insaan jo kaam karta hai memompa HP hai?', a: 'Heart' },
  	{ q: 'Kya Mother City Country Australia?', a: 'canberra' },
  	{ q: 'Penemu Lamp pijar hai?', a: 'thomas alva edison' },
  	{ q: 'Kya Name candi Buddha Biggest duniya mein jo maujood hai Indonesia mein?', a: 'borobudur' },
  	{ q: 'Island Biggest Indonesia mein hai Island?', a: 'papua' },
  	{ q: 'Kya Name Tool Music gesek berkulit Wood ke sath 4 senar?', a: 'biola' },
  	{ q: 'Kitna Side jo dimiliki wake up Space Cube?', a: '6' },
  	{ q: 'Country kaunsa jo famous ke sath Tower Pisa?', a: 'Italy' },
  	{ q: 'Kaun hai penemu teori relativitas?', a: 'albert einstein' },
  	{ q: 'Bird jo nahi kar sakte fly lekin clever swimming mein Pole hai?', a: 'penguin' },
  	{ q: 'Earth spinning par porosnya kaha jata hai?', a: 'rotasi' },
  	{ q: 'Kya Eye Money Country Korea South?', a: 'won' }
  ];
  
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  
  const handler = async (m, { sock, text, args, usedPrefix, command }) => {
  	const cmd = command.toLowerCase();
  	const prefix = usedPrefix || '.';
  
  	if (cmd === 'trivia') {
  		const item = pick(TRIVIA);
  		SESSIONS.set(m.chat, item.a.toLowerCase());
  
  		await sock.sendMessage(m.chat, { react: { text: '🧠', key: m.key } }).catch(() => null);
  
  		const message = `🧠 *TRIVIA TIME!* 🧠\n\n` +
  			`${item.q}\n\n` +
  			`Jawab ke sath: *${prefix}jawabtrivia [jawab]*\n\n` +
  			`© ${global.namaBot}`;
  
  		return sock.sendMessage(m.chat, { text: message }, { quoted: m });
  	}
  
  	if (cmd === 'jawabtrivia') {
  		const ans = (args.join(' ') || text || '').toLowerCase().trim();
  		const correct = SESSIONS.get(m.chat);
  
  		if (!correct) {
  			return sock.sendMessage(m.chat, {
  				text: `❌ Abhi nahi maujood hai trivia on chat mein ye!\nType karein *${prefix}trivia* ke liye start kar raha hai sawal naya.\n\n© ${global.namaBot}`
  			}, { quoted: m });
  		}
  
  		if (!ans) {
  			return sock.sendMessage(m.chat, {
  				text: `📌 *Format Ghalat!*\nType karein jawabanmu: *${prefix}jawabtrivia <jawab>*\n\nMisaal: *${prefix}jawabtrivia tokyo*\n\n© ${global.namaBot}`
  			}, { quoted: m });
  		}
  
  		if (ans === correct) {
  			SESSIONS.delete(m.chat);
  			await sock.sendMessage(m.chat, { react: { text: '🎉', key: m.key } }).catch(() => null);
  
  			const message = `🎉 *Sahi BOHOT!* 🎉\n\n` +
  				`Jawab aap exact: *${correct.toUpperCase()}*!\n` +
  				`Aap smart bohot, lagatar asah wawasanmu!\n\n` +
  				`© ${global.namaBot}`;
  
  			return sock.sendMessage(m.chat, { text: message }, { quoted: m });
  		} else {
  			await sock.sendMessage(m.chat, { react: { text: '❌', key: m.key } }).catch(() => null);
  
  			const message = `❌ *Jawab Ghalat!*\n\n` +
  				`Koshish karein Guess karein dobara ya type karein *${prefix}trivia* ke liye change kar raha hai Question naya.\n\n` +
  				`© ${global.namaBot}`;
  
  			return sock.sendMessage(m.chat, { text: message }, { quoted: m });
  		}
  	}
  };
  
  handler.help = ['trivia', 'jawabtrivia'];
  handler.tags = ['fun'];
  handler.command = ['trivia', 'jawabtrivia'];
  handler.limit = true
  
  const __hmDefault = handler;
  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  return __hmExports
})
