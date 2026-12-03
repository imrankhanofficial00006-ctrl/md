// cr: Abdul MD
// fun/fun-cekstres — ek file: metadata + code feature (gabungan se engine2/plugins/fun/fun-cekstres.js)
const __hm = require("../../lib/adapter/e2.js")
const __meta = {
  "command": [
    "cekstres"
  ],
  "category": "fun",
  "owner": false,
  "group": false,
  "admin": false,
  "botAdmin": false,
  "desc": "Feature cekstres (Abdul MD Pack)"
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/fun").split('\\').join('/')
module.exports = __hm.plugin("fun/fun-cekstres", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/fun-cekstres.js'
  const __hmExports = {};
  const { renderCekCanvas, getAvatarBuffer } = require("../../lib/ext/lib/canvas-fun.js");
  
  let handler = async (m, { conn, sock }) => {
  	const client = conn || sock;
  	if (typeof global.react === 'function') await global.react(client, m, 'loading');
  
  	const who = m.mentionedJid?.[0] || m.quoted?.sender || m.sender;
  	const avatarBuffer = await getAvatarBuffer(client, who);
  
  	const score = Math.floor(Math.random() * 101);
  	let verdict = '';
  
  	if (score < 20) verdict = 'Chill baghair beban, Alive damai sejahtera! 🧘';
  	else if (score < 40) verdict = 'Agak sar dard Task/Job dikit, abhi bhi wajar~ ☕';
  	else if (score < 60) verdict = 'Start karein aksar ngelamun aur overthinking har malem! 🌙';
  	else if (score < 80) verdict = 'Stres bhaari zaroorat hai Vacation ke Bali abhi! 🏖️';
  	else verdict = 'STRES MAX CHAHTE HAIN GILA, BURUAN REFRESHING PEHLE DAMAGED! 💥🚨';
  
  	const canvasBuffer = await renderCekCanvas({
  		title: '🤯 Check karein LEVEL STRES 🤯',
  		name: `@${who.split('@')[0]}`,
  		score: `${score}%`,
  		ratingText: verdict,
  		avatarBuffer,
  		emoji: '😵‍💫'
  	});
  
  	await client.sendMessage(
  		m.chat,
  		{
  			image: canvasBuffer,
  			caption: `🤯 Check karein LEVEL STRES 🤯\n\n👤 *Target:* @${who.split('@')[0]}\n📊 *Nateeja:* *${score}%*\n\n💬 *Evaluation:* _${verdict}_`,
  			mentions: [who]
  		},
  		{ quoted: m }
  	);
  
  	if (typeof global.react === 'function') await global.react(client, m, 'success');
  };
  
  handler.help = ['cekstres'];
  handler.tags = ['fun'];
  handler.command = /^(cekstres)$/i;
  handler.limit = true;
  handler.register = true;
  
  const __hmDefault = handler;
  
  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  return __hmExports
})
