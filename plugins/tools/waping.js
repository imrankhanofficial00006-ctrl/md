// cr: Abdul MD
// Port se 'plugin naya' (waping.js) — logika & text output sama ke sath plugin asal; executed ke zariye lib/haimiya.js.
const S = require("../../lib/adapter/core.js")
const net = require('node:net')
const dns = require('node:dns/promises')
const {performance} = require('node:perf_hooks')

const pingHost = (host, port = 443, timeout = 4000) => {
	return new Promise((resolve) => {
		const start = performance.now();
		const socket = new net.Socket();

		socket.setTimeout(timeout);

		socket.connect(port, host, () => {
			const latency = performance.now() - start;
			socket.destroy();
			resolve(parseFloat(latency.toFixed(1)));
		});

		socket.on('error', () => {
			socket.destroy();
			resolve(null);
		});

		socket.on('timeout', () => {
			socket.destroy();
			resolve(null);
		});
	});
};

const getStatusBadge = (ms) => {
	if (ms === null) return '❌ *TIMEOUT*';
	if (ms < 40) return `⚡ *${ms} ms* (Kilat)`;
	if (ms < 100) return `🟢 *${ms} ms* (Stabil)`;
	if (ms < 200) return `🟡 *${ms} ms* (Ho raha)`;
	return `🔴 *${ms} ms* (Ahista)`;
};

const handler = async (m, { sock, reply }) => {
	await sock.sendMessage(m.chat, { react: { text: '📡', key: m.key } }).catch(() => null);

	const serverList = [
		{
			category: 'tools',
			servers: [
				{ host: 'web.whatsapp.com', name: 'WhatsApp Web / Socket API' },
				{ host: 'g.whatsapp.net', name: 'Group & Chat Protocol Router' },
				{ host: 'api.whatsapp.com', name: 'WhatsApp Universal Web API' },
				{ host: 'www.whatsapp.com', name: 'WhatsApp Main Portal' }
			]
		},
		{
			category: 'tools',
			servers: [
				{ host: 'mmg.whatsapp.net', name: 'Media Gateway (Upload/Send)' },
				{ host: 'pps.whatsapp.net', name: 'Profile Picture CDN Server' },
				{ host: 'static.whatsapp.net', name: 'Sticker & Static Assets' },
				{ host: 'v.whatsapp.net', name: 'VN & Audio Streaming CDN' }
			]
		},
		{
			category: 'owner',
			servers: [
				{ host: 'dit.whatsapp.net', name: 'Multi-Device Sync & Telemetry' },
				{ host: 'crashlogs.whatsapp.net', name: 'Crash & Error Monitoring' },
				{ host: 'graph.facebook.com', name: 'Meta Graph Backbone API' }
			]
		}
	];

	let dnsTime = '0.0';
	try {
		const dStart = performance.now();
		await dns.lookup('web.whatsapp.com');
		dnsTime = (performance.now() - dStart).toFixed(1);
	} catch {
		dnsTime = 'Error';
	}

	const allServers = serverList.flatMap(c => c.servers);
	const pingResults = await Promise.all(
		allServers.map(async (s) => {
			const ms = await pingHost(s.host, 443);
			return { ...s, latency: ms };
		})
	);

	const resultMap = new Map(pingResults.map(r => [r.host, r.latency]));

	let totalLatency = 0;
	let activeCount = 0;

	let textArr = [
		`╭─── 🌐 *WHATSAPP NETWORK BENCHMARK* ───╮`,
		`│ 📡 *DNS Lookup :* \`${dnsTime} ms\``,
		`│ 🕒 *Waqt Uji  :* \`${new Date().toLocaleTimeString('id-ID')} WIB\``,
		`╰────────────────────────────────────────╯`,
		''
	];

	for (const group of serverList) {
		textArr.push(`┌───  *${group.category}*`);
		for (const s of group.servers) {
			const ms = resultMap.get(s.host);
			if (ms !== null) {
				totalLatency += ms;
				activeCount++;
			}
			textArr.push(`│ ▢ *${s.name}*`);
			textArr.push(`│   └─ \`${s.host}\` : ${getStatusBadge(ms)}`);
		}
		textArr.push(`└───────────────────────────────`, '');
	}

	const avgLatency = activeCount > 0 ? (totalLatency / activeCount).toFixed(1) : '0.0';

	textArr.push(
		`╭─── 📊 *STATUS CONNECTION SERVER* ───╮`,
		`│ • Server On : *${activeCount}/${allServers.length} Server*`,
		`│ • Average : *${avgLatency} ms*`,
		`│ • Quality : ${parseFloat(avgLatency) < 60 ? '🚀 *Bohot Kilat*' : '🟢 *Stabil & Optimal*'}`,
		`╰──────────────────────────────────╯`,
		'',
		`_Network Diagnostics Completed_`
	);

	await sock.sendMessage(m.chat, { react: { text: '✅', key: m.key } }).catch(() => null);

	return await reply(textArr.join('\n'));
};

handler.help = ['waping', 'pingwa', 'cekjaringan'];
handler.tags = ['tools', 'info'];
handler.command = ['waping', 'pingwa', 'cekjaringan', 'waport'];
handler.limit = true

module.exports = S.wrap(handler, {"category": "tools"})
