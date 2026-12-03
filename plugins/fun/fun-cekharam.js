// cr: Abdul MD
// fun/fun-cekharam — ek file: metadata + code feature (gabungan se engine2/plugins/fun/fun-cekharam.js)
const __hm = require("../../lib/adapter/e2.js")
const __meta = {
  "command": [
    "cekharam"
  ],
  "category": "fun",
  "owner": false,
  "group": false,
  "admin": false,
  "botAdmin": false,
  "desc": "Feature cekharam (Abdul MD Pack)"
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/fun").split('\\').join('/')
module.exports = __hm.plugin("fun/fun-cekharam", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/fun-cekharam.js'
  const __hmExports = {};
  const { renderCekCanvas, getAvatarBuffer } = require("../../lib/ext/lib/canvas-fun.js");
  
  let handler = async (m, { conn, sock }) => {
  	const client = conn || sock;
  	if (typeof global.react === 'function') await global.react(client, m, 'loading');
  
  	const who = m.mentionedJid?.[0] || m.quoted?.sender || m.sender;
  	const avatarBuffer = await getAvatarBuffer(client, who);
  
  	const score = Math.floor(Math.random() * 101);
  	let verdict = '';
  
  	if (score < 20) verdict = 'Suci saaf jaise baby naya Born! 🕊️';
  	else if (score < 40) verdict = 'Gunah chota dikit pas ghibahin Neighbor sirf~ 🤭';
  	else if (score < 60) verdict = 'Kelakuan agak haram, aksar bolos aur rebahan! 😈';
  	else if (score < 80) verdict = 'Thought aur tingkahnya ganda bohot astaga! 🙈';
  	else verdict = 'HARAM BIANG KELADI, DEVIL SIRF SUJUD SUNGKEM! 👹🔥';
  
  	const canvasBuffer = await renderCekCanvas({
  		title: '☠️ Check karein KADAR HARAM ☠️',
  		name: `@${who.split('@')[0]}`,
  		score: `${score}%`,
  		ratingText: verdict,
  		avatarBuffer,
  		emoji: '🔥'
  	});
  
  	await client.sendMessage(
  		m.chat,
  		{
  			image: canvasBuffer,
  			caption: `☠️ Check karein KADAR HARAM ☠️\n\n👤 *Target:* @${who.split('@')[0]}\n📊 *Nateeja:* *${score}%*\n\n💬 *Evaluation:* _${verdict}_`,
  			mentions: [who]
  		},
  		{ quoted: m }
  	);
  
  	if (typeof global.react === 'function') await global.react(client, m, 'success');
  };
  
  handler.help = ['cekharam'];
  handler.tags = ['fun'];
  handler.command = /^(cekharam)$/i;
  handler.limit = true;
  handler.register = true;
  
  const __hmDefault = handler;
  
  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  return __hmExports
})
