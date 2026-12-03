// cr: Abdul MD
// fun/affirmation — ek file: metadata + code feature (gabungan se engine5/plugins/fun/affirmation.js)
const __hm = require("../../lib/adapter/e5.js")
const __meta = {
  "name": "affirmation",
  "command": [
    "affirmation",
    "afirmasi"
  ],
  "category": "fun",
  "desc": "Feature affirmation",
  "usage": ".affirmation",
  "limit": true
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/fun").split('\\').join('/')
module.exports = __hm.plugin("fun/affirmation", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/affirmation.js'
  const __hmExports = {};
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  
  const AFFIRMATIONS = [
  	'Kamu jauh lebih kuat dan hebat dari yang kamu kira.',
  	'Har step chota jo aap lein aaj tetaplah ek kemajuan.',
  	'Aap pantas hasil kar raha hai hal-hal accha aur happiness aaj.',
  	'Error aaj hai Teacher valuable ke liye keberhasilanmu kal.',
  	'Percaya pada dirimu sendiri, kamu mampu melewati semua tantangan.'
  ];
  
  const handler = async (m, { sock, reply }) => {
  	await sock.sendMessage(m.chat, { react: { text: '🌻', key: m.key } });
  
  	const text = `🌻 *AFIRMASI Din Ye*\n\n` +
  		`"${pick(AFFIRMATIONS)}"\n\n` +
  		`© ${global.namaBot}`;
  
  	return reply ? reply(text) : m.reply(text);
  };
  
  handler.help = ['affirmation'];
  handler.tags = ['fun'];
  handler.command = ['affirmation', 'afirmasi'];
  handler.limit = true
  
  const __hmDefault = handler;
  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  return __hmExports
})
