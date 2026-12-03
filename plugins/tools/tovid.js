// cr: Abdul MD
// convert/tovid — ek file: metadata + code feature (gabungan se engine5/plugins/convert/tovid.js)
const __hm = require("../../lib/adapter/e5.js")
const __meta = {
  "name": "tovid",
  "command": ["tovid"],
  "category": "tools",
  "desc": "Command tovid",
  "usage": "",
  "limit": true
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/convert").split('\\').join('/')
module.exports = __hm.plugin("convert/tovid", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/tovid.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmNs = (m) => (m && m.__esModule ? m : (m !== null && (typeof m === 'object' || typeof m === 'function') ? Object.assign(Object.create(null), m, { default: m }) : { default: m }));
  const __hmExports = {};
  /*
   ** convert sticker to videos
   */
  
  const axios = __hmDef(require("axios"));
  const fs = __hmDef(require("fs"));
  const BodyForm = __hmDef(require("form-data"));
  const cheerio = __hmNs(require("cheerio"));
  
  async function webp2mp4File(path) {
  	return new Promise(async (resolve, reject) => {
  		try {
  			if (!fs.existsSync(path)) throw new Error('File nahi mila!');
  
  			const form = new BodyForm();
  			form.append('new-image-url', '');
  			form.append('new-image', fs.createReadStream(path));
  
  			const upload = await axios({
  				method: 'post',
  				url: 'https://ezgif.com/webp-to-mp4',
  				data: form,
  				maxRedirects: 5,
  				timeout: 60000,
  				headers: {
  					...form.getHeaders(),
  					'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36',
  				},
  			});
  
  			const $ = cheerio.load(upload.data);
  			const file = $('input[name="file"]').attr('value');
  			if (!file) {
  				console.log(upload.data.slice(0, 200));
  				throw new Error('Nakaam upload ke ezgif (file khali)');
  			}
  
  			const form2 = new BodyForm();
  			form2.append('file', file);
  			form2.append('convert', 'Convert WebP to MP4!');
  
  			const convert = await axios({
  				method: 'post',
  				url: 'https://ezgif.com/webp-to-mp4/' + file,
  				data: form2,
  				maxRedirects: 5,
  				timeout: 60000,
  				headers: {
  					...form2.getHeaders(),
  					'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36',
  				},
  			});
  
  			const $$ = cheerio.load(convert.data);
  			const src = $$('#output > p.outfile > video > source').attr('src');
  			if (!src) throw new Error('Nakaam lein link nateeja convert!');
  
  			resolve({
  				status: true,
  				result: 'https:' + src,
  			});
  		} catch (err) {
  			reject(err);
  		}
  	});
  }
  
  const handler = async (m, { sock, reply, command, example }) => {
  	const quoted = m.quoted ? m.quoted : m;
  	const mime = (quoted.msg || quoted).mimetype || '';
  	if (!/webp/.test(mime)) return reply(example('reply sticker make sure karein sticker animated!'));
  
  	reply('Wait. . .');
  
  	try {
  		const media = await sock.downloadAndSaveMediaMessage(quoted);
  		const webpToMp4 = await webp2mp4File(media);
  
  		await sock.sendMessage(
  			m.chat,
  			{
  				video: { url: webpToMp4.result },
  				caption: '*Sticker To Video Succes 🍀*',
  			},
  			{ quoted: m }
  		);
  
  		fs.unlinkSync(media);
  	} catch (err) {
  		console.error(err);
  		reply('Nakaam mengonversi sticker. Baad mein dobara koshish karein.');
  	}
  };
  
  handler.command = ['tovid'];
  handler.limit = true;
  
  const __hmDefault = handler;
  
  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  return __hmExports
})
