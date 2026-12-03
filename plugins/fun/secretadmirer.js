// cr: Abdul MD
// fun/secretadmirer — ek file: metadata + code feature (gabungan se engine5/plugins/fun/secretadmirer.js)
const __hm = require("../../lib/adapter/e5.js")
const __meta = {
  "name": "secretadmirer",
  "command": [
    "secretadmirer"
  ],
  "category": "fun",
  "desc": "Feature secretadmirer",
  "usage": ".secretadmirer",
  "limit": true
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/fun").split('\\').join('/')
module.exports = __hm.plugin("fun/secretadmirer", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/secretadmirer.js'
  const __hmExports = {};
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  
  const LINES = [
  	'Seseorang di grup ini diam-diam selalu memperhatikan chat kamu.',
  	'Maujood hai jo hamesha muskurana waqt dekh raha hai Profile Photo ya pesanmu.',
  	'Koi shakhs save kar raha hai Message lucumu ke taur par favorit.',
  	'Ada seseorang yang merasa hari-harinya lebih berwarna karena kamu.'
  ];
  
  const handler = async (m, { sock }) => {
  	await sock.sendMessage(m.chat, { react: { text: '💌', key: m.key } }).catch(() => null);
  
  	const caption = `💌 *Paigham MISTERIUS* 💌\n\n` +
  		`"${pick(LINES)}"\n\n` +
  		`© ${global.namaBot}`;
  
  	return sock.sendMessage(m.chat, { text: caption }, { quoted: m });
  };
  
  handler.help = ['secretadmirer'];
  handler.tags = ['fun'];
  handler.command = ['secretadmirer'];
  handler.limit = true
  
  const __hmDefault = handler;
  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  return __hmExports
})
