// cr: Abdul MD
// main/guide — ek file: metadata + code feature (gabungan se engine5/plugins/main/guide.js)
const __hm = require("../../lib/adapter/e5.js")
const __meta = {
  "name": "guide",
  "command": [
    "tutorial",
    "guide",
    "panduan"
  ],
  "category": "info",
  "desc": "Tutorial Usage bot",
  "usage": ".guide"
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/main").split('\\').join('/')
module.exports = __hm.plugin("main/guide", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/guide.js'
  const __hmExports = {};
  const handler = async (m, { sock, reply, prefix, usedPrefix, command }) => {
  	await sock.sendMessage(m.chat, { react: { text: '⏱', key: m.key } }).catch(() => null);
  
  	const p = prefix || usedPrefix || '.';
  	const botName = global.namaBot;
  	const ownerName = global.namaOwner;
  	const userName = m.pushName || 'User';
  
  	const ruless = `📚 *TUTORIAL USAGE BOT*
 
 1. *Usage Prefix:*
 Sab command diawali ke sath Sign dot (*.*) ya prefix jo valid hai.
 _Misaal:_ \`${p}menu all\`
 
 2. *Feature Talash (Talash):*
 Istemal karein Word key baad command.
 _Misaal:_ \`${p}play unwan gana\` ya \`${p}lyric query\`
  
  3. *Feature Pengunduh (Downloader):*
  Sertakan link/URL media jo valid baad command.
  _Misaal:_ \`${p}pindl https://pin.it/xxxxxx\`
 
 4. *Feature Convert Media (Convert/Maker):*
 Bhejein ya reply karein media (Photo, audio, video) phir type karein perintahnya.
 _Misaal:_ Photo ko reply karein phir type karein \`${p}sticker\` ya reply karein VN type karein \`${p}tomp3\`
 
 5. *Madad & Donate:*
 Type karein \`${p}owner\` ke liye contacting Developer ya \`${p}sc\` ke liye maloomat source code.
 
 _Note: Agar experiencing kendala/error, Owner se rabta karein bot._`;
  
  	const sections = [
  		{
  			title: "NAVIGASI Bunyadi",
  			highlight_label: "Options",
  			rows: [
  				{ 
  					header: "📜 List MENU", 
  					title: `Dikhayein dashboard feature ${botName}`, 
  					description: ``, 
  					id: `${p}menu` 
  				},
  				{ 
  					header: "👑 Owner BOT", 
  					title: `Contact karein developer ${ownerName}`, 
  					description: ``, 
  					id: `${p}owner` 
  				}
  			]
  		}
  	];
  
  	const imageUrl = "https://raw.githubusercontent.com/sahrilcode/cdn3/main/uploads/fde534-1791630398577.jpg";
  
  	await sock.sendButtons(m.chat, {
  		image: { url: imageUrl },
  		text: ruless,
  		footer: `© ${botName}`,
  		messageParams: {
  			limited_time_offer: {
  				text: "Guide User: " + userName,
  				url: global.wagc,
  				copy_code: "Abdul MD-Tutorial",
  				expiration_time: Date.now() * 99999
  			},
  			bottom_sheet: {
  				in_thread_buttons_limit: 1,
  				list_title: "Tutorial",
  				button_title: "Select karein Action"
  			}
  		},
  		buttons: [
  			{
  				title: 'Navigasi Tez',
  				sections: sections,
  				icon: 'NONE'
  			},
  			{
  				displayText: 'Group Bot',
  				url: global.wagc
  			}
  		]
  	}, { quoted: m });
  
  	await sock.sendMessage(m.chat, { react: { text: '🕊️', key: m.key } }).catch(() => null);
  };
  
  handler.help = ['tutorial', 'guide', 'panduan'];
  handler.tags = ['main'];
  handler.command = ['tutorial', 'guide', 'panduan'];
  
  const __hmDefault = handler;
  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  return __hmExports
})
