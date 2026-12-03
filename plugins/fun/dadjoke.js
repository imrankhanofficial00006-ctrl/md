// cr: Abdul MD
// fun/dadjoke — ek file: metadata + code feature (gabungan se engine5/plugins/fun/dadjoke.js)
const __hm = require("../../lib/adapter/e5.js")
const __meta = {
  "name": "dadjoke",
  "command": ["dadjoke"],
  "category": "fun",
  "desc": "Feature dadjoke",
  "usage": ".dadjoke",
  "limit": true
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/fun").split('\\').join('/')
module.exports = __hm.plugin("fun/dadjoke", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/dadjoke.js'
  const __hmExports = {};
  const DAD_JOKES = [
  	'Kenapa programmer suka alam? Karena banyak tree (pohon data)!',
  	'Kya Drink favorit Ghost? Es kunti(lanak)... eh, es Tea maksudnya.',
  	'Kyun Computer nahi kabhi Bhook lagi hai? Kyunki ho chuka ke paas hai byte!',
  	'Kyun Sea nahi kabhi pinjam Money? Kyunki ho chuka bohot "bank" (Beach)!',
  	'Kyun Duck Fried Tasty lagta hai? Kyunki maujood hai Letter B , try karein agar nahi maujood hai... toh ekek Fried!',
  	'Pocong kya jo sab se disenangi Mother-Mother? Pocongan Price!',
  	'Kyun Sun tenggelam? Kyunki nahi sakta swimming!',
  	'Animal kya jo bersaudara? Frog-beradik!',
  	'Jus kya jo sab se nahi Tasty? Just friend...',
  	'Kenapa superman bajunya ketat? Karena kalau longgar namanya super jumbo!'
  ];
  
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  
  const handler = async (m, { sock }) => {
  	await sock.sendMessage(m.chat, { react: { text: '😂', key: m.key } }).catch(() => null);
  
  	const caption = `😂 *DAD JOKE* 😂\n\n` +
  		`${pick(DAD_JOKES)}\n\n` +
  		`© ${global.namaBot}`;
  
  	return sock.sendMessage(m.chat, { text: caption }, { quoted: m });
  };
  
  handler.help = ['dadjoke'];
  handler.tags = ['fun'];
  handler.command = ['dadjoke'];
  handler.limit = true
  
  const __hmDefault = handler;
  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  return __hmExports
})
