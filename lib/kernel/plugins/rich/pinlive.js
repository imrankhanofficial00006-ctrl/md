// cr: Abdul MD
import { dioRun, dioRegister } from '../../lib/engine/plugins.js'
import { oneCommand } from '../../lib/engine/plugins.js'

// ───────── logika feature (pehle wala mein lib/) ─────────
const libs = {
    "livenet": (module, exports, require) => {
// Penyalaan relay + tunnel ka feature pinlive (server relay local WebSocket + tunnel cloudflared),
// taake Card mein mein chat sakta hai fetch kar raha hai data ke zariye network (sandbox Card WA nahi ijazat fetch normal).
// start() Safe dipanggil baar baar. Band karein ke sath LIVENET=off (environment variable).
const pin = require('livenet/pinlive-relay'), pinT = require('livenet/pinlive-tunnel')

let started = false
function start() {
  if (started) return
  started = true
  if (String(process.env.LIVENET || '').toLowerCase() === 'off') { console.log('[livenet] LIVENET=off — pinlive nahi ON kiya gaya'); return }
  setTimeout(() => { try { pin.nyalakan(); pinT.nyalakan() } catch (e) { console.log('[pinlive] nakaam ON:', e.message) } }, 1000)
}
module.exports = { start, pin, pinT }
    },
    "livenet/pinlive-tunnel": (module, exports, require) => {
// ===========================================================================
// PINLIVE — tunnel
//
// Salinan pattern se lib/Chess-tunnel.js aur lib/musiklive-tunnel.js,
// disesuaikan banayein relay Pinlive (lib/pinlive-relay.js) jo Road mein port
// Separate. Nahi banaya gaya ek tunnel gabungan ke sath jo doosra kyunke ek
// Process `cloudflared tunnel --url` sirf sakta hai mengarah ke ek port Destination —
// toh har relay (Chess, Music, pin) ke paas hai Process cloudflared aur File
// URL- har ek, lekin sab kuch ijazat menyala bersamaan baghair bentrok.
//
// Band karein penyalaan automatic ke zariye PINLIVE_TUNNEL=off.
//
// Istemal hota hai index.js:
//   const { bacaRelayPin } = require('./lib/pinlive-tunnel');
// ===========================================================================

const fs = require('fs');
const path = require('path');
const os = require('os');
const { spawn } = require('child_process');
const { pastikanCloudflared } = require('livenet/cloudflared');
const relay = require('livenet/pinlive-relay');


const URL_FILE = path.join(process.cwd(), 'database', 'runtime', 'livenet-pinlive-tunnel-url.txt');

let proses = null;
let sudahNyala = false;
let gagalBeruntun = 0;
const MAKS_GAGAL = 3;

function jadwalUlang() {
    if (gagalBeruntun >= MAKS_GAGAL) {
        console.log('⛔ [PINLIVE] tunnel nakaam ' + MAKS_GAGAL + ' baar beruntun — Surrender. ' +
            'Fix karein cloudflared phir restart bot.');
        return;
    }
    setTimeout(jalankanCloudflared, 5000);
}

async function cariCloudflared() {
    const kandidat = [
        process.env.CLOUDFLARED_BIN,
        path.join(os.homedir(), 'cloudflared'),
        path.join(os.homedir(), '.local', 'bin', 'cloudflared'),
        path.join(process.cwd(), 'cloudflared'),
        path.join(process.cwd(), 'bin', 'cloudflared'),
        '/usr/local/bin/cloudflared',
        '/usr/bin/cloudflared',
        '/usr/sbin/cloudflared',
        '/snap/bin/cloudflared',
        '/opt/cloudflared/cloudflared',
        '/opt/homebrew/bin/cloudflared'
    ].filter(Boolean);

    for (const j of kandidat) {
        try { if (fs.existsSync(j)) return j; } catch (e) { }
    }
    for (const dir of String(process.env.PATH || '').split(path.delimiter)) {
        if (!dir) continue;
        const j = path.join(dir, 'cloudflared');
        try { if (fs.existsSync(j)) return j; } catch (e) { }
    }
    // Auto-download agar nahi mila
    return await pastikanCloudflared();
}

/** Likha gaya ke log Time nahi mila, taake clear kahan sirf ho chuka searched. */
function tempatDicari() {
    return [
        'CLOUDFLARED_BIN (env)',
        '~/cloudflared', '~/.local/bin/cloudflared',
        './cloudflared', './bin/cloudflared',
        '/usr/local/bin', '/usr/bin', '/usr/sbin', '/snap/bin', '/opt/cloudflared', '/opt/homebrew/bin',
        'semua folder di PATH'
    ].join(', ');
}

function pastikanBisaDieksekusi(bin) {
    try { fs.accessSync(bin, fs.constants.X_OK); return true; } catch (e) { }
    try {
        fs.chmodSync(bin, 0o755);
        fs.accessSync(bin, fs.constants.X_OK);
        console.log('🔧 [PINLIVE] Permission eksekusi cloudflared fixed (chmod +x)');
        return true;
    } catch (e) {
        console.log('⚠️ [PINLIVE] cloudflared maujood hai di ' + bin + ' lekin nahi kar sakte dieksekusi (' +
            (e && e.code || 'EACCES') + '). Run karein: chmod +x ' + bin);
        return false;
    }
}

async function jalankanCloudflared() {
    if (proses) return;

    const bin = await cariCloudflared();
    if (!bin) {
        console.log('ℹ️ [PINLIVE] cloudflared nahi mila mein Engine ye. Searched mein: ' + tempatDicari() + '.\n' +
            ' Install karein cloudflared mein node ye, ya point lokasinya ke zariye CLOUDFLARED_BIN=/path/ke/cloudflared (environment variable).');
        return;
    }
    if (!pastikanBisaDieksekusi(bin)) return;

    let dapat = false, buf = '';
    const mulai = Date.now();
    try {
        proses = spawn(bin, ['tunnel', '--no-autoupdate', '--url', 'http://localhost:' + relay.PORT]);
    } catch (e) {
        console.log('⚠️ [PINLIVE] tunnel nakaam executed:', e && e.message);
        proses = null;
        return;
    }

    proses.on('error', (e) => {
        proses = null;
        console.log('⚠️ [PINLIVE] cloudflared nakaam executed: ' + (e && e.code || '') + ' ' + (e && e.message || ''));
        if (e && e.code === 'EACCES') console.log(' Fix karein ke sath: chmod +x ' + bin);
        jadwalUlang();
    });

    const baca = (chunk) => {
        buf += chunk.toString();
        if (buf.length > 40000) buf = buf.slice(-8000);
        const m = buf.match(/https:\/\/[a-zA-Z0-9-]+\.trycloudflare\.com/);
        if (m && !dapat) {
            dapat = true;
            const u = 'wss://' + m[0].slice('https://'.length);
            try {
                fs.mkdirSync(path.dirname(URL_FILE), { recursive: true });
                fs.writeFileSync(URL_FILE, u);
            } catch (e) { }
            console.log('✅ [PINLIVE] tunnel on: ' + u);
        }
    };
    proses.stdout.on('data', baca);
    proses.stderr.on('data', baca);

    proses.on('exit', () => {
        proses = null;
        if (dapat) gagalBeruntun = 0;
        else if (Date.now() - mulai < 5000) gagalBeruntun++;
        // Address purana Zaroori hai delete kiya gaya. Agar berkasnya dibiarkan, Card .spotifyx
        // agla / Next Fixed menanam Address tunnel jo ho chuka Dead, aur pemakainya
        // sirf dekh raha hai "Menyambung server par..." baghair Explanation. Zyada accha
        // kartunya honest kaha servernya Dead.
        try { fs.unlinkSync(URL_FILE); } catch (e) { }
        console.log('🔁 [PINLIVE] tunnel Dead.');
        jadwalUlang();
    });

    setTimeout(() => {
        if (proses && !dapat) { try { proses.kill(); } catch (e) { } }
    }, 60000);
}

function nyalakan() {
    if (sudahNyala) return;
    sudahNyala = true;
    if (String(process.env.PINLIVE_TUNNEL || '').toLowerCase() === 'off') {
        console.log('ℹ️ [PINLIVE] PINLIVE_TUNNEL=off — tunnel nahi ON kiya gaya se sini');
        return;
    }
    relay.saatSiap((aktif) => {
        if (!aktif) {
            console.log('⚠️ [PINLIVE] server pin live nahi Road — tunnel dilewati');
            return;
        }
        jalankanCloudflared();
    });
}

/** URL relay ke liye ditanam mein Card, read kiya gaya repeat har Card created (dekhein Note sama mein Chess-tunnel.js). */
function bacaRelayPin() {
    if (!relay.aktif()) return '';
    try {
        const u = fs.readFileSync(URL_FILE, 'utf8').trim();
        return /^wss?:\/\//.test(u) ? u : '';
    } catch (e) { return ''; }
}

module.exports = { nyalakan, bacaRelayPin, URL_FILE };
    },
    "livenet/pinlive-relay": (module, exports, require) => {
// ===========================================================================
// PINLIVE — server relay
//
// Pattern aur Engine WebSocket- SENGAJA copied se lib/Chess-relay.js aur
// lib/musiklive-relay.js (server HTTP+WS Text khud upar module default
// Node, baghair Package "ws") taake konsisten ke sath Method Card game doosra Bot mein
// ye menembus sandbox WhatsApp: Card HTML richResponseMessage Nahi Sakta hai
// fetch/<img>/<video> ke URL external (dekhein note mein scrape/richhtml.js) —
// akela Road bahir niklein jo Proven Road hai WebSocket. Makanya
// thumbnail & tasveer bhara hua Pinterest yahan Nahi bheja gaya ke taur par link,
// lekin dipompa ke taur par piece base64 ke zariye socket jo sama, phir dirakit
// toh Blob mein kartunya khud.
//
// Farq ke sath Spotifylive: nahi maujood hai Room "dengerin bareng" - Pinlive
// murni Session talash+dekhein tasveer akela, toh part broadcast/room
// se musiklive-relay.js sengaja nahi copied yahan.
//
// Agar port- bentrok, feature ye Dead khud aur bot Fixed Road normal —
// module ye nahi kabhi melempar error ke pemanggilnya.
//
// Istemal hota hai index.js:  require('./lib/pinlive-relay').on karein();
// ===========================================================================

const http = require('http');
const pinHttp = http;
const crypto = require('crypto');
const pinCrypto = crypto;
const { EventEmitter: pinEventsEmitter } = require('events');
const pinEvents = { EventEmitter: pinEventsEmitter };
const axios = require('axios');
const { searchPinterest } = require('livenet/pinterest');

const PINLIVE_PORT = parseInt(process.env.PINLIVE_PORT || '3941', 10);
const PIN_MAKS_PESAN = 400 * 1024;
const PIN_BONGKAH = 120 * 1024;              // Size ek piece base64 tasveer/video
const PIN_MAKS_GAMBAR = 8 * 1024 * 1024;     // limit Size tasveer "orig" jo chahte hain taken
const PIN_MAKS_VIDEO = 20 * 1024 * 1024;     // limit Size video pin jo chahte hain taken
const PIN_MAKS_HASIL = 20;                   // sama ke sath limit istemal hota hai command .pin normal
const PIN_BATAS_TOTAL_SESI = 200;            // limit upar total pin jo ijazat ditumpuk per Session gulir baghair henti

// ---------------------------------------------------------------------------
// 1. SERVER WEBSOCKET MIN (RFC 6455) — identik pattern ke sath Chess-relay.js
// ---------------------------------------------------------------------------

const WS_MAGIC = '258EAFA5-E914-47DA-95CA-C5AB0DC85B11';

function pinBingkai(opcode, payload) {
    const len = payload.length;
    let head;
    if (len < 126) {
        head = Buffer.allocUnsafe(2);
        head[1] = len;
    } else if (len < 65536) {
        head = Buffer.allocUnsafe(4);
        head[1] = 126;
        head.writeUInt16BE(len, 2);
    } else {
        head = Buffer.allocUnsafe(10);
        head[1] = 127;
        head.writeUInt32BE(0, 2);
        head.writeUInt32BE(len, 6);
    }
    head[0] = 0x80 | opcode;
    return Buffer.concat([head, payload]);
}

/** Bungkus ek Connection TCP toh object milta julta soket ws: .send/.close/.on */
function pinSoket(socket) {
    const ws = new pinEvents.EventEmitter();
    ws.readyState = 1;
    ws.alive = true;

    let sisa = Buffer.alloc(0);
    let fragOp = 0;
    let fragBuf = [];
    let fragLen = 0;

    const tulis = (buf) => { try { if (!socket.destroyed) socket.write(buf); } catch (e) { } };

    ws.send = (teks) => {
        if (ws.readyState !== 1) return;
        tulis(pinBingkai(1, Buffer.from(String(teks), 'utf8')));
    };
    ws.ping = () => { if (ws.readyState === 1) tulis(pinBingkai(9, Buffer.alloc(0))); };
    ws.close = (kode) => {
        if (ws.readyState !== 1) return;
        const p = Buffer.allocUnsafe(2);
        p.writeUInt16BE(kode || 1000, 0);
        tulis(pinBingkai(8, p));
        ws.readyState = 3;
        try { socket.end(); } catch (e) { }
    };
    ws.terminate = () => { ws.readyState = 3; try { socket.destroy(); } catch (e) { } };

    const tutupPaksa = (kode) => { try { ws.close(kode); } catch (e) { } ws.terminate(); };

    const pesanUtuh = (opcode, data) => {
        if (opcode === 1) ws.emit('message', data.toString('utf8'));
    };

    socket.on('data', (chunk) => {
        sisa = sisa.length ? Buffer.concat([sisa, chunk]) : chunk;

        while (true) {
            if (sisa.length < 2) break;
            const b0 = sisa[0], b1 = sisa[1];
            const fin = (b0 & 0x80) !== 0;
            const opcode = b0 & 0x0f;
            const bermask = (b1 & 0x80) !== 0;
            let len = b1 & 0x7f;
            let off = 2;

            if (len === 126) {
                if (sisa.length < 4) break;
                len = sisa.readUInt16BE(2); off = 4;
            } else if (len === 127) {
                if (sisa.length < 10) break;
                if (sisa.readUInt32BE(2) !== 0) return tutupPaksa(1009);
                len = sisa.readUInt32BE(6); off = 10;
            }

            if (len > PIN_MAKS_PESAN) return tutupPaksa(1009);
            if (!bermask) return tutupPaksa(1002);
            if (sisa.length < off + 4) break;

            const total = off + 4 + len;
            if (sisa.length < total) break;

            const mask = sisa.slice(off, off + 4);
            const mentah = sisa.slice(off + 4, total);
            const data = Buffer.allocUnsafe(len);
            for (let i = 0; i < len; i++) data[i] = mentah[i] ^ mask[i & 3];
            sisa = sisa.slice(total);

            if (opcode === 8) return tutupPaksa(1000);
            if (opcode === 9) { tulis(pinBingkai(10, data)); continue; }
            if (opcode === 10) { ws.alive = true; continue; }

            if (opcode === 0) {
                if (!fragOp) return tutupPaksa(1002);
                fragLen += len;
                if (fragLen > PIN_MAKS_PESAN) return tutupPaksa(1009);
                fragBuf.push(data);
                if (fin) {
                    const gabung = Buffer.concat(fragBuf, fragLen);
                    const op = fragOp;
                    fragOp = 0; fragBuf = []; fragLen = 0;
                    pesanUtuh(op, gabung);
                }
                continue;
            }

            if (opcode === 1 || opcode === 2) {
                if (fin) { pesanUtuh(opcode, data); continue; }
                fragOp = opcode; fragBuf = [data]; fragLen = len;
                continue;
            }

            return tutupPaksa(1002);
        }
    });

    const selesai = () => {
        if (ws.readyState === 3 && ws.sudahTutup) return;
        ws.sudahTutup = true;
        ws.readyState = 3;
        ws.emit('close');
    };
    socket.on('close', selesai);
    socket.on('end', selesai);
    socket.on('error', () => { try { socket.destroy(); } catch (e) { } selesai(); });

    return ws;
}

function pinKirim(ws, obj) {
    try { ws.send(JSON.stringify(obj)); } catch (e) { }
}

// ---------------------------------------------------------------------------
// 2. Talash & PENGAMBILAN Tasveer
// ---------------------------------------------------------------------------

async function pinAmbilBytes(url, batasByte) {
    const res = await axios.get(url, {
        responseType: 'arraybuffer',
        timeout: 45000,
        maxContentLength: batasByte,
        maxBodyLength: batasByte,
        headers: { 'user-agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36' }
    });
    return Buffer.from(res.data);
}

// Thumbnail grid bheja gaya seedha ke taur par data URI (chota, ~236px) - nahi
// zaroorat hai cut-cut jaise tasveer bhara hua. Dicache per URL taake talash
// repeat Word key jo sama nahi interesting repeat tasveer jo ho chuka kabhi
// diambil.
const pinThumbCache = new Map();
const PIN_THUMB_CACHE_MAKS = 400;

async function pinAmbilThumb(url) {
    if (!url) return null;
    if (pinThumbCache.has(url)) return pinThumbCache.get(url);
    try {
        const buf = await pinAmbilBytes(url, 1.5 * 1024 * 1024);
        const b64 = 'data:image/jpeg;base64,' + buf.toString('base64');
        if (pinThumbCache.size >= PIN_THUMB_CACHE_MAKS) pinThumbCache.delete(pinThumbCache.keys().next().value);
        pinThumbCache.set(url, b64);
        return b64;
    } catch (e) {
        pinThumbCache.set(url, null);
        return null;
    }
}

// Suggestion tag neeche Column talash karein. Pinterest nahi hamesha membocorkan list
// "related searches" jo stabil ke zariye endpoint jo istemal hota hai yahan, toh
// dibikin heuristik se Word kuncinya khud - nahi hai nateeja scrape asli.
function pinSaranTag(query) {
    const q = String(query || '').trim();
    if (!q) return [];
    const dasar = q.split(/\s+/)[0];
    return [`${q} aesthetic`, `${q} wallpaper`, `${q} hd`, `${dasar} art`].slice(0, 4);
}

async function pinTanganiCari(ws, q) {
    const query = String(q || '').trim();
    if (!query) return pinKirim(ws, { t: 'pl_err', m: 'Type karein Word key pehle.' });
    try {
        const hasil = await searchPinterest(query, { limit: PIN_MAKS_HASIL });
        if (!hasil.result.length) {
            return pinKirim(ws, { t: 'pl_kosong', q: query });
        }

        // Save karein nateeja raw mein soket ye - istemal hota hai dobara waqt Card request karein
        // tasveer bhara hua/download karein ki bunyad par index, baghair zaroorat hai talash karein repeat.
        ws.pinHasil = hasil.result;
        ws.pinQuery = query;
        // Token Page lanjutan + list id jo ho chuka kabhi bheja gaya -
        // keduanya istemal hota hai pinTanganiLanjut() neeche waqt Card gulir
        // pahunch gaya neeche aur request karein batch pin agla / Next banayein Word key jo
        // sama (dekhein pl_lanjut).
        ws.pinBookmark = hasil.bookmark || null;
        ws.pinIdSet = new Set(hasil.result.map((p) => p.id).filter(Boolean));

        const thumbs = await Promise.all(hasil.result.map((p) => pinAmbilThumb(p.thumb)));

        pinKirim(ws, {
            t: 'pl_hasil',
            q: query,
            tags: pinSaranTag(query),
            // Card istemal karein ye banayein pata hai ijazat tidaknya auto-load karein dobara waqt
            // gulir pahunch gaya neeche baghair zaroorat hai nunggu ek trial pl_lanjut
            // nakaam pehle.
            habis: !ws.pinBookmark,
            list: hasil.result.map((p, i) => ({
                i,
                title: p.title,
                pinner: p.pinner,
                link: p.link,
                domain: p.domain,
                thumb: thumbs[i] || null,
                // Sirf penanda maujood hai/tidaknya video (boolean) - URL video
                // aslinya Nahi bheja gaya ke Card, Fixed save hota hai mein
                // ws.pinHasil server-side, naya taken pas Card request karein
                // media index ye (sama pattern ke sath tasveer "orig").
                video: !!p.video
            }))
        });
    } catch (e) {
        console.error('[PINLIVE] nakaam talash karein:', e && e.message);
        pinKirim(ws, { t: 'pl_err', m: 'Pencarian Failed. Try karein Word key doosra.' });
    }
}

// Dipanggil waqt Card gulir grid pahunch gaya (taqreeban) neeche aur request karein batch pin
// AGLA / NEXT banayein Word key jo ho raha on, taake orangnya nahi
// mentok sirf sakta hai PIN_MAKS_HASIL Photo pehla - exact pattern "load karein dobara"
// feed Pinterest asli, lekin dipicu automatic se gulir Card (dekhein
// cobaMuatLanjut() mein Side HTML/JS kartunya).
async function pinTanganiLanjut(ws, q) {
    const query = String(q || '').trim();
    // Card ho chuka badlein Word key doosra (ya abhi nahi kabhi talash karein sama
    // bohot) selagi paigham ye mein Road - abaikan chupke se, mat
    // dianggap error. Sama polanya ke sath pemeriksaan d.q di pinTanganiMedia.
    if (!query || query !== ws.pinQuery) return;

    if (!ws.pinBookmark || (ws.pinHasil || []).length >= PIN_BATAS_TOTAL_SESI) {
        return pinKirim(ws, { t: 'pl_habis', q: query });
    }

    try {
        const hasil = await searchPinterest(query, { limit: PIN_MAKS_HASIL, bookmark: ws.pinBookmark });
        // Reply Pinterest naya pahunch gaya baad Word kuncinya change ho gaya dobara -
        // buang, mat disentuh ke ws.pinHasil/ws.pinBookmark bilkul.
        if (query !== ws.pinQuery) return;

        ws.pinBookmark = hasil.bookmark || null;

        const baru = hasil.result.filter((p) => p.id && !ws.pinIdSet.has(p.id));
        if (!baru.length) {
            // Pinterest kabhi kabhi balikin isinya pin jo ho chuka kabhi bheja gaya
            // waqt bookmark- ho chuka mepet end list - dianggap ho chuka
            // khatam daripada Card nampilin "loading" lagatar baghair nateeja naya.
            return pinKirim(ws, { t: 'pl_habis', q: query });
        }

        const offsetMulai = ws.pinHasil.length;
        baru.forEach((p) => ws.pinIdSet.add(p.id));
        ws.pinHasil = ws.pinHasil.concat(baru);

        const thumbs = await Promise.all(baru.map((p) => pinAmbilThumb(p.thumb)));

        pinKirim(ws, {
            t: 'pl_hasil_tambahan',
            q: query,
            habis: !ws.pinBookmark,
            list: baru.map((p, k) => ({
                i: offsetMulai + k,
                title: p.title,
                pinner: p.pinner,
                link: p.link,
                domain: p.domain,
                thumb: thumbs[k] || null,
                video: !!p.video
            }))
        });
    } catch (e) {
        console.error('[PINLIVE] nakaam load karein lanjutan:', e && e.message);
        pinKirim(ws, { t: 'pl_err', m: 'Failed! Load nahi ho saka Photo agla / Next. Try karein gulir dobara.' });
    }
}

// Lein & bhejein media (tasveer Ya video) bhara hua ke paas hai ek pin, cut
// toh bongkahan base64 kayak tasveer pehle wala - videonya bhi bheja gaya data
// URI ke zariye WebSocket jo sama (sandbox Card WhatsApp nahi sakta hai <video
// src="https://...">, dekhein note mein Head file ye).
//
// kind: 'image' | 'video'. Agar kind video lekin pin ye pata chala nahi
// ke paas hai video (ya nakaam taken), automatic back ke gambarnya (fallback)
// taake Card Fixed nampilin koi cheez daripada mentok error - aur Card
// dikasih pata hai ke zariye flag `fallback:true` taake sakta hai dein paigham jo honest.
async function pinTanganiMedia(ws, i, kind, karenaGagal, q) {
    const idx = Number(i);
    const daftar = ws.pinHasil || [];
    const pin = daftar[idx];
    if (!pin) return pinKirim(ws, { t: 'pl_err', m: 'Pin nahi mila, try karein search karein repeat.' });

    const mauVideo = kind === 'video' && !!pin.video;
    const fallbackDariVideo = !!karenaGagal || (kind === 'video' && !pin.video);

    if (!mauVideo && !pin.image) {
        return pinKirim(ws, { t: 'pl_err', m: 'Pin ye ke paas nahi hai media jo sakta show kiya gaya.' });
    }

    const sumber = mauVideo ? pin.video : pin.image;
    const kindAkhir = mauVideo ? 'video' : 'image';
    const mime = mauVideo ? 'video/mp4' : 'image/jpeg';
    const batas = mauVideo ? PIN_MAKS_VIDEO : PIN_MAKS_GAMBAR;

    pinKirim(ws, { t: 'pl_media_proses', i: idx, kind: kindAkhir, q });
    try {
        const buf = await pinAmbilBytes(sumber, batas);
        const b64 = buf.toString('base64');
        const totalBongkah = Math.ceil(b64.length / PIN_BONGKAH) || 1;

        pinKirim(ws, {
            t: 'pl_media_meta',
            i: idx,
            kind: kindAkhir,
            mime,
            title: pin.title,
            pinner: pin.pinner,
            link: pin.link,
            // URL media aslinya, taake Button Copy karein mein Card sakta hai copy kar raha hai
            // Address Photo/video jo Ho raha show kiya gaya - nahi hai sirf link
            // Page Pinterest-. Agar pin ye fall back se video ke
            // tasveer, jo Sent automatic URL gambarnya (shamil hon `Source`).
            media: sumber,
            fallback: fallbackDariVideo,
            totalBongkah,
            q
        });

        for (let c = 0; c < totalBongkah; c++) {
            if (ws.readyState !== 1) return;
            pinKirim(ws, { t: 'pl_media_bongkah', i: idx, kind: kindAkhir, c, data: b64.slice(c * PIN_BONGKAH, (c + 1) * PIN_BONGKAH), q });
        }
        pinKirim(ws, { t: 'pl_media_selesai', i: idx, kind: kindAkhir, q });
    } catch (e) {
        console.error('[PINLIVE] nakaam lein media bhara hua (' + kindAkhir + '):', e && e.message);
        if (mauVideo && pin.image) {
            // Video nakaam taken (mis. link video ho chuka Expired) - koshish karein
            // back ke tasveer taake Card nahi mentok khali.
            return pinTanganiMedia(ws, i, 'image', true, q);
        }
        pinKirim(ws, { t: 'pl_err', m: (mauVideo ? 'Video' : 'Image') + ' Failed taken. Try karein pin doosra.' });
    }
}

// ---------------------------------------------------------------------------
// 3. Key SESSION — identik pattern ke sath Spotifylive (dekhein note Complete mein
// lib/musiklive-relay.js). Sengaja Map Separate, Nahi hai istemal hota hai bareng,
// taake key Pinlive aur Spotifylive nahi sakta hai aapas mein dipertukarkan.
// ---------------------------------------------------------------------------
const PIN_UMUR_KUNCI = 30 * 60 * 1000;
const PIN_UMUR_KUNCI_BEBAS = 24 * 60 * 60 * 1000;
const pinKunci = new Map(); // key -> { bot, pahunch gaya, buang }

function pinBuatKunci(botNumber, opts) {
    pinBersihkanKunci();
    const bebas = !!(opts && opts.bebas);
    const kunci = pinCrypto.randomBytes(9).toString('base64url');
    pinKunci.set(kunci, {
        bot: String(botNumber || ''),
        sampai: bebas ? 0 : Date.now() + PIN_UMUR_KUNCI,
        buang: Date.now() + (bebas ? PIN_UMUR_KUNCI_BEBAS : PIN_UMUR_KUNCI)
    });
    return kunci;
}

function pinBersihkanKunci() {
    const now = Date.now();
    for (const [k, v] of pinKunci) if ((v.buang || v.sampai) < now) pinKunci.delete(k);
}

function pinPakaiKunci(ws, kunci) {
    const v = pinKunci.get(String(kunci || ''));
    if (!v || (v.sampai && v.sampai < Date.now())) {
        pinKirim(ws, { t: 'pl_kunci_habis' });
        try { ws.close(); } catch (e) { }
        return;
    }
    ws.pinBot = v.bot;
    ws.pinSampai = v.sampai;
    pinKirim(ws, { t: 'pl_kunci_ok', sampai: v.sampai });
}

// ---------------------------------------------------------------------------
// 4. PENERUS Paigham
// ---------------------------------------------------------------------------

function pinTangani(ws, d) {
    if (d.t === 'pl_kunci') return pinPakaiKunci(ws, d.kunci);
    if (d.t === 'pl_cari') return void pinTanganiCari(ws, d.q);
    if (d.t === 'pl_lanjut') return void pinTanganiLanjut(ws, d.q);
    if (d.t === 'pl_media') return void pinTanganiMedia(ws, d.i, d.kind === 'video' ? 'video' : 'image', false, d.q);
    if (d.t === 'pl_ping') return pinKirim(ws, { t: 'pl_pong', ts: d.ts });
}

// ---------------------------------------------------------------------------
// 5. On karein SERVER
// ---------------------------------------------------------------------------

let pinAktifFlag = false;
let pinStatus = 'abhi nahi';
let pinAntreSiap = [];
const pinSemuaSoket = new Set();

function pinTetapkanStatus(st) {
    if (pinStatus !== 'belum') return;
    pinStatus = st;
    pinAktifFlag = (st === 'aktif');
    const antre = pinAntreSiap;
    pinAntreSiap = [];
    for (const fn of antre) { try { fn(pinAktifFlag); } catch (e) { } }
}

function pinNyalakanServer() {
    const srv = pinHttp.createServer((req, res) => {
        res.setHeader('Access-Control-Allow-Origin', '*');
        if (String(req.url || '/').split('?')[0] === '/pinlive/ping') {
            res.writeHead(200, { 'Content-Type': 'text/plain' });
            res.end('PINLIVE ok');
        } else { res.writeHead(404); res.end(); }
    });

    srv.on('upgrade', (req, socket) => {
        const kunci = req.headers['sec-websocket-key'];
        if (!kunci || String(req.headers['upgrade'] || '').toLowerCase() !== 'websocket') {
            try { socket.destroy(); } catch (e) { }
            return;
        }
        const terima = pinCrypto.createHash('sha1').update(kunci + WS_MAGIC).digest('base64');
        socket.write(
            'HTTP/1.1 101 Switching Protocols\r\n' +
            'Upgrade: websocket\r\n' +
            'Connection: Upgrade\r\n' +
            'Sec-WebSocket-Accept: ' + terima + '\r\n\r\n'
        );
        socket.setNoDelay(true);

        const ws = pinSoket(socket);
        pinSemuaSoket.add(ws);
        ws.pesanPerDetik = 0;

        ws.on('message', (teks) => {
            ws.pesanPerDetik++;
            let d;
            try { d = JSON.parse(teks); } catch (e) { return; }
            if (!d || typeof d.t !== 'string' || d.t.slice(0, 3) !== 'pl_') return;
            try { pinTangani(ws, d); }
            catch (e) {
                console.error('[PINLIVE] error:', e && e.message);
                pinKirim(ws, { t: 'pl_err', m: 'Maujood hai galat wala server par. Dobara try karein.' });
            }
        });

        ws.on('close', () => { pinSemuaSoket.delete(ws); });
    });

    srv.on('error', (e) => {
        if (e && e.code === 'EADDRINUSE') {
            console.log('⚠️ [PINLIVE] port ' + PINLIVE_PORT + ' ho chuka used — Feature pin live Dead, Feature doosra Fixed Road.');
        } else {
            console.log('⚠️ [PINLIVE] server nakaam:', e && e.message);
        }
        pinTetapkanStatus('Failed');
    });

    srv.listen(PINLIVE_PORT, () => {
        console.log('📌 [PINLIVE] server online Ready mein port ' + PINLIVE_PORT);
        pinTetapkanStatus('Active');
    });
    return srv;
}

function pinDetak() {
    const jantung = setInterval(() => {
        for (const ws of pinSemuaSoket) {
            if (ws.alive === false) { ws.terminate(); pinSemuaSoket.delete(ws); continue; }
            ws.alive = false;
            ws.ping();
        }
    }, 30000);

    const perDetik = setInterval(() => {
        const now = Date.now();
        for (const ws of pinSemuaSoket) {
            if (ws.pesanPerDetik > 200) { ws.close(1008); pinSemuaSoket.delete(ws); }
            ws.pesanPerDetik = 0;
        }
        for (const ws of pinSemuaSoket) {
            if (ws.pinSampai && ws.pinSampai < now) {
                pinKirim(ws, { t: 'pl_kunci_habis' });
                try { ws.close(); } catch (e) { }
                pinSemuaSoket.delete(ws);
            }
        }
        pinBersihkanKunci();
    }, 1000);

    if (jantung.unref) jantung.unref();
    if (perDetik.unref) perDetik.unref();
}

let pinSudahNyala = false;

/** ON karein server pin live. Safe dipanggil baar baar. */
function nyalakan() {
    if (pinSudahNyala) return;
    pinSudahNyala = true;
    pinNyalakanServer();
    pinDetak();
}

/** Sama polanya ke sath Chess-relay.js/musiklive-relay.js: wait karein listen() complete naya jawab. */
function saatSiap(fn) {
    if (pinStatus !== 'belum') return fn(pinAktifFlag);
    pinAntreSiap.push(fn);
}

module.exports = {
    nyalakan,
    buatKunci: pinBuatKunci,
    saatSiap,
    aktif: () => pinAktifFlag,
    PORT: PINLIVE_PORT
};
    },
    "livenet/pinterest": (module, exports, require) => {
/*
 * Module scraping sirf ke liye pencarian Pin mein Pinterest.
 * Used ke liye command WhatsApp: .pin <query>
 *
 * Method Work: lein cookie start se Page Pinterest, phir panggil
 * endpoint internal "BaseSearchResource" ka Pinterest (used ki taraf se
 * Feature search mein web wo log khud) ke liye dapetin Result pencarian pin.
 */

const { CookieJar } = require('tough-cookie');

const PINTEREST_HOST = 'https://id.pinterest.com';
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:152.0) Gecko/20100101 Firefox/152.0';

// Order varian video jo zyada pasand kiya jata hai - sab kuch MP4 seedha (nahi hai
// manifest HLS). Diurutkan se resolusi sab se zyada ke neecha taake
// kualitasnya accha lekin Fixed wajar banayein bheja gaya ke zariye WebSocket.
const VIDEO_KEY_PREFERENSI = ['V_720P', 'V_EXP7', 'V_EXP6', 'V_EXP5', 'V_EXP4', 'V_EXP3', 'V_EXP2', 'V_EXP1'];

function bukanManifestHls(key, url) {
    if (!url) return false;
    if (/hls/i.test(key)) return false;
    if (/\.m3u8(\?|$)/i.test(url)) return false;
    return true;
}

/**
 * Select karein URL video MP4 Best se list varian video Pinterest.
 * Sengaja MENGHINDARI varian HLS (mis. V_HLSV4/V_HLSV3) is liye manifest
 * (.m3u8) jo isinya list segmen - nahi file video utuh, toh nahi kar sakte
 * played seedha se data URI base64 jaise jo used pinlive-relay.
 * @param {object|null|undefined} videoList - pin.videos.video_list se Pinterest.
 * @returns {string|null}
 */
function pickBestVideoUrl(videoList) {
    if (!videoList || typeof videoList !== 'object') return null;

    for (const key of VIDEO_KEY_PREFERENSI) {
        const v = videoList[key];
        if (v && v.url && bukanManifestHls(key, v.url)) return v.url;
    }
    // Fallback: talash karein varian doosra kya sirf jo nahi hai HLS.
    for (const key of Object.keys(videoList)) {
        const v = videoList[key];
        if (v && v.url && bukanManifestHls(key, v.url)) return v.url;
    }
    return null;
}

/**
 * Search karein pin mein Pinterest ki bunyad par Word key.
 * @param {string} query - Word key pencarian.
 * @param {object} [opts]
 * @param {number} [opts.limit=20] - Max Amount Result jo returned.
 * @param {string|null} [opts.bookmark=null] - Token Page lanjutan se
 * panggilan pehle wala (dekhein field `bookmark` mein Result kembalian). Send karein
 * repeat token ye ke liye sakta batch pin AGLA / NEXT se Word key jo
 * sama, nahi Result wohi repeated - used ke liye "gulir baghair habis"
 * mein Card Pinlive. Empty karein (default) ke liye Page pehla.
 * @returns {Promise<{status:string, code:number, input:string, total:number, result:object[], bookmark:string|null}>}
 */
async function searchPinterest(query, { limit = 20, bookmark = null } = {}) {
    const q = String(query || '').trim();
    if (!q) throw new Error("Query talash fill karna lazmi hai.");

    const jar = new CookieJar();

    // 1. Lein cookie start se Page bunyadi Pinterest (needed taake request talash dianggap valid)
    const initRes = await fetch(`${PINTEREST_HOST}/`, {
        method: 'GET',
        headers: {
            'user-agent': UA,
            'accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8',
            'accept-language': 'en-US,en;q=0.9',
        },
    });

    const setCookies = typeof initRes.headers.getSetCookie === 'function' ? initRes.headers.getSetCookie() : [];
    if (setCookies && setCookies.length) {
        for (const c of setCookies) {
            try { await jar.setCookie(c, PINTEREST_HOST); } catch (e) { /* cookie invalid, skip */ }
        }
    }

    const cookieString = await jar.getCookieString(PINTEREST_HOST);

    // 2. Susun payload ke mutabiq format request talash resource Pinterest
    const sourceUrl = '/search/pins/?q=' + encodeURIComponent(q) + '&rs=typed';
    const dataPayload = JSON.stringify({
        options: {
            query: q,
            scope: 'pins',
            appliedProductFilters: '---',
            domains: null,
            user: null,
            seoDrawerEnabled: false,
            applied_unified_filters: null,
            auto_correction_disabled: false,
            journey_depth: null,
            source_id: null,
            source_module_id: null,
            source_url: sourceUrl,
            static_feed: false,
            selected_one_bar_modules: null,
            query_pin_sigs: null,
            page_size: null,
            price_max: null,
            price_min: null,
            query_image_pins: null,
            request_params: null,
            top_pin_ids: null,
            article: null,
            corpus: null,
            customized_rerank_type: null,
            filters: null,
            rs: 'typed',
            redux_normalize_feed: true,
            // Endpoint internal ye (BaseSearchResource) sama jaise jo istemal hota hai
            // Pinterest khud banayein "load karein dobara" waqt aap gulir neeche mein web -
            // token bookmark se Response pehle wala bheja gaya back ke zariye array ye
            // taake sakta hai batch pin AGLA / NEXT. Array khali = Page pehla.
            bookmarks: bookmark ? [bookmark] : []
        },
        context: {}
    });

    const url = `${PINTEREST_HOST}/resource/BaseSearchResource/get/?source_url=${encodeURIComponent(sourceUrl)}&data=${encodeURIComponent(dataPayload)}&_=${Date.now()}`;

    // 3. Panggil endpoint talash
    const res = await fetch(url, {
        method: 'GET',
        headers: {
            'user-agent': UA,
            'accept': 'application/json, text/javascript, */*; q=0.01',
            'accept-language': 'en-US,en;q=0.9',
            'accept-encoding': 'gzip, deflate, br, zstd',
            'referer': `${PINTEREST_HOST}/`,
            'x-requested-with': 'XMLHttpRequest',
            'x-app-version': '8048c97',
            'x-pinterest-appstate': 'active',
            'x-pinterest-source-url': '/',
            'x-pinterest-pws-handler': 'www/index.js',
            'screen-dpr': '1.25',
            'sec-fetch-dest': 'empty',
            'sec-fetch-mode': 'cors',
            'sec-fetch-site': 'same-origin',
            'cookie': cookieString
        },
    });

    const text = await res.text();
    let data;
    try { data = JSON.parse(text); } catch (e) { data = null; }

    const status = data && data.resource_response && data.resource_response.status === 'success' ? 'success' : 'failed';
    const rawResults = (data && data.resource_response && data.resource_response.data && data.resource_response.data.results) || [];

    // Token banayein batch agla / Next. Pinterest naruhnya mein kuch Location
    // tergantung Version endpoint - tried berurutan. Waqt nateeja Sahi-Sahi
    // khatam, Pinterest balikin string "-end-" (nahi hai null/khali), toh wo
    // sengaja disamakan ke sath "nahi maujood hai dobara".
    const bookmarkMentah =
        (data && data.resource_response && data.resource_response.bookmark) ||
        (data && data.resource_response && data.resource_response.data && data.resource_response.data.bookmark) ||
        null;
    const bookmarkLanjut = (bookmarkMentah && bookmarkMentah !== '-end-') ? bookmarkMentah : null;

    const result = rawResults
        .map((pin) => ({
            id: pin.id,
            title: pin.grid_title || pin.title || null,
            description: pin.description || null,
            // "orig" istemal hota hai banayein unduhan/Display bhara hua (sakta hai kuch MB).
            image: (pin.images && pin.images.orig && pin.images.orig.url) || null,
            // "thumb" sirf banayein grid talash - door zyada chota, taake Card
            // Pinlive nahi zaroorat hai interesting tasveer orig sirf banayein Box chota.
            // Pinterest aam taur par ke paas hai kuch varian Size; lein jo sab se
            // chota jo Available, naya up agar nahi maujood hai.
            thumb: (pin.images && (
                (pin.images['236x'] && pin.images['236x'].url) ||
                (pin.images['474x'] && pin.images['474x'].url) ||
                (pin.images['170x'] && pin.images['170x'].url) ||
                (pin.images.orig && pin.images.orig.url)
            )) || null,
            link: pin.link || null,
            domain: pin.domain || null,
            pinner: (pin.pinner && pin.pinner.full_name) || null,
            username: (pin.pinner && pin.pinner.username) || null,
            likes: (pin.reaction_counts && pin.reaction_counts['1']) || 0,
            created_at: pin.created_at || null,
            // Kuch hissa pin ke paas hai video (pin.videos.video_list, kuch resolusi).
            // Istemal hota hai banayein feature .pinx video - dekhein pickBestVideoUrl() di
            // neeche. IMPORTANT: zaroori hai MP4 seedha, Nahi hai manifest HLS (.m3u8),
            // kyunke videonya bheja gaya ke zariye WebSocket ke taur par data URI
            // (base64 utuh) - <video> nahi sakta hai playing manifest HLS se
            // data URI (zaroorat hai hls.js/native HLS Safari banayein streaming
            // segmen), toh agar kepilih HLS video- kelihatan "ga sakta hai"
            // played bilkul.
            video: pickBestVideoUrl(pin.videos && pin.videos.video_list) || null,
        }))
        .filter((r) => r.image)
        .slice(0, limit);

    return {
        status,
        code: res.status,
        input: q,
        total: result.length,
        result,
        // null matlab mat requested dobara (query ye ho chuka nahi ke paas hai
        // Page lanjutan) - pemanggil (pinlive-relay.js) use karta hai ye banayein
        // pata hai kab zaroori hai stop auto-load karein & kaha "ho chuka khatam".
        bookmark: bookmarkLanjut,
    };
}

module.exports = { searchPinterest, pickBestVideoUrl };
    },
    "livenet/cloudflared": (module, exports, require) => {
// ===========================================================================
// AUTO CLOUDFLARED — Download & install cloudflared automatic
// Istemal hota hai ki taraf se sab tunnel (ytlive, spotifylive, pinlive)
// Nahi zaroorat hai wget/curl manual — download istemal karein https default Node.js
// ===========================================================================

const fs = require('fs');
const path = require('path');
const https = require('https');
const { execSync } = require('child_process');


// Location cloudflared jo hoga downloaded
const CLOUDFLARED_PATH = path.join(process.cwd(), 'cloudflared');

// URL download cloudflared linux amd64
const CLOUDFLARED_ARCH = process.arch === 'arm64' ? 'arm64' : process.arch === 'arm' ? 'arm' : 'amd64';
const CLOUDFLARED_URL = 'https://github.com/cloudflare/cloudflared/releases/latest/download/cloudflared-linux-' + CLOUDFLARED_ARCH;

function sudahAda() {
    try {
        if (!fs.existsSync(CLOUDFLARED_PATH)) return false;
        fs.accessSync(CLOUDFLARED_PATH, fs.constants.X_OK);
        return true;
    } catch (e) {
        return false;
    }
}

function downloadFile(url, tujuan, redirect = 0) {
    return new Promise((selesai, gagal) => {
        if (redirect > 5) return gagal(new Error('Bohot zyada hai redirect'));

        https.get(url, { headers: { 'User-Agent': 'cloudflared-installer/1.0' } }, (res) => {
            // Follow karein redirect
            if (res.statusCode === 301 || res.statusCode === 302 || res.statusCode === 307 || res.statusCode === 308) {
                const loc = res.headers.location;
                res.resume();
                if (!loc) return gagal(new Error('Redirect baghair Location header'));
                return downloadFile(loc, tujuan, redirect + 1).then(selesai).catch(gagal);
            }

            if (res.statusCode !== 200) {
                res.resume();
                return gagal(new Error('HTTP ' + res.statusCode));
            }

            const file = fs.createWriteStream(tujuan);
            let total = 0;
            res.on('data', (d) => { total += d.length; });
            res.pipe(file);
            file.on('finish', () => {
                file.close();
                selesai(total);
            });
            file.on('error', (e) => {
                try { fs.unlinkSync(tujuan); } catch (x) { }
                gagal(e);
            });
        }).on('error', gagal);
    });
}

async function pastikanCloudflared() {
    if (process.platform !== 'linux') {
        console.log('ℹ️ [AUTO-CF] auto-download sirf ke liye Linux. Install karein cloudflared manual ya fill karein environment variable CLOUDFLARED_BIN.');
        return null;
    }
    if (sudahAda()) {
        console.log('✅ [AUTO-CF] cloudflared ho chuka maujood hai di ' + CLOUDFLARED_PATH);
        return CLOUDFLARED_PATH;
    }

    console.log('⬇️ [AUTO-CF] cloudflared nahi mila, download automatic...');
    try {
        const bytes = await downloadFile(CLOUDFLARED_URL, CLOUDFLARED_PATH);
        fs.chmodSync(CLOUDFLARED_PATH, 0o755);
        console.log('✅ [AUTO-CF] cloudflared kamyab downloaded (' + Math.round(bytes / 1048576) + ' MB)');
        return CLOUDFLARED_PATH;
    } catch (e) {
        console.error('❌ [AUTO-CF] nakaam download cloudflared:', e.message);
        return null;
    }
}

module.exports = { pastikanCloudflared, CLOUDFLARED_PATH };
    },
    "htmlcard": (module, exports, require) => {
// Sender Card HTML (rich response) ke liye Abdul MD.
// Card statis: sab data ditanam mein HTML, baghair fetch (sandbox WA memblokir network).
const DEFAULT_BOT_JID = "867051314767696@bot"
const KAPABILITAS = [34, 58, 29, 1, 67, 60, 55, 8]
const hex = (n) => Array.from({ length: n }, () => Math.floor(Math.random() * 16).toString(16)).join("")
const randomResponseId = () => `${hex(8)}-${hex(4)}-4${hex(3)}-a${hex(3)}-${hex(12)}`

function buildRichHtmlPayload(html, title = "Card", opts = {}) {
  // opts.quoted = object paigham (m) jo chahte hain mein-reply: kutipannya show mein mein Card, jaise Reply normal
  const q = require('./dquote').quoteOf(opts.quoted), qCtx = q && q.message ? { stanzaId: q.key.id, participant: q.key.participant || q.sender, remoteJid: q.chat, quotedMessage: q.message } : {}
  return {
    messageContextInfo: { deviceListMetadata: {}, deviceListMetadataVersion: 2, botMetadata: { capabilityMetadata: { capabilities: KAPABILITAS } } },
    botForwardedMessage: { message: { richResponseMessage: {
      messageType: 1,
      submessages: [{ messageType: 2, messageText: title }],
      unifiedResponse: { data: Buffer.from(JSON.stringify({
        response_id: randomResponseId(),
        sections: [{ view_model: { primitive: { __typename: "GenAIaeacdsnwHtmlPrimitive", payload: html, trusted_sources: [] }, __typename: "GenAISingleLayoutViewModel" } }],
      })).toString("base64") },
      contextInfo: { forwardingScore: 1, isForwarded: true, forwardedAiBotMessageInfo: { botJid: DEFAULT_BOT_JID }, forwardOrigin: 4, ...qCtx },
    } } },
  }
}

async function sendHtmlCard(sock, m, html, title, emoji = "✨", opts = {}) {
  try {
    await sock.relayMessage(m.chat, buildRichHtmlPayload(html, title, opts), {})
    try { await sock.sendMessage(m.chat, { react: { text: emoji, key: m.key } }) } catch {}
    return true
  } catch (err) {
    console.error(`[HTMLCARD:${title}] nakaam bhejein:`, err.message)
    await sock.sendMessage(m.chat, { text: "❌ Card nakaam bheja gaya. Feature ye zaroorat hai WhatsApp Latest Version." }, { quoted: m })
    return false
  }
}

const safeJson = (obj) => JSON.stringify(obj).replace(/</g, "\\u003c").replace(/>/g, "\\u003e").replace(/&/g, "\\u0026").replace(/\u2028|\u2029/g, "")
const escapeHtml = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]))

