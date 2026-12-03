// cr: Abdul MD
// Port se 'plugin naya' (backup.js) — logika & text output sama ke sath plugin asal; executed ke zariye lib/haimiya.js.
const S = require("../../lib/adapter/core.js")
const fs = require('fs')
const path = require('path')
const {execSync} = require('child_process')

const handler = async (m, { sock, reply, botNumber }) => {
	const d = new Date();
	const date = d.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });

	function jam(tz = 'Asia/Jakarta') {
		return new Date().toLocaleTimeString('id-ID', {
			timeZone: tz,
			hour: '2-digit',
			minute: '2-digit',
			second: '2-digit',
		});
	}

	const name = `backup-${Date.now()}`;

	try {
		await sock.sendMessage(m.chat, { react: { text: '⏳', key: m.key } }).catch(() => null);
		await reply('*Process ho raha hai Backup Script...*');

		const excludeRoot = ['node_modules', 'session', 'Auth', 'package-lock.json', 'yarn.lock', '.npm', '.cache', '.git', 'sessions_jadibot', `${name}.zip`];

		const filesToZip = fs
			.readdirSync(process.cwd())
			.filter((f) => !excludeRoot.includes(f) && f !== '')
			.map((f) => `"${f}"`)
			.join(' ');

		if (!filesToZip.length) return reply('Nahi maujood hai file jo sakta hai di-backup.');

		const excludePattern = [
			'node_modules/*',
			'session/*',
			'Auth/*',
			'sessions_jadibot/*',
			'.git/*',
			'*.zip',
			'*crmdb.db*',
			'*/crmdb.db*',
			'data/crmdb.db',
			'data/crmdb.db-wal',
			'data/crmdb.db-shm',
			'data/trash/*',
			'*/trash/*',
			'*/fonts/*',
			'assets',
			'tmp'
		].map(p => `-x "${p}"`).join(' ');

		execSync(`zip -r ${name}.zip ${filesToZip} ${excludePattern}`);

		const singleTrashFile = path.join('data', 'trash', 'Abdul MD');
		if (fs.existsSync(singleTrashFile)) {
			execSync(`zip -u ${name}.zip "${singleTrashFile}"`);
		}

		const stats = fs.statSync(`./${name}.zip`);
		const fileSizeInMB = (stats.size / (1024 * 1024)).toFixed(2);

		await sock.sendMessage(
			m.sender,
			{
				document: fs.readFileSync(`./${name}.zip`),
				fileName: `${name}.zip`,
				caption: `*Kamyab backup script*\n\n` +
					`- 📅 Tareekh: ${date}\n` +
					`- ⏰ Waqt: ${jam('Asia/Jakarta')} WIB\n` +
					`- 📦 Size: ${fileSizeInMB} MB\n\n` +
					`© ${global.namaBot}`,
				mimetype: 'application/zip',
			},
			{ quoted: m }
		);

		if (fs.existsSync(`./${name}.zip`)) {
			fs.unlinkSync(`./${name}.zip`);
		}

		await sock.sendMessage(m.chat, { react: { text: '✨', key: m.key } }).catch(() => null);

		if (m.isGroup) reply('Script bot kamyab bheja gaya ke private chat.');
	} catch (err) {
		console.error('Backup Error:', err);
		if (fs.existsSync(`./${name}.zip`)) {
			try { fs.unlinkSync(`./${name}.zip`); } catch (_) {}
		}

		await sock.sendMessage(m.chat, { react: { text: '⚠️', key: m.key } }).catch(() => null);

		if (err.message.includes('zip: not found') || err.message.includes("'zip' is not recognized")) {
			reply("❌ Failed: Command 'zip' nahi mila. Make sure karein VPS/Panel ho chuka terinstall zip.\n(Linux: `apt install zip`)");
		} else {
			reply('❌ Koi error aa gaya hai waqt kar raha hai backup.');
		}
	}
};

handler.help = ['backup'];
handler.tags = ['owner'];
handler.command = ['backup', 'bck', 'backupsc'];
handler.owner = true;
handler.noJadiBot = true
handler.mainOwner = true

module.exports = S.wrap(handler, {"category": "owner", "extra": ["bf", "getsc"]})
