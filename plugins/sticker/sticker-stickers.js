// cr: Abdul MD
// sticker/sticker-stickers — ek file: metadata + code feature (gabungan se engine2/plugins/sticker/sticker-stickers.js)
const __hm = require("../../lib/adapter/e2.js")
const __meta = {
  "command": [
    "stickergif",
    "stikergif"
  ],
  "category": "sticker",
  "owner": false,
  "group": false,
  "admin": false,
  "botAdmin": false,
  "desc": "Feature stickergif (Abdul MD Pack)"
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/sticker").split('\\').join('/')
module.exports = __hm.plugin("sticker/sticker-stickers", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/sticker-stickers.js'
  const __hmExports = {};
  let handler = async (m, { text }) => {
  	let q = m.quoted ? m.quoted : m;
  	let mime = (q.msg || q).mimetype || '';
  
  	if (/image|video|webp/.test(mime)) {
  		if ((q.msg?.seconds || q.seconds) > 10) {
  			return m.reply('Video zaroori hai berdurasi neeche 10 second.');
  		}
  
  		let media = await q.download();
  		let exif;
  		if (text) {
  			const [packname, author] = text.split(/[,|\-+&]/);
  			exif = { packName: packname || '', packPublish: author || '' };
  		}
  		conn.sendSticker(m.chat, media, m, exif);
  	} else {
  		m.reply('Bhejein ya reply karein media ke liye banaya gaya Sticker.');
  	}
  };
  
  handler.help = ['sticker'];
  handler.tags = ['sticker'];
  handler.command = /^s(tic?ker)?(gif)?$/i;
  handler.register = true;
  
  const __hmDefault = handler;
  
  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  return __hmExports
})
