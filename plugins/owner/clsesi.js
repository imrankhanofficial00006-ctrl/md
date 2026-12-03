// cr: Abdul MD
// Port se 'plugin naya' (clear-sesions.js) — logika & text output sama ke sath plugin asal; executed ke zariye lib/haimiya.js.
const S = require("../../lib/adapter/core.js")
const fs = require('fs')

const handler = async (m, { sock, reply }) => {
	const pathAuth = './session';
	const pathTrash = './data/trash';

	if (!fs.existsSync(pathAuth)) fs.mkdirSync(pathAuth, { recursive: true });
	if (!fs.existsSync(pathTrash)) fs.mkdirSync(pathTrash, { recursive: true });
	const dirsesi = fs.readdirSync(pathAuth).filter((e) => e !== 'creds.json');
	const dirsampah = fs.readdirSync(pathTrash).filter((e) => e !== 'tmp');

	for (const file of dirsesi) {
		try {
			fs.unlinkSync(`${pathAuth}/${file}`);
		} catch (e) {
			console.error(`Nakaam delete karein ${file}:`, e.message);
		}
	}

	for (const file of dirsampah) {
		try {
			fs.unlinkSync(`${pathTrash}/${file}`);
		} catch (e) {
			console.error(`Nakaam delete karein ${file}:`, e.message);
		}
	}

	reply(`*Kamyab cleaning Trash ✅*
	
- *${dirsesi.length}* Trash session
- *${dirsampah.length}* Trash file`);
};

handler.command = ['clsesi', 'clearsesion'];
handler.owner = true;
handler.noJadiBot = true
handler.mainOwner = true

module.exports = S.wrap(handler, {"category": "owner"})
