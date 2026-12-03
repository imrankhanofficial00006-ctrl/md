// cr: Abdul MD
// fun/konspirasi — ek file: metadata + code feature (gabungan se engine5/plugins/fun/konspirasi.js)
const __hm = require("../../lib/adapter/e5.js")
const __meta = {
  "name": "konspirasi",
  "command": [
    "konspirasi",
    "conspiracy"
  ],
  "category": "fun",
  "desc": "Feature konspirasi",
  "usage": ".konspirasi",
  "limit": true
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/fun").split('\\').join('/')
module.exports = __hm.plugin("fun/konspirasi", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/konspirasi.js'
  const __hmExports = {};
  const CONSPIRACY_FUN = [
  	'Burung itu sebenarnya drone pengawas pemerintah.',
  	'Cat sleep 16 jam sehari kyunki merencanakan dominasi World.',
  	'Har baar WiFi slow, wo kyunki Neighbor dobara download Nature Universe paralel.',
  	'Tamam kaus Foot jo missing mein Engine wash asal mein diculik dimensi doosra.',
  	'Month asal mein hai Satellite buatan raksasa jo used ke liye pemancar Dream insaan.',
  	'Cermin di rumah kita sebenarnya pintu ke dimensi lain yang cuma terbuka kalau kita gak lihat.'
  ];
  
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  
  const handler = async (m, { sock }) => {
  	await sock.sendMessage(m.chat, { react: { text: '👽', key: m.key } }).catch(() => null);
  
  	const caption = `👽 *TEORI KONSPIRASI RANDOM* 👽\n\n` +
  		`${pick(CONSPIRACY_FUN)}\n\n` +
  		`_(murni ke liye hiburan ya!)_\n\n` +
  		`© ${global.namaBot}`;
  
  	return sock.sendMessage(m.chat, { text: caption }, { quoted: m });
  };
  
  handler.help = ['konspirasi'];
  handler.tags = ['fun'];
  handler.command = ['konspirasi', 'conspiracy'];
  handler.limit = true
  
  const __hmDefault = handler;
  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  return __hmExports
})