const BASE_CSS = String.raw`
:root{--bg:#070914;--card:#12162b;--card2:#1b2040;--ink:#fff;--soft:#98a2cc;--line:#2a3158;--acc:#8b5cf6;--acc2:#22d3ee;--warn:#f59e0b;--red:#ef4444;--blue:#38bdf8;--sys:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;}
*{margin:0;padding:0;box-sizing:border-box;-webkit-tap-highlight-color:transparent;}
html,body{background:transparent;color:var(--ink);font-family:var(--sys);min-height:100vh;overflow-x:hidden;-webkit-font-smoothing:antialiased;}
.stage{min-height:100vh;display:flex;align-items:flex-start;justify-content:center;padding:14px 10px;}
.app{width:100%;max-width:380px;border-radius:16px;overflow:hidden;position:relative;background:linear-gradient(160deg,#1c1446 0%,#0d1124 45%,var(--bg) 100%);box-shadow:0 18px 40px rgba(0,0,0,.55);padding:14px 12px 16px;}
.top{display:flex;align-items:center;gap:9px;margin-bottom:12px;}
.logo{width:30px;height:30px;border-radius:9px;background:var(--acc);flex:none;display:flex;align-items:center;justify-content:center;font-size:16px;}
.meta{min-width:0;flex:1;}
.title{font-size:14px;font-weight:800;}
.sub{font-size:10.5px;color:var(--soft);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;margin-top:2px;}
.chips{display:flex;gap:6px;overflow-x:auto;padding-bottom:8px;margin-bottom:8px;scrollbar-width:none;}
.chips::-webkit-scrollbar{display:none;}
.chip{flex:none;border:1px solid var(--line);background:var(--card);color:var(--soft);border-radius:20px;padding:6px 12px;font-size:12px;font-weight:700;cursor:pointer;}
.chip.on{background:var(--acc);border-color:var(--acc);color:#ffffff;}
.btn{border:0;border-radius:10px;padding:10px 12px;font-size:13px;font-weight:800;cursor:pointer;background:var(--acc);color:#ffffff;}
.btn.alt{background:var(--card2);color:var(--ink);border:1px solid var(--line);}
.btn.red{background:var(--red);color:#fff;}
.inp{width:100%;background:var(--card);border:1px solid var(--line);border-radius:10px;padding:10px 12px;color:var(--ink);font-size:14px;outline:none;font-family:var(--sys);}
.inp:focus{border-color:var(--acc);}
.box{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:10px 12px;}
.row{display:flex;gap:8px;align-items:center;}
.muted{color:var(--soft);font-size:11px;}
.hide{display:none!important;}
`;

