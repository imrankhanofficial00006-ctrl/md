// cr: Abdul MD
// fun/wordofday — ek file: metadata + code feature (gabungan se engine5/plugins/fun/wordofday.js)
const __hm = require("../../lib/adapter/e5.js")
const __meta = {
  "name": "wordofday",
  "command": [
    "wordofday",
    "katabijak"
  ],
  "category": "fun",
  "desc": "Feature wordofday",
  "usage": ".wordofday",
  "limit": true
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/fun").split('\\').join('/')
module.exports = __hm.plugin("fun/wordofday", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/wordofday.js'
  const __hmExports = {};
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  
  const WORDS = [
  	{ word: 'Serendipity', meaning: 'Find kiya koi cheez jo khoobsurat ya accha baghair direncanakan pehle wala.' },
  	{ word: 'Petrichor', meaning: 'Aroma khas aur menenangkan se Soil ke baad Rain pehla down.' },
  	{ word: 'Ephemeral', meaning: 'Koi cheez jo ongoing bohot singkat lekin chhod diya beauty.' },
  	{ word: 'Wanderlust', meaning: 'Hasrat aur dorongan strong ke liye lagatar menjelajah aur bepergian jagah par naya.' },
  	{ word: 'Resilience', meaning: 'Skill ke liye bangkit aur pulih wapas waqt menghadapi difficulty.' },
  	{ word: 'Euphoria', meaning: 'Feeling khush aur khush jo external normal meluap-luap.' }
  ];
  
  const handler = async (m, { sock }) => {
  	await sock.sendMessage(m.chat, { react: { text: '📖', key: m.key } }).catch(() => null);
  
  	const w = pick(WORDS);
  	const caption = `📖 *WORD Din Ye* 📖\n\n` +
  		`*${w.word}*\n` +
  		`_${w.meaning}_\n\n` +
  		`© ${global.namaBot}`;
  
  	return sock.sendMessage(m.chat, { text: caption }, { quoted: m });
  };
  
  handler.help = ['wordofday'];
  handler.tags = ['fun'];
  handler.command = ['wordofday', 'katabijak'];
  handler.limit = true
  
  const __hmDefault = handler;
  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  return __hmExports
})