module.exports = { buildRichHtmlPayload, sendHtmlCard, safeJson, escapeHtml, BASE_CSS }
    },
    "dquote": (module, exports, require) => {
// kutipan ke liye Card HTML: istemal karein paigham user kya maujoodgi (header Fake bisnis nahi istemal hota hai)
const quoteOf = (q) => { try { return q && q.key && q.message && q.chat ? q : null } catch { return null } }
module.exports = { quoteOf, apply: (o) => o, enabled: () => false }
    },
    "cards/pinlive": (module, exports, require) => {
    // ===========================================================================
    // CARD PINLIVE — talash karein & dekhein tasveer Pinterest seedha mein mein Card
    //
    // Pattern SENGAJA copied se buildMusikLiveHtml upar: ek WebSocket ke
    // relay- khud (lib/pinlive-relay.js), URL read kiya gaya repeat har Card
    // banaya gaya ke zariye bacaRelayPin() kyunke Address trycloudflare changed har
    // tunnel restart. Nahi maujood hai Room "bareng" jaise Spotifylive - Pinlive
    // murni Session talash karein+dekhein akela.
    //
    // Thumbnail & tasveer bhara hua Nahi sakta hai loaded ke zariye <img src="https://...">
    // normal - sandbox Card WA memblokir Request network normal (dekhein
    // note mein scrape/richhtml.js). Makanya keduanya bheja gaya ke zariye WebSocket
    // jo sama (thumbnail seedha ke taur par data URI, tasveer bhara hua cut toh
    // kuch bongkah base64), phir Card ye merakitnya toh <img>/Blob URL.
    //
    // Display meniru gaya app Pinterest: Column talash karein + Button "Talash karein" Red, deret
    // chip tag suggestion, grid dua Column, aur Screen detail ke sath penghitung index,
    // Button copy karein link, aur Button download karein. Up/down istemal hota hai banayein move Card
    // (nahi hai gulir Radius) - alasannya sama ke sath kyun Spotifylive istemal karein Button
    // banayein list gana: gulir Radius nahi sakta hai diandalkan mein mein Card WA.
    // ===========================================================================

    function escapeHtml(str) {
        return String(str == null ? '' : str)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    function buildPinLiveHtml(opts = {}) {
        const botName = escapeHtml(opts.botName || 'Bot');
        const playerName = escapeHtml(opts.playerName || 'Aap');

        const relayUrl = String(opts.relayUrl || '').trim();
        const konfig = JSON.stringify({
            url: /^wss?:\/\//.test(relayUrl) ? relayUrl : '',
            nama: opts.playerName || 'Player',
            // Key Session 30 minute. Banaya gaya bot ke zariye pinliveRelay.buatKunci(), aur
            // server memutus sambungan waise kuncinya ke zariye Period valid hai.
            kunci: String(opts.kunci || '')
        });

        return `
    <style>
    :root{
      --bg:#0b0b0b; --card:#141414; --card-2:#1c1c1c;
      --ink:#ffffff; --ink-soft:#b8b8b8; --muted:#8a8a8a;
      --red:#e60023; --red-hi:#ff2440; --line:#2a2a2a;
      --sys:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;
    }
    *{margin:0;padding:0;box-sizing:border-box;-webkit-tap-highlight-color:transparent;}
    html,body{background:transparent;color:var(--ink);font-family:var(--sys);min-height:100vh;overflow-x:hidden;-webkit-font-smoothing:antialiased;}
    .stage{min-height:100vh;display:flex;align-items:flex-start;justify-content:center;padding:14px 10px;}
    
    .app{
      width:100%;max-width:380px;border-radius:16px;overflow:hidden;position:relative;
      background:linear-gradient(180deg,#232323 0%,#161616 26%,var(--bg) 62%);
      box-shadow:0 18px 40px rgba(0,0,0,.55);
      padding:14px 12px 16px;
    }
    
    /* ---------- header ---------- */
    .top{display:flex;align-items:center;gap:9px;margin-bottom:12px;}
    .top__logo{width:24px;height:24px;border-radius:50%;background:var(--red);flex:none;display:flex;align-items:center;justify-content:center;font-size:14px;font-weight:900;color:#fff;}
    .top__meta{min-width:0;flex:1;}
    .top__title{font-size:13px;font-weight:800;letter-spacing:.01em;}
    .top__sub{font-size:10.5px;color:var(--ink-soft);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;margin-top:2px;}
    .top__badge{font-size:9px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:var(--red-hi);border:1px solid rgba(230,0,35,.45);border-radius:20px;padding:3px 8px;flex:none;}
    
    .status{font-size:10.5px;color:var(--muted);margin-bottom:10px;min-height:13px;transition:color .2s;}
    .status.wait{color:#e0b34d;}
    .status.bad{color:#ff6b6b;}
 
 /* ---------- Column search karein ---------- */
 .searchbar{display:flex;gap:8px;margin-bottom:10px;}
    .searchbar input{
      flex:1;min-width:0;background:var(--card-2);border:1px solid var(--line);border-radius:24px;
      padding:10px 14px;color:var(--ink);font-size:13px;outline:none;
    }
    .searchbar input::placeholder{color:var(--muted);}
    .searchbar button{
      flex:none;background:var(--red);color:#fff;border:none;border-radius:24px;
      padding:0 18px;font-size:12.5px;font-weight:800;cursor:pointer;
    }
    .searchbar button:active{background:var(--red-hi);}
    .searchbar button:disabled{opacity:.5;}
    
    .tags{display:flex;gap:6px;overflow-x:auto;padding-bottom:10px;margin-bottom:2px;scrollbar-width:none;}
    .tags::-webkit-scrollbar{display:none;}
    .tag{
      flex:none;background:var(--card-2);border:1px solid var(--line);color:var(--ink-soft);
      font-size:10.5px;font-weight:600;border-radius:16px;padding:6px 11px;cursor:pointer;white-space:nowrap;
    }
    .tag:active{background:#292929;}
 
 /* ---------- grid Result ----------
 Pehle dipaging 6/Page ke zariye Button up/down (gulir Radius dianggap
 nahi diandalkan mein Card WA). Abhi grid- khud jo toh area
 gulir (overflow-y:auto internal, NAHI gulir Document/Page full) -
 nested scroll aise door zyada konsisten caught webview Card
 dibanding gulir mein level Page, aur Fixed dilengkapi Card jo enter karein
 ke sath Animation smooth (nahi main change karein fill karein achanak/kaku). Time gulir
 pahunch gaya (taqreeban) Basic, Card automatic request karein batch pin agla / Next ke
 server (dekhein cobaMuatLanjut) - toh nahi mentok sirf mein sejumlah chota
 Photo pehla sirf. */
 .gridwrap{position:relative;}
    .grid{
 display:grid;grid-template-columns:1fr 1fr;gap:8px;min-height:120px;
 /* Piksel, NAHI vh. Mein WebView Card WA ooncha viewport determined fill karein
 Card nahi Screen HP, toh 58vh banayein grid- kependekan - sirf
 kebagian dua Row Photo. 560px taqreeban 4 Row, milta julta galeri
 Pinterest mein HP. */
 max-height:560px;overflow-y:auto;overscroll-behavior:contain;
 scroll-behavior:smooth;-webkit-overflow-scrolling:touch;
 padding-bottom:2px;
 }
 .grid::-webkit-scrollbar{width:4px;}
    .grid::-webkit-scrollbar-thumb{background:var(--line);border-radius:4px;}
 
 /* sepasang Button chota up/down neeche grid - gulir Radius kabhi kabhi nahi
 taken webview Card WA (kena rebut list Message), toh ye Road
 Reserve jo hamesha use ho sakta hai. Sirf appeared agar grid- waqai
 zyada ooncha se area jo kelihatan (dekhein is-on mein gulirGrid()). */
 .grid-gulir{display:none;align-items:center;justify-content:center;gap:8px;margin:6px 0 2px;}
    .grid-gulir.is-on{display:flex;}
    .grid-gulir button{
      width:26px;height:22px;border:none;border-radius:7px;cursor:pointer;padding:0;
      background:var(--card-2);border:1px solid var(--line);color:var(--ink-soft);
      font-size:10px;line-height:1;display:flex;align-items:center;justify-content:center;
    }
    .grid-gulir button:active{background:#292929;}
    .grid-gulir button:disabled{opacity:.3;}
    .grid-gulir__info{font-size:10px;color:var(--muted);min-width:26px;text-align:center;}
    .pin-card{
      border-radius:12px;overflow:hidden;background:var(--card-2);border:1px solid var(--line);
      cursor:pointer;position:relative;aspect-ratio:3/4;
      opacity:0;transform:translateY(12px) scale(.97);
      transition:opacity .34s ease, transform .34s ease;
    }
    .pin-card.enter karein{opacity:1;transform:translateY(0) scale(1);}
 .pin-card img{width:100%;height:100%;object-fit:cover;display:block;}
    .pin-card .ph{width:100%;height:100%;display:flex;align-items:center;justify-content:center;color:var(--muted);font-size:10px;}
    .pin-card .cap{
      position:absolute;left:0;right:0;bottom:0;padding:14px 8px 6px;
      background:linear-gradient(180deg,transparent,rgba(0,0,0,.75));
      font-size:9.5px;color:#fff;font-weight:600;
      white-space:nowrap;overflow:hidden;text-overflow:ellipsis;
    }
    .pin-card .vbadge{
      position:absolute;top:6px;right:6px;width:20px;height:20px;border-radius:50%;
      background:rgba(20,20,20,.75);color:#fff;font-size:9px;display:flex;align-items:center;justify-content:center;
 }
 
 /* status neeche grid: "loading Photo doosra..." ya "ho chuka tamam show kiya gaya" */
 .gridstatus{font-size:10.5px;color:var(--muted);text-align:center;padding:9px 4px 2px;min-height:15px;}
    .gridstatus .dot{display:inline-block;width:4px;height:4px;border-radius:50%;background:var(--muted);margin-left:3px;animation:pinDot 1s infinite ease-in-out;}
    .gridstatus .dot:nth-child(2){animation-delay:.15s;}
    .gridstatus .dot:nth-child(3){animation-delay:.3s;}
    @keyframes pinDot{0%,80%,100%{opacity:.25;transform:translateY(0);}40%{opacity:1;transform:translateY(-2px);}}
    
    .empty,.hint{font-size:11.5px;color:var(--muted);text-align:center;padding:26px 10px;}
 
 /* ---------- Screen detail ---------- */
 .detail{position:absolute;inset:0;background:var(--bg);border-radius:16px;display:none;flex-direction:column;padding:12px;z-index:20;}
    .detail.show{display:flex;}
    .detail__top{display:flex;align-items:center;gap:8px;margin-bottom:10px;}
    .detail__back{flex:none;width:28px;height:28px;border-radius:50%;background:var(--card-2);border:1px solid var(--line);color:#fff;display:flex;align-items:center;justify-content:center;cursor:pointer;font-size:14px;}
    .detail__count{flex:1;text-align:center;font-size:11.5px;color:var(--ink-soft);font-weight:700;}
    .detail__copy{flex:none;height:28px;border-radius:14px;background:var(--red);color:#fff;border:none;padding:0 12px;font-size:11px;font-weight:800;cursor:pointer;display:flex;align-items:center;gap:5px;}
    .detail__copy:disabled{opacity:.55;}
    
    .detail__stage{flex:1;position:relative;border-radius:12px;overflow:hidden;background:var(--card-2);display:flex;align-items:center;justify-content:center;}
    .detail__stage img,.detail__stage video{width:100%;height:100%;object-fit:contain;display:block;opacity:0;transition:opacity .28s ease;}
    .detail__stage img.enter karein,.detail__stage video.enter karein{opacity:1;}
 .detail__stage .loading{font-size:11px;color:var(--ink-soft);}
    .detail__nav{position:absolute;right:8px;bottom:8px;display:flex;flex-direction:column;gap:8px;}
    .detail__nav button{width:34px;height:34px;border-radius:50%;border:none;background:rgba(20,20,20,.82);color:#fff;font-size:15px;cursor:pointer;box-shadow:0 4px 10px rgba(0,0,0,.4);}
    .detail__nav button:disabled{opacity:.35;}
    .detail__caption{margin-top:8px;font-size:10.5px;color:var(--ink-soft);}
    .detail__caption b{color:var(--ink);}
    
    .toast{
      position:absolute;left:50%;bottom:14px;transform:translateX(-50%) translateY(10px);
      background:rgba(20,20,20,.92);border:1px solid var(--line);color:#fff;font-size:11px;font-weight:600;
      padding:8px 14px;border-radius:20px;opacity:0;transition:opacity .2s,transform .2s;pointer-events:none;z-index:30;
    }
    .toast.show{opacity:1;transform:translateX(-50%) translateY(0);}
    
    .mati{display:none;margin-top:10px;font-size:10.5px;color:#ff8a8a;text-align:center;line-height:1.5;}
    </style>
    
    <div class="stage">
      <div class="app" id="app">
    
        <div class="top">
          <div class="top__logo">P</div>
          <div class="top__meta">
            <div class="top__title">Pinlive — ${botName}</div>
            <div class="top__sub" id="sub">Pencarian Image Pinterest seedha</div>
          </div>
          <div class="top__badge">LIVE</div>
        </div>
    
        <div class="status" id="status">Menyambung server par...</div>
    
        <div class="searchbar">
          <input id="in-q" type="text" placeholder="Cari sesuatu di Pinterest..." maxlength="80" />
          <button id="btn-cari">Search karein</button>
        </div>
        <div class="tags" id="tags" style="display:none;"></div>
    
        <div class="gridwrap">
          <div class="grid" id="grid"></div>
        </div>
        <div class="grid-gulir" id="grid-gulir">
          <button id="grid-atas" title="Ke atas">▲</button>
          <span class="grid-gulir__info" id="grid-gulir-info"></span>
          <button id="grid-bawah" title="Ke bawah">▼</button>
        </div>
        <div class="gridstatus" id="gstatus" style="display:none;"></div>
        <div class="hint" id="hint">Type karein Word key phir press karein Search karein ke liye start karein.</div>
    
        <div class="detail" id="detail">
          <div class="detail__top">
            <div class="detail__back" id="d-back">←</div>
            <div class="detail__count" id="d-count">1/1</div>
            <button class="detail__copy" id="d-copy">📋 Copy karein</button>
          </div>
          <div class="detail__stage" id="d-stage"><span class="loading">Menyiapkan...</span></div>
          <div class="detail__nav">
            <button id="d-up">▲</button>
            <button id="d-down">▼</button>
          </div>
          <div class="detail__caption" id="d-cap"></div>
        </div>
    
        <div class="toast" id="toast"></div>
        <div class="mati" id="mati"><span>Server nahi jawab diya.</span></div>
      </div>
    </div>
    
    <script>
    (function(){
      var CFG = ${konfig};
 var $ = function(id){ return document.getElementById(id); };
 
 var ws = null, nyambung = false, ulangSambung = 0, timerSambung = null, sesiMati = false;
 
 var currentList = []; // {i,title,pinner,link,domain,thumb}
 var currentQuery = '';
 
 // Grid abhi gulir menerus (nahi hai dipaging Button up/down dobara) -
 // habisHasil menandai Word key ye ho chuka nahi ke paas hai batch lanjutan mein
 // Pinterest bilkul, sedangMuatLanjut lock kar raha hai taake gulir jo
 // dipicu baar baar mein sedetik nahi numpuk kuch pl_lanjut
 // sekaligus server par.
 var habisHasil = false;
 var sedangMuatLanjut = false;
 
 var detailOpen = false;
 var detailIndex = -1;
 // true selagi Screen detail dobara nunggu batch lanjutan (dipicu se Button
 // "▼" pas ho chuka mein Photo aakhri jo termuat) taake waise batch wo
 // pahunch gaya, Card sakta hai aage barhein automatic ke Photo agla / Next baghair orangnya
 // zaroori hai back ke grid pehle banayein "mancing" batch wo down.
 var detailTungguLanjut = false;
 var mediaCache = {}; // i -> {kind:'image'|'video', mime, url, chunks:[], total, received}
 
 function setStatus(t, kls){
 var el = $('status');
 el.textContent = t || '';
 el.className = 'status' + (kls ? ' ' + kls : '');
 }
 
 function toast(msg){
 var t = $('toast');
 t.textContent = msg;
 t.classList.add('show');
 setTimeout(function(){ t.classList.remove('show'); }, 1600);
 }
 
 function send karein(o){ try { if (ws && ws.readyState === 1) ws.send(JSON.stringify(o)); } catch(e){} }
 
 function sambung(){
 if (!CFG.url) { setStatus('Address server abhi ready nahi hai. Dobara try karein sebentar.', 'bad'); return; }
 if (ws && (ws.readyState === 0 || ws.readyState === 1)) return;
 setStatus(ulangSambung ? 'Menyambung repeat...' : 'Menyambung server par...', 'wait');
 try { ws = new WebSocket(CFG.url); } catch(e){ jadwalSambungUlang(); return; }
 
 (function(sock){
 setTimeout(function(){
 if (sock && sock.readyState === 0){ try { sock.close(); } catch(e){} }
 }, 9000);
 })(ws);
 
 ws.onopen = function(){
 send karein({ t:'pl_kunci', key: CFG.key || '' });
 nyambung = true; ulangSambung = 0;
 setStatus('Tersambung. Type karein Word key upar.', null);
 };
 ws.onclose = function(){ nyambung = false; jadwalSambungUlang(); };
 ws.onerror = function(){ try { ws.close(); } catch(e){} };
 ws.onmessage = function(ev){
 var d; try { d = JSON.parse(ev.data); } catch(e){ return; }
 if (!d || String(d.t).slice(0,3) !== 'pl_') return;
 accept(d);
 };
 }
 
 function jadwalSambungUlang(){
 if (sesiMati) return;
 if (timerSambung || !CFG.url) return;
 ulangSambung++;
 var pause = Math.min(1000 * ulangSambung, 8000);
 if (ulangSambung >= 3){
 setStatus('Server nahi jawab diya. Card ye shayad Expired.', 'bad');
 $('Dead').style.display = '';
 $('Dead').firstElementChild.textContent = 'Address server mein Card ye ho chuka nahi Alive - alamatnya changed har bot restart, toh Card purana (apalagi Result diteruskan) nahi kar sakte nyambung dobara. Send karein repeat Command .pinx ke liye sakta Card naya.';
 } else {
 setStatus('Connection putus. Trying dobara...', 'bad');
 }
 timerSambung = setTimeout(function(){ timerSambung = null; sambung(); }, pause);
 }
 
 function accept(d){
 if (d.t === 'pl_kunci_ok') { return; }
 if (d.t === 'pl_kunci_habis') {
 sesiMati = true;
 setStatus('Session Card ye khatam ho chuka hai.', 'bad');
 $('Dead').style.display = '';
 $('Dead').firstElementChild.textContent = 'Session Card ye valid hai 30 minute aur khatam ho chuka hai. Send karein .pinx dobara Card banayein naya.';
 return;
 }
 if (d.t === 'pl_err') {
 setStatus(d.m || 'Error aa gaya hai.', 'bad');
 $('btn-search karein').disabled = false;
 // Nakaam beech mein auto-load karein-aage barhein (accha dipicu gulir grid ya
 // Button "▼" screen par detail) - lepas kuncinya abhi bhi
 // daripada nunggu limit waqt jaga-jaga mein cobaMuatLanjut, taake
 // orangnya sakta hai seedha koshish karein gulir/press karein dobara.
 if (sedangMuatLanjut) { sedangMuatLanjut = false; sembunyikanStatusGrid(); }
 if (detailTungguLanjut) { detailTungguLanjut = false; renderDetailFrame(); }
 return;
 }
 if (d.t === 'pl_kosong') {
 $('btn-search karein').disabled = false;
          currentList = [];
          habisHasil = true;
          sedangMuatLanjut = false;
          $('grid').innerHTML = '';
          sembunyikanStatusGrid();
          $('hint').style.display = '';
          $('hint').textContent = 'Maujood nahi hai Result ke liye "' + d.q + '". Try karein Word key doosra.';
 return;
 }
 if (d.t === 'pl_hasil') { onHasil(d); return; }
 if (d.t === 'pl_hasil_tambahan') { onHasilTambahan(d); return; }
 if (d.t === 'pl_habis') { onHabis(d); return; }
 if (d.t === 'pl_media_proses') { onMediaProses(d); return; }
 if (d.t === 'pl_media_meta') { onMediaMeta(d); return; }
 if (d.t === 'pl_media_bongkah') { onMediaBongkah(d); return; }
 if (d.t === 'pl_media_selesai') { onMediaSelesai(d); return; }
 }
 
 function onHasil(d){
 $('btn-search karein').disabled = false;
        currentQuery = d.q;
        currentList = d.list || [];
        habisHasil = !!d.habis;
        sedangMuatLanjut = false;
        $('sub').textContent = 'Result ke liye "' + d.q + '" (' + currentList.length + ')';
 setStatus('Ketuk galat ek Image dekhne ke liye full.', null);
 $('hint').style.display = 'none';
 
 // IMPORTANT: clean karein cache media & band karein Screen detail har nateeja
 // talash naya aaya. Baghair ye, index (0,1,2,...) istemal hota hai repeat
 // har talash naya, toh agar pehle wala kabhi kholein detail index 0
 // mein Word key purana, Card sakta hai nampilin tasveer/video Purana wo dobara
 // waqt index 0 opened mein nateeja talash jo naya - caption sahi
 // (taken se currentList Latest) lekin gambarnya nyasar ke paas hai jo
 // purana.
 mediaCache = {};
 if (detailOpen) tutupDetail();
 
 var tagsEl = $('tags');
 tagsEl.innerHTML = '';
 (d.tags || []).forEach(function(tag){
          var chip = document.createElement('div');
          chip.className = 'tag';
          chip.textContent = tag;
          chip.onclick = function(){ $('in-q').value = tag; mulaiCari(tag); };
 tagsEl.appendChild(chip);
 });
 tagsEl.style.display = (d.tags && d.tags.length) ? 'flex' : 'none';
 
 var grid = $('grid');
 grid.innerHTML = '';
 grid.scrollTop = 0;
 sembunyikanStatusGrid();
 tambahKartu(currentList);
 if (habisHasil) tampilkanStatusHabis();
 gulirGrid.update karein();
 }
 
 // Banayein ek elemen Card pin banayein grid - dipisah se tambahKartu taake
 // sakta hai istemal hota hai accha waqt render nateeja talash naya ya waqt
 // menyisipkan batch izafi nateeja gulir neeche (pl_hasil_tambahan).
 function buatKartuPin(p){
 var card = document.createElement('div');
 card.className = 'pin-card';
 if (p.thumb) {
 var img = document.createElement('img');
 img.src = p.thumb;
 card.appendChild(img);
 } else {
 var ph = document.createElement('div');
 ph.className = 'ph';
 ph.textContent = 'Failed load karein';
 card.appendChild(ph);
 }
 if (p.video) {
 var vb = document.createElement('div');
 vb.className = 'vbadge';
 vb.textContent = '▶';
 card.appendChild(vb);
 }
 if (p.title) {
 var cap = document.createElement('div');
 cap.className = 'cap';
 cap.textContent = p.title;
 card.appendChild(cap);
 }
 card.onclick = function(){ bukaDetail(p.i); };
 return card;
 }
 
 // Add karein Card ke grid Baghair membuang fill karein jo ho chuka maujood hai (istemal hota hai accha
 // banayein render start ya nyisip batch naya pas gulir pahunch gaya neeche), phir
 // dein Animation dakhil hon smooth (fade + up dikit) - nahi hai main appeared
 // seedha kaku. Class 'dakhil hon' sengaja shamil kiya gaya baad frame
 // agla / Next (double rAF) taake browser sempat "dekh raha hai" pehle state
 // shuru mein (opacity 0) pehle transisi CSS- Road; agar class-
 // added mein frame jo sama, browser sakta hai menggabungnya toh ek
 // render aur transisinya nahi kelihatan bilkul.
 function tambahKartu(list){
 if (!list || !list.length) return;
 var grid = $('grid');
 var elBaru = list.map(function(p){
 var card = buatKartuPin(p);
 grid.appendChild(card);
 return card;
 });
 requestAnimationFrame(function(){
 requestAnimationFrame(function(){
 elBaru.forEach(function(el){ el.classList.add('enter karein'); });
 });
 });
 }
 
 function sembunyikanStatusGrid(){
 $('gstatus').style.display = 'none';
 }
 function tampilkanStatusMuat(){
 var el = $('gstatus');
 el.style.display = '';
 el.className = 'gridstatus';
 el.innerHTML = 'Loading Photo doosra<span class="dot"></span><span class="dot"></span><span class="dot"></span>';
 }
 function tampilkanStatusHabis(){
 var el = $('gstatus');
 el.style.display = '';
 el.className = 'gridstatus';
 el.textContent = 'Ho chuka tamam Photo show kiya gaya ke liye Word key ye.';
 }
 
 // Sepasang Button chota "Upar"/"Neeche" neeche grid - Reserve
 // banayein gulir Radius jo kabhi kabhi nahi taken webview Card WA. Tombolnya
 // sirf show agar fill karein grid waqai zyada ooncha se area jo
 // kelihatan, aur off khud pas ho chuka mentok upar/neeche. Dipanggil
 // repeat (update karein) har grid digulir aur har maujood hai Card naya dakhil hon.
 function pasangGulirGrid(){
 var el = $('grid');
 function update karein(){
 var sakta = el.scrollHeight - el.clientHeight > 4;
 $('grid-gulir').className = 'grid-gulir' + (sakta ? ' is-on' : '');
 if (!bisa) return;
 $('grid-upar').disabled = el.scrollTop <= 1;
          $('grid-bawah').disabled = el.scrollTop >= el.scrollHeight - el.clientHeight - 1;
 var hal = Math.max(1, Math.ceil(el.scrollHeight / Math.max(1, el.clientHeight)));
 var abhi = Math.min(hal, Math.floor(el.scrollTop / Math.max(1, el.clientHeight)) + 1);
 $('grid-gulir-info').textContent = abhi + '/' + hal;
 }
 function swipe karein(direction){
 el.scrollTop += direction * Math.max(80, el.clientHeight - 40);
 setTimeout(update karein, 260);
 }
 $('grid-upar').addEventListener('click', function(){ swipe karein(-1); });
 $('grid-neeche').addEventListener('click', function(){ swipe karein(1); });
 return { update karein: update karein };
 }
 var gulirGrid = pasangGulirGrid();
 
 // Dipanggil waqt grid digulir pahunch gaya (taqreeban) Basic. Locked ke zariye
 // sedangMuatLanjut taake kuch event scroll beruntun mein sedetik
 // nahi numpuk kuch Request pl_lanjut sekaligus server par.
 function cobaMuatLanjut(){
 if (sedangMuatLanjut || habisHasil) return;
 if (!nyambung || !currentQuery || !currentList.length) return;
 sedangMuatLanjut = true;
 tampilkanStatusMuat();
 send karein({ t:'pl_lanjut', q: currentQuery });
 // Jaga-jaga agar balasannya nyasar/missing total (mis. Connection putus
 // exact waqt wo, baghair sempat bhejein pl_err/pl_habis) - lepas key
 // gulirnya khud baad kuch second taake trial agla / Next
 // abhi bhi sakta hai Road. Agar pata chala ho chuka answered zyada pehle (ke zariye
 // onHasilTambahan/onHabis/pl_err), flag-flag ye ho chuka back false
 // duluan toh blok neeche nahi kar raha hai kuch bhi.
 setTimeout(function(){
 sedangMuatLanjut = false;
 if (detailTungguLanjut) {
 detailTungguLanjut = false;
 renderDetailFrame();
 toast('Failed! Load nahi ho saka Photo agla / Next. Dobara try karein.');
 }
 }, 12000);
 }
 
 $('grid').addEventListener('scroll', function(){
 var g = $('grid');
 if (g.scrollTop + g.clientHeight >= g.scrollHeight - 90) cobaMuatLanjut();
 gulirGrid.update karein();
 }, { passive: true });
 
 function onHasilTambahan(d){
 if (d.q !== currentQuery) return;
 sedangMuatLanjut = false;
 var mulaiDari = currentList.length;
 currentList = currentList.concat(d.list || []);
 tambahKartu(d.list || []);
 
 if (d.habis) { habisHasil = true; tampilkanStatusHabis(); }
 else { sembunyikanStatusGrid(); }
 gulirGrid.update karein();
 
 // Screen detail dobara nunggu batch ye banayein aage barhein automatic (dekhein
 // $('d-down').onclick) - waise maujood hai Photo naya, seedha move ke Photo
 // pehla se batch barunya baghair orangnya zaroorat hai back ke grid pehle.
 if (detailOpen && detailTungguLanjut && (d.list || []).length) {
 detailTungguLanjut = false;
 detailIndex = mulaiDari;
 renderDetailFrame();
 mintaMedia(detailIndex);
 } else if (detailOpen) {
 renderDetailFrame(); // total & status Button "▼" shamil hon ter-update
 }
 }
 
 function onHabis(d){
 if (d.q !== currentQuery) return;
 sedangMuatLanjut = false;
 habisHasil = true;
 tampilkanStatusHabis();
 if (detailOpen && detailTungguLanjut) {
 detailTungguLanjut = false;
 renderDetailFrame();
 toast('Ho chuka Photo aakhri ke liye Word key ye.');
 }
 }
 
 function mulaiCari(q){
 q = String(q || '').trim();
        if (!q) return;
        if (!nyambung) { setStatus('Abhi nahi tersambung server par, thora intezar karein...', 'wait'); return; }
 $('btn-search karein').disabled = true;
 setStatus('Search kar raha hai "' + q + '"...', 'wait');
 send karein({ t:'pl_cari', q: q });
 }
 $('btn-search karein').onclick = function(){ mulaiCari($('in-q').value); };
      $('in-q').addEventListener('keydown', function(ev){ if (ev.key === 'Enter') mulaiCari($('in-q').value); });
    
      // ---------------- detail ----------------
      function bukaDetail(i){
        detailOpen = true;
        detailIndex = i;
        $('detail').classList.add('show');
        renderDetailFrame();
        mintaMedia(i);
      }
      function tutupDetail(){
        detailOpen = false;
        $('detail').classList.remove('show');
 // Stop karein video jo dobara Road taake nahi gaana peeche Screen
 // waqt Card closed.
 var v = $('d-stage').querySelector('video');
        if (v) { try { v.pause(); } catch(e){} }
      }
      $('d-back').onclick = tutupDetail;
    
      function renderDetailFrame(){
        var total = currentList.length;
        $('d-count').textContent = (detailIndex + 1) + '/' + total;
        $('d-up').disabled = (detailIndex <= 0);
        // Tombol "▼" TETAP on di foto terakhir jo ho chuka termuat selama
        // kata key ye abhi bhi mungkin punya batch lanjutan (abhi nahi habisHasil) -
        // menekannya di posisi wo memicu auto-muat lewat handler di bawah,
        // nahi hai sirf dikunci diam agar grid-nya sendiri abhi nahi tahu ho chuka khatam
        // ya abhi nahi.
        $('d-down').disabled = (detailIndex >= total - 1) && habisHasil;
        var p = currentList[detailIndex] || {};
        $('d-cap').innerHTML = (p.title ? '<b>' + escapeHtmlJs(p.title) + '</b><br>' : '') + (p.pinner ? 'ki taraf se ' + escapeHtmlJs(p.pinner) : '');
 // Link pin ho chuka maujood hai se nateeja talash - nahi zaroorat hai nunggu tasveer
 // ya videonya kelar loaded banayein sakta hai copied.
 $('d-copy').disabled = !p.link;
      }
    
      function escapeHtmlJs(s){
        return String(s).replace(/[&<>"']/g, function(c){
          return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];
        });
      }
    
      $('d-up').onclick = function(){ if (detailIndex > 0) { detailIndex--; renderDetailFrame(); mintaMedia(detailIndex); } };
      $('d-down').onclick = function(){
        if (detailIndex < currentList.length - 1) {
          detailIndex++; renderDetailFrame(); mintaMedia(detailIndex);
          return;
        }
        // Ho chuka di foto terakhir jo termuat. Agar kata kuncinya abhi bhi punya
        // sisa di Pinterest, tarik dulu batch berikutnya di belakang layar lalu
        // aage barhein automatic begitu sampai (dekhein onHasilTambahan) - jadi orangnya
        // nahi zaroorat hai bahir niklein ke grid dulu sirf banayein "mancing" batch berikutnya
        // turun.
        if (habisHasil) { toast('Sudah foto terakhir untuk kata kunci ini.'); return; }
        detailTungguLanjut = true;
        $('d-down').disabled = true;
        toast('Memuat foto berikutnya...');
        cobaMuatLanjut();
      };
    
      $('d-copy').onclick = function(){
        var p = currentList[detailIndex];
        if (!p) return;
    
        // Jo disalin hai URL foto/video jo Ho raha ditampilkan, nahi hai link
        // halaman Pinterest-nya. Alamat media wo naya diketahui baad server
        // bhej raha meta, jadi diambil se cache media - ke sath link halaman
        // sebagai cadangan agar medianya abhi nahi sempat dimuat.
        var c = mediaCache[detailIndex];
        var alamat = (c && c.media) || p.link;
        if (!alamat) { toast('Pin ini tidak punya link sumber.'); return; }
    
        var label = (c && c.media)
          ? (c.kind === 'video' ? 'Link video disalin' : 'Link foto disalin')
          : 'Link pin disalin';
        salinTeks(alamat, function(ok){ toast(ok ? label : 'Nakaam menyalin link'); });
      };
    
      // Koshish karein execCommand('copy') dulu (cara purana, paling luas didukung di
      // webview terbatas kayak kartu interaktif WhatsApp) - naya agar wo
      // nakaam, koshish karein clipboard API modern. PENTING: navigator.clipboard.writeText
      // di sebagian webview sakta hai melempar error LANGSUNG (nahi hai Promise
      // ditolak) begitu dipanggil - jadi zaroori hai dibungkus try/catch bhi,
      // supaya nahi berhenti diam-diam pehle sempat koshish karein cara cadangan.
      function salinTeks(teks, cb){
        cb = cb || function(){};
    
        if (fallbackSalin(teks)) { cb(true); return; }
    
        try {
          if (navigator.clipboard && navigator.clipboard.writeText) {
            var sudahDijawab = false;
            var jawab = function(ok){ if (sudahDijawab) return; sudahDijawab = true; cb(ok); };
            try {
              navigator.clipboard.writeText(teks).then(function(){ jawab(true); }).catch(function(){ jawab(false); });
            } catch(e) { jawab(false); return; }
            setTimeout(function(){ jawab(false); }, 700);
            return;
          }
        } catch(e){}
        cb(false);
      }
    
      function fallbackSalin(teks){
        try {
          var ta = document.createElement('textarea');
          ta.value = teks;
          ta.style.position = 'fixed';
          ta.style.top = '0';
          ta.style.left = '0';
          ta.style.opacity = '0';
          ta.setAttribute('readonly', '');
          document.body.appendChild(ta);
          ta.focus();
          ta.select();
          ta.setSelectionRange(0, teks.length);
          var ok = false;
          try { ok = document.execCommand('copy'); } catch(e) { ok = false; }
          document.body.removeChild(ta);
          return !!ok;
        } catch(e){ return false; }
      }
    
      function mintaMedia(i){
        var stage = $('d-stage');
        var p = currentList[i] || {};
        var kind = p.video ? 'video' : 'image';
        var c = mediaCache[i];
        if (c && c.url) {
          tampilkanMedia(c);
          return;
        }
        stage.innerHTML = '<span class="loading">' + (kind === 'video' ? 'Menyiapkan video...' : 'Menyiapkan Image...') + '</span>';
 send karein({ t:'pl_media', i: i, kind: kind, q: currentQuery });
 }
 
 // Badlein media screen par detail ke sath crossfade smooth (elemen banaya gaya ke zariye
 // DOM API, nahi hai innerHTML string, taake sakta hai dipasangi event load/loadeddata
 // banayein memicu class 'dakhil hon' - naya pudar-dakhil hon waise medianya sahi-sahi
 // Ready show kiya gaya, nahi hai main appeared kaku waise src installed).
 function tampilkanMedia(c){
 var stage = $('d-stage');
 stage.innerHTML = '';
 var el;
 if (c.kind === 'video') {
 el = document.createElement('video');
 el.src = c.url;
 el.controls = true;
 el.playsInline = true;
 el.preload = 'auto';
 } else {
 el = document.createElement('img');
 el.src = c.url;
 }
 stage.appendChild(el);
 
 var tandaiMasuk = function(){ el.classList.add('enter karein'); };
 el.addEventListener(c.kind === 'video' ? 'loadeddata' : 'load', tandaiMasuk, { once: true });
 // Data URI base64 aam taur par ho chuka Ready mein hitungan milidetik, lekin
 // jaga-jaga agar event load- entah kyun nahi kabhi nembak mein
 // kuch hissa webview Card - paksa Fixed appeared ke zariye timeout singkat
 // taake gambarnya nahi nyangkut transparan selamanya.
 setTimeout(tandaiMasuk, 400);
 }
 
 function onMediaProses(d){
 // Buang Reply "nyasar" se talash pehle wala (dekhein note mein
 // onHasil) - agar query mein Reply ho chuka nahi sama ke sath jo on
 // abhi, abaikan total, mat disentuh cache/Display bilkul.
 if (d.q !== currentQuery) return;
 if (d.i !== detailIndex) return;
 $('d-stage').innerHTML = '<span class="loading">' + (d.kind === 'video' ? 'Menyiapkan video...' : 'Menyiapkan Image...') + '</span>';
 }
 function onMediaMeta(d){
 if (d.q !== currentQuery) return;
 mediaCache[d.i] = { kind: d.kind, mime: d.mime, media: d.media || null, chunks: new Array(d.totalBongkah), total: d.totalBongkah, received: 0, url: null };
 if (d.i === detailIndex && d.fallback) {
 toast(d.kind === 'image' ? 'Video available nahi hai, show kar raha hai Image' : 'Loading repeat media');
 }
 }
 function onMediaBongkah(d){
 if (d.q !== currentQuery) return;
 var c = mediaCache[d.i];
 if (!c) return;
 c.chunks[d.c] = d.data;
 c.received++;
 if (d.i === detailIndex && c.total > 1) {
 var pct = Math.round((c.received / c.total) * 100);
 var lbl = $('d-stage').querySelector('.loading');
 if (lbl) lbl.textContent = (c.kind === 'video' ? 'Loading video... ' : 'Loading Image... ') + pct + '%';
 }
 }
 function onMediaSelesai(d){
 if (d.q !== currentQuery) return;
 var c = mediaCache[d.i];
 if (!c) return;
        var b64 = c.chunks.join('');
        c.url = 'data:' + c.mime + ';base64,' + b64;
        c.chunks = null;
        if (d.i === detailIndex) tampilkanMedia(c);
      }
    
      sambung();
    })();
    </script>
    `;
    }

    module.exports = { buildPinLiveHtml };
        }
}

const feature = (module, exports, require) => {
// CARD LIVE: Pinlive — talash karein & dekhein tasveer/video Pinterest seedha mein mein Card WhatsApp
//   .pinx
const LN = require('../../lib/livenet')
const __tunggu = async (cek, ms) => { const t0 = Date.now(); let v = cek(); while (!v && Date.now() - t0 < ms) { await new Promise((r) => setTimeout(r, 1500)); v = cek() } return v }
const { buildPinLiveHtml } = require('../../lib/cards/pinlive')
const { sendHtmlCard } = require('../../lib/htmlcard')

module.exports = {
  name: 'pinx',
  alias: [],
  category: 'rich',
  desc: 'Talash karein & dekhein tasveer/video Pinterest seedha mein mein Card WhatsApp',
  run: async ({ sock, m, reply, pushname }) => {
    LN.start()
    if (!LN.pin.aktif()) {
      await reply('Menyiapkan server Pinlive. Pehli baar sakta hai 30-90 second (download kar raha aur menyalakan tunnel), meherbani kar ke intezar karein...')
      if (!(await __tunggu(() => LN.pin.aktif(), 25000))) return reply('Server Pinlive abhi nahi menyala. Check karein log bot: aam taur par cloudflared nakaam downloaded ya VPS memblokir GitHub. Install karein manual: cloudflared folder mein bot ya fill karein CLOUDFLARED_BIN, phir koshish karein dobara.')
    }
    let relayUrl = LN.pinT.bacaRelayPin()
    if (!relayUrl) relayUrl = await __tunggu(() => LN.pinT.bacaRelayPin(), 90000)
    if (!relayUrl) return reply('Tunnel Pinlive abhi nahi terbentuk. Koshish karein dobara thora; agar Fixed nakaam check karein log cloudflared console mein bot.')
    const kunci = LN.pin.buatKunci(m.sender, { bebas: false })
    const botName = (sock.user && sock.user.name) || global.namebot || 'Abdul MD'
    const html = buildPinLiveHtml({ botName, playerName: pushname || m.sender.split('@')[0], relayUrl, kunci })
    await sendHtmlCard(sock, m, html, `Pinlive - ${botName}`, '📌')
  },
}
    }

dioRegister("rich/pinlive", feature, libs)

let handler = (m, ctx) => dioRun("rich/pinlive", m, ctx)

handler.command = ['pinx']
handler.help = ['pinx']
handler.tags = ['rich']

const __plugin = handler

// ek command = naam file; command purana dibuang (alias)
export default oneCommand(__plugin, 'pinlive', { subs: false })
