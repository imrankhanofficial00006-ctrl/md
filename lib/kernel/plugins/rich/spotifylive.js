// cr: Abdul MD
import { dioRun, dioRegister } from '../../lib/engine/plugins.js'
import { oneCommand } from '../../lib/engine/plugins.js'

// ───────── logika feature (pehle wala mein lib/) ─────────
const libs = {
    "livenet": (module, exports, require) => {
// Penyalaan relay + tunnel ka feature spotifylive (server relay local WebSocket + tunnel cloudflared),
// taake Card mein mein chat sakta hai fetch kar raha hai data ke zariye network (sandbox Card WA nahi ijazat fetch normal).
// start() Safe dipanggil baar baar. Band karein ke sath LIVENET=off (environment variable).
const sp = require('livenet/spotifylive-relay'), spT = require('livenet/spotifylive-tunnel')

let started = false
function start() {
  if (started) return
  started = true
  if (String(process.env.LIVENET || '').toLowerCase() === 'off') { console.log('[livenet] LIVENET=off — spotifylive nahi ON kiya gaya'); return }
  setTimeout(() => { try { sp.nyalakan(); spT.nyalakan() } catch (e) { console.log('[spotifylive] nakaam ON:', e.message) } }, 1000)
}
module.exports = { start, sp, spT }
    },
    "livenet/spotifylive-relay": (module, exports, require) => {
// ===========================================================================
// SPOTIFYLIVE RELAY — taken EXACT se lib/musiklive-relay.js sairi
// Sirf badlein: require -> import, module.exports -> export
// Logika Nahi Tabdeel kiya gaya BILKUL
// ===========================================================================

const http = require('http');
const crypto = require('crypto');
const { EventEmitter } = require('events');
const axios = require('axios');
const { searchTrack, downloadTrack } = require('livenet/spotify');

const MUSIK_PORT = parseInt(process.env.MUSIK_PORT || '3940', 10);
const MUSIK_MAKS_PESAN = 400 * 1024;
const MUSIK_BONGKAH = 120 * 1024;
const MUSIK_MAKS_ANGGOTA = 10;
const MUSIK_JEDA_KOSONG = 300000;
const MUSIK_MAKS_AUDIO = 15 * 1024 * 1024;

// ---------------------------------------------------------------------------
// 1. SERVER WEBSOCKET MIN (RFC 6455)
// ---------------------------------------------------------------------------

const WS_MAGIC = '258EAFA5-E914-47DA-95CA-C5AB0DC85B11';

function musikBingkai(opcode, payload) {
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

function musikSoket(socket) {
    const ws = new EventEmitter();
    ws.readyState = 1;
    ws.alive = true;

    let sisa = Buffer.alloc(0);
    let fragOp = 0;
    let fragBuf = [];
    let fragLen = 0;

    const tulis = (buf) => { try { if (!socket.destroyed) socket.write(buf); } catch (e) { } };

    ws.send = (teks) => {
        if (ws.readyState !== 1) return;
        tulis(musikBingkai(1, Buffer.from(String(teks), 'utf8')));
    };
    ws.ping = () => { if (ws.readyState === 1) tulis(musikBingkai(9, Buffer.alloc(0))); };
    ws.close = (kode) => {
        if (ws.readyState !== 1) return;
        const p = Buffer.allocUnsafe(2);
        p.writeUInt16BE(kode || 1000, 0);
        tulis(musikBingkai(8, p));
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

            if (len > MUSIK_MAKS_PESAN) return tutupPaksa(1009);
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
            if (opcode === 9) { tulis(musikBingkai(10, data)); continue; }
            if (opcode === 10) { ws.alive = true; continue; }

            if (opcode === 0) {
                if (!fragOp) return tutupPaksa(1002);
                fragLen += len;
                if (fragLen > MUSIK_MAKS_PESAN) return tutupPaksa(1009);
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

function musikKirim(ws, obj) {
    try { ws.send(JSON.stringify(obj)); } catch (e) { }
}

// ---------------------------------------------------------------------------
// 2. Talash & PENGAMBILAN Gana
// ---------------------------------------------------------------------------

async function musikAmbilBytes(url, batasByte) {
    const res = await axios.get(url, {
        responseType: 'arraybuffer',
        timeout: 45000,
        maxContentLength: batasByte,
        maxBodyLength: batasByte
    });
    return Buffer.from(res.data);
}

const musikSampul = new Map();
const MUSIK_SAMPUL_MAKS = 300;

async function musikAmbilSampul(url) {
    if (!url) return null;
    if (musikSampul.has(url)) return musikSampul.get(url);
    try {
        const { data, headers } = await axios.get(url, { responseType: 'arraybuffer', timeout: 6000 });
        const jenis = (headers && headers['content-type']) || 'image/jpeg';
        const b64 = 'data:' + jenis + ';base64,' + Buffer.from(data).toString('base64');
        if (musikSampul.size >= MUSIK_SAMPUL_MAKS) musikSampul.delete(musikSampul.keys().next().value);
        musikSampul.set(url, b64);
        return b64;
    } catch (e) {
        musikSampul.set(url, null);
        return null;
    }
}

// ---------------------------------------------------------------------------
// JATAH Download karein Gana PER Number BOT
// ---------------------------------------------------------------------------
let musikHookJatah = null;

function musikPasangJatah(hook) {
    musikHookJatah = (hook && typeof hook.cek === 'function') ? hook : null;
}

const MUSIK_JATAH_BEBAS = { bebas: true, sisa: Infinity, batas: Infinity, nama: '' };

function musikCekJatah(bot) {
    if (!musikHookJatah) return MUSIK_JATAH_BEBAS;
    try {
        const j = musikHookJatah.cek(String(bot || ''));
        if (!j || j.bebas) return MUSIK_JATAH_BEBAS;
        return {
            bebas: false,
            sisa: Math.max(0, Number(j.sisa) || 0),
            batas: Math.max(0, Number(j.batas) || 0),
            nama: String(j.nama || 'Free')
        };
    } catch (e) {
        console.error('[SPOTIFYLIVE] hook check karein jatah nakaam:', e && e.message);
        return MUSIK_JATAH_BEBAS;
    }
}

function musikPakaiJatah(bot) {
    if (!musikHookJatah || typeof musikHookJatah.pakai !== 'function') return;
    try { musikHookJatah.pakai(String(bot || '')); }
    catch (e) { console.error('[SPOTIFYLIVE] hook istemal karein jatah nakaam:', e && e.message); }
}

function musikKirimJatah(ws) {
    const j = musikCekJatah(ws.musikBot);
    musikKirim(ws, {
        t: 'm_jatah',
        bebas: j.bebas,
        sisa: j.bebas ? -1 : j.sisa,
        batas: j.bebas ? -1 : j.batas,
        nama: j.nama
    });
}

function musikPengikut(ws) {
    const r = ws.musikKode ? musikRuangan.get(ws.musikKode) : null;
    return !!(r && r.host !== ws);
}

function musikSiarkanKeRuangan(ws, pesan, hanyaHost = true) {
    const kode = ws.musikKode;
    if (!kode) return;
    const r = musikRuangan.get(kode);
    if (!r) return;
    if (hanyaHost && r.host !== ws) return;
    r.sentuh = Date.now();
    for (const lain of r.anggota.keys()) {
        if (lain === ws) continue;
        musikKirim(lain, pesan);
    }
}

async function musikTanganiCari(ws, q) {
    const query = String(q || '').trim();
    if (!query) return musikKirim(ws, { t: 'm_err', m: 'Type karein Title Song pehle.' });
    try {
        const hasil = await searchTrack(query, 8);
        const sampul = await Promise.all(hasil.map((tr) => musikAmbilSampul(tr.album && tr.album.imageSmall)));
        const pesan = {
            t: 'm_hasil',
            q: query,
            list: hasil.map((tr, i) => ({
                title: tr.name,
                artist: (tr.artists || []).join(', '),
                album: tr.album && tr.album.name,
                cover: sampul[i] || null,
                duration: tr.duration_ms,
                url: tr.url
            }))
        };
        musikKirim(ws, pesan);
        musikSiarkanKeRuangan(ws, pesan);
    } catch (e) {
        console.error('[SPOTIFYLIVE] nakaam talash karein:', e && e.message);
        musikKirim(ws, { t: 'm_err', m: 'Pencarian Failed. Try karein Word key doosra.' });
    }
}

async function musikTanganiPutar(ws, url) {
    if (!url || !/^https?:\/\/open\.spotify\.com\//.test(url)) {
        return musikKirim(ws, { t: 'm_err', m: 'Song valid nahi hai.' });
    }

    const gratis = musikPengikut(ws);

    if (!gratis && ws.musikSibuk) {
        return musikKirim(ws, { t: 'm_err', m: 'Abhi bhi menyiapkan Song pehle wala. Thora intezar karein.' });
    }

    const sudahDibayar = !!(ws.musikDibayar && ws.musikDibayar.has(url));

    const jatah = musikCekJatah(ws.musikBot);
    if (!jatah.bebas && !gratis && !sudahDibayar && jatah.sisa <= 0) {
        return musikKirim(ws, { t: 'm_limit', batas: jatah.batas, nama: jatah.nama });
    }

    if (!gratis) ws.musikSibuk = true;
    musikKirim(ws, { t: 'm_proses', m: 'Menyiapkan Song...' });
    try {
        const info = await downloadTrack(url, 'mp3');
        if (!info || !info.download) throw new Error('Nahi maujood hai link audio se server convert.');

        if (!jatah.bebas && !gratis && !sudahDibayar) {
            musikPakaiJatah(ws.musikBot);
            if (!ws.musikDibayar) ws.musikDibayar = new Set();
            ws.musikDibayar.add(url);
            musikKirimJatah(ws);
        }

        let cover = '';
        try {
            if (info.cover) {
                const bc = await musikAmbilBytes(info.cover, 3 * 1024 * 1024);
                cover = 'data:image/jpeg;base64,' + bc.toString('base64');
            }
        } catch (e) { }

        const audioBuf = await musikAmbilBytes(info.download, MUSIK_MAKS_AUDIO);
        const b64 = audioBuf.toString('base64');
        const totalBongkah = Math.ceil(b64.length / MUSIK_BONGKAH) || 1;

        musikKirim(ws, {
            t: 'm_meta',
            title: info.title, artist: info.artist, album: info.album,
            cover, duration: info.duration, totalBongkah
        });

        for (let i = 0; i < totalBongkah; i++) {
            if (ws.readyState !== 1) return;
            musikKirim(ws, { t: 'm_bongkah', i, data: b64.slice(i * MUSIK_BONGKAH, (i + 1) * MUSIK_BONGKAH) });
        }
        musikKirim(ws, { t: 'm_selesai' });
    } catch (e) {
        console.error('[SPOTIFYLIVE] nakaam play karein:', e && e.message);
        musikKirim(ws, { t: 'm_err', m: 'Song Failed taken/dikonversi. Try karein Song doosra.' });
    } finally {
        ws.musikSibuk = false;
    }
}

// ---------------------------------------------------------------------------
// 3. ROOM "DENGERIN BARENG"
// ---------------------------------------------------------------------------

const MUSIK_UMUR_KUNCI = 30 * 60 * 1000;
const MUSIK_UMUR_KUNCI_BEBAS = 24 * 60 * 60 * 1000;
const musikKunci = new Map();

function buatKunci(botNumber, opts) {
    musikBersihkanKunci();
    const bebas = !!(opts && opts.bebas);
    const kunci = crypto.randomBytes(9).toString('base64url');
    musikKunci.set(kunci, {
        bot: String(botNumber || ''),
        sampai: bebas ? 0 : Date.now() + MUSIK_UMUR_KUNCI,
        buang: Date.now() + (bebas ? MUSIK_UMUR_KUNCI_BEBAS : MUSIK_UMUR_KUNCI)
    });
    return kunci;
}

function musikBersihkanKunci() {
    const now = Date.now();
    for (const [k, v] of musikKunci) if ((v.buang || v.sampai) < now) musikKunci.delete(k);
}

function musikPakaiKunci(ws, kunci) {
    const v = musikKunci.get(String(kunci || ''));
    if (!v || (v.sampai && v.sampai < Date.now())) {
        musikKirim(ws, { t: 'm_kunci_habis' });
        try { ws.close(); } catch (e) { }
        return;
    }
    ws.musikBot = v.bot;
    ws.musikSampai = v.sampai;
    musikKirim(ws, { t: 'm_kunci_ok', sampai: v.sampai });
    musikKirimJatah(ws);
}

const MUSIK_KODE_ALFABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const musikRuangan = new Map();

function musikKodeBaru() {
    let kode;
    do {
        const bytes = crypto.randomBytes(4);
        kode = '';
        for (let i = 0; i < 4; i++) kode += MUSIK_KODE_ALFABET[bytes[i] % MUSIK_KODE_ALFABET.length];
    } while (musikRuangan.has(kode));
    return kode;
}

function musikSiarkanAnggota(r) {
    const daftar = Array.from(r.anggota.values()).map((a) => ({ id: a.id, nama: a.nama }));
    const hostId = (r.host && r.anggota.get(r.host) && r.anggota.get(r.host).id) || null;
    const hostNama = (r.host && r.anggota.get(r.host) && r.anggota.get(r.host).nama) || null;
    for (const ws of r.anggota.keys()) musikKirim(ws, { t: 'm_anggota', anggota: daftar, host: hostNama, hostId });
}

function musikIdBaru() {
    return Math.random().toString(36).slice(2, 8);
}

function musikCariAnggota(r, id) {
    for (const [ws, a] of r.anggota) if (a.id === id) return ws;
    return null;
}

function musikPosisiSekarang(r) {
    if (!r.state) return 0;
    if (!r.state.jalan) return r.state.posisi || 0;
    return (r.state.posisi || 0) + (Date.now() - (r.state.waktu || Date.now())) / 1000;
}

function musikTutupRuangan(kode) {
    const r = musikRuangan.get(kode);
    if (!r) return;
    if (r.timerKosong) clearTimeout(r.timerKosong);
    musikRuangan.delete(kode);
}

function musikJadwalTutupJikaKosong(kode) {
    const r = musikRuangan.get(kode);
    if (!r) return;
    if (r.timerKosong) clearTimeout(r.timerKosong);
    r.timerKosong = setTimeout(() => {
        const masih = musikRuangan.get(kode);
        if (masih && masih.anggota.size === 0) musikTutupRuangan(kode);
    }, MUSIK_JEDA_KOSONG);
}

function musikTanganiBuat(ws, nama, opsi) {
    if (ws.musikKode) musikKeluarRuangan(ws);
    const kode = musikKodeBaru();
    const o = opsi || {};
    const r = {
        anggota: new Map(), host: ws, state: null, tendang: new Set(),
        publik: !!o.publik,
        judul: String(o.judul || '').slice(0, 30),
        maks: Math.min(MUSIK_MAKS_ANGGOTA, Math.max(2, parseInt(o.maks, 10) || MUSIK_MAKS_ANGGOTA)),
        sentuh: Date.now(), timerKosong: null
    };
    ws.musikId = musikIdBaru();
    r.anggota.set(ws, { nama: String(nama || 'Player').slice(0, 20), id: ws.musikId });
    musikRuangan.set(kode, r);
    ws.musikKode = kode;
    musikKirim(ws, { t: 'm_ruang', kode, host: true, saya: ws.musikId });
    musikSiarkanAnggota(r);
}

function musikKirimDaftar(ws) {
    const daftar = [];
    for (const [kode, r] of musikRuangan) {
        if (!r.publik || r.anggota.size === 0) continue;
        const host = (r.host && r.anggota.get(r.host) && r.anggota.get(r.host).nama) || 'Host';
        daftar.push({
            kode,
            judul: r.judul || (host + ' - dengerin bareng'),
            host,
            jumlah: r.anggota.size,
            maks: r.maks || MUSIK_MAKS_ANGGOTA,
            lagu: (r.state && r.state.track && r.state.track.title) || null,
            artis: (r.state && r.state.track && r.state.track.artist) || null
        });
    }
    daftar.sort((a, b) => b.jumlah - a.jumlah);
    musikKirim(ws, { t: 'm_daftar', list: daftar.slice(0, 30) });
}

function musikTanganiGabung(ws, kode, nama) {
    const k = String(kode || '').toUpperCase().trim();
    const r = musikRuangan.get(k);
    if (!r) return musikKirim(ws, { t: 'm_err', m: 'Code Room nahi mila.' });
    if (r.anggota.size >= (r.maks || MUSIK_MAKS_ANGGOTA)) return musikKirim(ws, { t: 'm_err', m: 'Room full.' });
    if (ws.musikKode) musikKeluarRuangan(ws);

    const namaBersih = String(nama || 'Player').slice(0, 20);
    if (r.tendang && r.tendang.has(namaBersih.toLowerCase())) {
        return musikKirim(ws, { t: 'm_err', m: 'Aap pehle hi removed se Room ye.' });
    }

    ws.musikId = musikIdBaru();
    r.anggota.set(ws, { nama: namaBersih, id: ws.musikId });
    ws.musikKode = k;
    r.sentuh = Date.now();
    if (r.timerKosong) { clearTimeout(r.timerKosong); r.timerKosong = null; }
    musikKirim(ws, { t: 'm_ruang', kode: k, host: r.host === ws, saya: ws.musikId });
    musikSiarkanAnggota(r);

    if (r.state && r.state.track) {
        musikKirim(ws, {
            t: 'm_kontrol',
            dari: (r.host && r.anggota.get(r.host) && r.anggota.get(r.host).nama) || 'Host',
            aksi: 'change karein',
            posisi: musikPosisiSekarang(r),
            jalan: !!r.state.jalan,
            track: r.state.track
        });
    }
}

function musikKeluarRuangan(ws) {
    const kode = ws.musikKode;
    if (!kode) return;
    const r = musikRuangan.get(kode);
    ws.musikKode = null;
    if (!r) return;
    r.anggota.delete(ws);
    r.sentuh = Date.now();
    if (r.anggota.size === 0) { musikJadwalTutupJikaKosong(kode); return; }

    if (r.host === ws) {
        r.host = r.anggota.keys().next().value;
        r.state = null;
        musikKirim(r.host, { t: 'm_peran', host: true });
    }
    musikSiarkanAnggota(r);
}

function musikSiarkanKontrol(ws, d) {
    const kode = ws.musikKode;
    if (!kode) return;
    const r = musikRuangan.get(kode);
    if (!r) return;
    if (r.host !== ws) {
        musikKirim(ws, { t: 'm_err', m: 'Sirf host Room jo sakta setting Song.' });
        return;
    }
    r.sentuh = Date.now();

    if (d.aksi === 'ganti') {
        r.state = { track: d.track || null, url: (d.track && d.track.url) || '', posisi: 0, jalan: true, waktu: Date.now() };
    } else if (r.state) {
        r.state.posisi = Number(d.posisi) || 0;
        r.state.waktu = Date.now();
        if (d.aksi === 'play') r.state.jalan = true;
        else if (d.aksi === 'pause') r.state.jalan = false;
    }

    const anggotaKu = r.anggota.get(ws) || {};
    const nama = anggotaKu.nama || 'Player';
    for (const lain of r.anggota.keys()) {
        if (lain === ws) continue;
        musikKirim(lain, {
            t: 'm_kontrol', dari: nama, aksi: d.aksi, posisi: d.posisi,
            jalan: r.state ? r.state.jalan : true,
            track: d.track
        });
    }
}

function musikSiarkanDenyut(ws, d) {
    const kode = ws.musikKode;
    if (!kode) return;
    const r = musikRuangan.get(kode);
    if (!r || r.host !== ws) return;
    r.sentuh = Date.now();

    if (r.state) {
        r.state.posisi = Number(d.posisi) || 0;
        r.state.jalan = !!d.jalan;
        r.state.waktu = Date.now();
    }
    for (const lain of r.anggota.keys()) {
        if (lain === ws) continue;
        musikKirim(lain, { t: 'm_denyut', url: d.url, posisi: d.posisi, jalan: !!d.jalan });
    }
}

function musikSiarkanChat(ws, teks) {
    const kode = ws.musikKode;
    if (!kode) return;
    const r = musikRuangan.get(kode);
    if (!r) return;
    const anggotaKu = r.anggota.get(ws) || {};
    const nama = anggotaKu.nama || 'Player';
    const idPesan = musikIdBaru();
    for (const lain of r.anggota.keys()) {
        if (lain === ws) continue;
        musikKirim(lain, { t: 'm_chat', id: idPesan, dari: anggotaKu.id, nama, m: String(teks || '').slice(0, 120) });
    }
    musikKirim(ws, { t: 'm_chat_id', id: idPesan });
}

function musikHapusChat(ws, d) {
    const kode = ws.musikKode;
    if (!kode) return;
    const r = musikRuangan.get(kode);
    if (!r) return;
    const aku = r.anggota.get(ws);
    if (!aku) return;

    const bolehSemua = r.host === ws;
    if (!bolehSemua && d.dari && d.dari !== aku.id) {
        return musikKirim(ws, { t: 'm_err', m: 'Sirf penulisnya ya host jo sakta delete kar raha hai Message wo.' });
    }
    for (const lain of r.anggota.keys()) {
        musikKirim(lain, { t: 'm_chat_hapus', id: String(d.id || '') });
    }
}

function musikTendang(ws, d) {
    const kode = ws.musikKode;
    if (!kode) return;
    const r = musikRuangan.get(kode);
    if (!r) return;
    if (r.host !== ws) return musikKirim(ws, { t: 'm_err', m: 'Sirf host jo sakta removing Member.' });

    const sasaran = musikCariAnggota(r, String(d.id || ''));
    if (!sasaran || sasaran === ws) return;

    const data = r.anggota.get(sasaran) || {};
    if (data.nama) r.tendang.add(String(data.nama).toLowerCase());

    musikKirim(sasaran, { t: 'm_ditendang' });
    sasaran.musikKode = null;
    r.anggota.delete(sasaran);
    r.sentuh = Date.now();
    musikSiarkanAnggota(r);
    for (const lain of r.anggota.keys()) {
        musikKirim(lain, { t: 'm_chat', id: musikIdBaru(), dari: null, nama: '', m: (data.nama || 'Koi shakhs') + ' removed host.' });
    }
}

// ---------------------------------------------------------------------------
// 4. PENERUS Paigham
// ---------------------------------------------------------------------------

function musikTangani(ws, d) {
    if (d.t === 'm_cari') return void musikTanganiCari(ws, d.q);
    if (d.t === 'm_kunci') return musikPakaiKunci(ws, d.kunci);
    if (d.t === 'm_putar') return void musikTanganiPutar(ws, d.url);
    if (d.t === 'm_buat') return musikTanganiBuat(ws, d.nama, { publik: d.publik, judul: d.judul, maks: d.maks });
    if (d.t === 'm_daftar') return musikKirimDaftar(ws);
    if (d.t === 'm_gabung') return musikTanganiGabung(ws, d.kode, d.nama);
    if (d.t === 'm_keluar') { musikKeluarRuangan(ws); return; }
    if (d.t === 'm_kontrol') return musikSiarkanKontrol(ws, d);
    if (d.t === 'm_denyut') return musikSiarkanDenyut(ws, d);
    if (d.t === 'm_ping') return musikKirim(ws, { t: 'm_pong', ts: d.ts });
    if (d.t === 'm_ketik') return musikSiarkanKeRuangan(ws, { t: 'm_ketik', q: String(d.q || '').slice(0, 60) });
    if (d.t === 'm_chat') return musikSiarkanChat(ws, d.m);
    if (d.t === 'm_chat_hapus') return musikHapusChat(ws, d);
    if (d.t === 'm_tendang') return musikTendang(ws, d);
}

// ---------------------------------------------------------------------------
// 5. On karein SERVER
// ---------------------------------------------------------------------------

let musikAktif = false;
let musikStatus = 'abhi nahi';
let musikAntreSiap = [];
const musikSemuaSoket = new Set();

function musikTetapkanStatus(st) {
    if (musikStatus !== 'belum') return;
    musikStatus = st;
    musikAktif = (st === 'aktif');
    const antre = musikAntreSiap;
    musikAntreSiap = [];
    for (const fn of antre) { try { fn(musikAktif); } catch (e) { } }
}

function musikNyalakanServer() {
    const srv = http.createServer((req, res) => {
        res.setHeader('Access-Control-Allow-Origin', '*');
        if (String(req.url || '/').split('?')[0] === '/musiklive/ping') {
            res.writeHead(200, { 'Content-Type': 'text/plain' });
            res.end('SPOTIFYLIVE ' + musikRuangan.size);
        } else { res.writeHead(404); res.end(); }
    });

    srv.on('upgrade', (req, socket) => {
        const kunci = req.headers['sec-websocket-key'];
        if (!kunci || String(req.headers['upgrade'] || '').toLowerCase() !== 'websocket') {
            try { socket.destroy(); } catch (e) { }
            return;
        }
        const terima = crypto.createHash('sha1').update(kunci + WS_MAGIC).digest('base64');
        socket.write(
            'HTTP/1.1 101 Switching Protocols\r\n' +
            'Upgrade: websocket\r\n' +
            'Connection: Upgrade\r\n' +
            'Sec-WebSocket-Accept: ' + terima + '\r\n\r\n'
        );
        socket.setNoDelay(true);

        const ws = musikSoket(socket);
        musikSemuaSoket.add(ws);
        ws.pesanPerDetik = 0;

        ws.on('message', (teks) => {
            ws.pesanPerDetik++;
            let d;
            try { d = JSON.parse(teks); } catch (e) { return; }
            if (!d || typeof d.t !== 'string') return;
            if (d.t.slice(0, 2) !== 'm_') return;
            try { musikTangani(ws, d); }
            catch (e) {
                console.error('[SPOTIFYLIVE] error:', e && e.message);
                musikKirim(ws, { t: 'm_err', m: 'Maujood hai galat wala server par. Dobara try karein.' });
            }
        });

        ws.on('close', () => { musikSemuaSoket.delete(ws); musikKeluarRuangan(ws); });
    });

    srv.on('error', (e) => {
        if (e && e.code === 'EADDRINUSE') {
            console.log('⚠️ [SPOTIFYLIVE] port ' + MUSIK_PORT + ' ho chuka used — Feature Music live Dead, Feature doosra Fixed Road.');
        } else {
            console.log('⚠️ [SPOTIFYLIVE] server nakaam:', e && e.message);
        }
        musikTetapkanStatus('Failed');
    });

    srv.listen(MUSIK_PORT, () => {
        console.log('🎵 [SPOTIFYLIVE] server online Ready mein port ' + MUSIK_PORT);
        musikTetapkanStatus('Active');
    });
    return srv;
}

function musikDetak() {
    const jantung = setInterval(() => {
        for (const ws of musikSemuaSoket) {
            if (ws.alive === false) { ws.terminate(); musikSemuaSoket.delete(ws); continue; }
            ws.alive = false;
            ws.ping();
        }
    }, 30000);

    const perDetik = setInterval(() => {
        const now = Date.now();
        for (const ws of musikSemuaSoket) {
            if (ws.pesanPerDetik > 400) { ws.close(1008); musikSemuaSoket.delete(ws); }
            ws.pesanPerDetik = 0;
        }
        for (const [kode, r] of musikRuangan) {
            if (r.anggota.size === 0 && now - r.sentuh > MUSIK_JEDA_KOSONG) musikTutupRuangan(kode);
        }
        for (const ws of musikSemuaSoket) {
            if (ws.musikSampai && ws.musikSampai < now) {
                musikKirim(ws, { t: 'm_kunci_habis' });
                try { ws.close(); } catch (e) { }
                musikSemuaSoket.delete(ws);
            }
        }
        musikBersihkanKunci();
    }, 1000);

    if (jantung.unref) jantung.unref();
    if (perDetik.unref) perDetik.unref();
}

let musikSudahNyala = false;

function nyalakan() {
    if (musikSudahNyala) return;
    musikSudahNyala = true;
    musikNyalakanServer();
    musikDetak();
}

function saatSiap(fn) {
    if (musikStatus !== 'belum') return fn(musikAktif);
    musikAntreSiap.push(fn);
}

module.exports = {
    nyalakan,
    buatKunci,
    pasangJatah: musikPasangJatah,
    saatSiap,
    aktif: () => musikAktif,
    PORT: MUSIK_PORT,
    ruangan: musikRuangan
};
    },
    "livenet/spotify": (module, exports, require) => {
// ===========================================================================
// SPOTIFY SCRAPER — taken EXACT se scrape/spotify.js sairi
// Sirf badlein: require('axios') -> import axios
//              module.exports -> export
// Logika Nahi Tabdeel kiya gaya BILKUL
// ===========================================================================

const axios = require('axios');

// --- Talash (Spotify Web API - Client Credentials Flow) ---
const CLIENT_ID = 'd0b7f73c049d4f079d2c42e15f10568f';
const CLIENT_SECRET = '63a72d79d7744e33906c6fb0c048cb82';

let accessToken = null;
let tokenExpiry = 0;

async function getAccessToken() {
    if (accessToken && Date.now() < tokenExpiry) return accessToken;

    const auth = Buffer.from(`${CLIENT_ID}:${CLIENT_SECRET}`).toString('base64');
    const { data } = await axios.post(
        'https://accounts.spotify.com/api/token',
        'grant_type=client_credentials',
        {
            headers: {
                'Authorization': `Basic ${auth}`,
                'Content-Type': 'application/x-www-form-urlencoded'
            },
            timeout: 20000
        }
    );

    accessToken = data.access_token;
    tokenExpiry = Date.now() + (data.expires_in * 1000) - 5000;
    return accessToken;
}

function formatTrack(track) {
    return {
        name: track.name,
        id: track.id,
        duration_ms: track.duration_ms,
        explicit: track.explicit,
        popularity: track.popularity,
        artists: (track.artists || []).map((a) => a.name),
        album: {
            name: track.album && track.album.name,
            release_date: track.album && track.album.release_date,
            image: (track.album && track.album.images && track.album.images[0] && track.album.images[0].url) || null,
            imageSmall: (track.album && track.album.images && track.album.images.length
                ? track.album.images[track.album.images.length - 1].url
                : null) || null
        },
        url: track.external_urls && track.external_urls.spotify
    };
}

async function searchTrack(query, limit = 8) {
    const q = String(query || '').trim();
    if (!q) throw new Error("Query talash fill karna lazmi hai.");

    const token = await getAccessToken();
    const { data } = await axios.get('https://api.spotify.com/v1/search', {
        params: { q, type: 'track', market: 'US', limit },
        headers: { 'Authorization': `Bearer ${token}`, 'Accept': 'application/json' },
        timeout: 20000
    });

    const items = (data && data.tracks && data.tracks.items) || [];
    return items.map(formatTrack);
}

// --- DOWNLOAD (dlapi.app converter) ---
class SpotifyDL {
    constructor() {
        this.api = {
            meta: "https://spotify.dlapi.app/api/Gettrack",
            convert: "https://master.dlapi.app/api/v1/convert",
            task: "https://master.dlapi.app/api/v1/tasks"
        };
        this.client = axios.create({
            headers: {
                Authorization: "Bearer pGLXoCsVu0hcstAecIDwlrlbcrUzv0e1cWBJ0yuB",
                "Content-Type": "application/json",
                "User-Agent": "Spotmate/1.0"
            },
            timeout: 30000
        });
    }

    valid(url) {
        return /^(https?:\/\/)?(open\.)?spotify\.com\/(track|album|playlist|artist)\/[a-zA-Z0-9]+/.test(url || '');
    }

    async meta(url) {
        const { data } = await this.client.get(this.api.meta, { params: { spotify_url: url } });
        if (!data) throw new Error("API Data Khali");
        return data;
    }

    async convert(url, format = "mp3") {
        const { data: init } = await this.client.post(this.api.convert, { url, format });
        if (init && init.download_url) return init.download_url;
        const taskId = (init && (init.task_id || init.id));
        if (!taskId) throw new Error("No Task ID received");
        for (let i = 0; i < 60; i++) {
            await new Promise((r) => setTimeout(r, 3000));
            const { data: status } = await this.client.get(`${this.api.task}/${taskId}`);
            if (status && (status.status === "finished" || status.status === "completed")) {
                return (status.result && status.result.download_url) || status.download_url;
            }
            if (status && status.status === "failed") throw new Error("Server-side process ho raha hai nakaam");
        }
        throw new Error("Task Timeout");
    }

    async download({ url, format = "mp3" }) {
        if (!this.valid(url)) throw new Error("Ghalat Spotify URL");
        const data = await this.meta(url);
        const targetUrl = (data.external_urls && data.external_urls.spotify) || url;
        const downloadUrl = await this.convert(targetUrl, format);
        return {
            title: data.name,
            artist: data.artists ? data.artists.map((a) => a.name).join(", ") : null,
            album: data.album && data.album.name,
            duration: data.duration_ms,
            cover: data.album && data.album.images && data.album.images[0] && data.album.images[0].url,
            download: downloadUrl
        };
    }
}

const dlInstance = new SpotifyDL();

async function downloadTrack(url, format = 'mp3') {
    return await dlInstance.download({ url, format });
}

function isSpotifyUrl(url) {
    return dlInstance.valid(url);
}

module.exports = { searchTrack, downloadTrack, isSpotifyUrl };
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
    "livenet/spotifylive-tunnel": (module, exports, require) => {
// ===========================================================================
// SPOTIFYLIVE TUNNEL — taken EXACT se lib/musiklive-tunnel.js sairi
// Sirf badlein: require -> import, module.exports -> export
// Logika Nahi Tabdeel kiya gaya BILKUL
// ===========================================================================

const fs = require('fs');
const path = require('path');
const os = require('os');
const { spawn } = require('child_process');
const { pastikanCloudflared } = require('livenet/cloudflared');
const relay = require('livenet/spotifylive-relay');


const URL_FILE = path.join(process.cwd(), 'database', 'runtime', 'livenet-spotifylive-tunnel-url.txt');

let proses = null;
let sudahNyala = false;
let gagalBeruntun = 0;
const MAKS_GAGAL = 3;

function jadwalUlang() {
    if (gagalBeruntun >= MAKS_GAGAL) {
        console.log('⛔ [SPOTIFYLIVE] tunnel nakaam ' + MAKS_GAGAL + ' baar beruntun — Surrender. Fix karein cloudflared phir restart bot.');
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
        console.log('🔧 [SPOTIFYLIVE] Permission eksekusi cloudflared fixed (chmod +x)');
        return true;
    } catch (e) {
        console.log('⚠️ [SPOTIFYLIVE] cloudflared maujood hai di ' + bin + ' lekin nahi kar sakte dieksekusi (' +
            (e && e.code || 'EACCES') + '). Run karein: chmod +x ' + bin);
        return false;
    }
}

async function jalankanCloudflared() {
    if (proses) return;

    const bin = await cariCloudflared();
    if (!bin) {
        console.log('ℹ️ [SPOTIFYLIVE] cloudflared nahi mila mein Engine ye. Searched mein: ' + tempatDicari() + '.\n' +
            ' Install karein cloudflared mein node ye, ya point lokasinya ke zariye CLOUDFLARED_BIN=/path/ke/cloudflared (environment variable).');
        return;
    }
    if (!pastikanBisaDieksekusi(bin)) return;

    let dapat = false, buf = '';
    const mulai = Date.now();
    try {
        proses = spawn(bin, ['tunnel', '--no-autoupdate', '--url', 'http://localhost:' + relay.PORT]);
    } catch (e) {
        console.log('⚠️ [SPOTIFYLIVE] tunnel nakaam executed:', e && e.message);
        proses = null;
        return;
    }

    proses.on('error', (e) => {
        proses = null;
        console.log('⚠️ [SPOTIFYLIVE] cloudflared nakaam executed: ' + (e && e.code || '') + ' ' + (e && e.message || ''));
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
            console.log('✅ [SPOTIFYLIVE] tunnel on: ' + u);
        }
    };
    proses.stdout.on('data', baca);
    proses.stderr.on('data', baca);

    proses.on('exit', () => {
        proses = null;
        if (dapat) gagalBeruntun = 0;
        else if (Date.now() - mulai < 5000) gagalBeruntun++;
        try { fs.unlinkSync(URL_FILE); } catch (e) { }
        console.log('🔁 [SPOTIFYLIVE] tunnel Dead.');
        jadwalUlang();
    });

    setTimeout(() => {
        if (proses && !dapat) { try { proses.kill(); } catch (e) { } }
    }, 60000);
}

function nyalakan() {
    if (sudahNyala) return;
    sudahNyala = true;
    if (String(process.env.MUSIK_TUNNEL || '').toLowerCase() === 'off') {
        console.log('ℹ️ [SPOTIFYLIVE] MUSIK_TUNNEL=off — tunnel nahi ON kiya gaya se sini');
        return;
    }
    relay.saatSiap((aktif) => {
        if (!aktif) {
            console.log('⚠️ [SPOTIFYLIVE] server Music nahi Road — tunnel dilewati');
            return;
        }
        jalankanCloudflared();
    });
}

function bacaRelayMusik() {
    if (!relay.aktif()) return '';
    try {
        const u = fs.readFileSync(URL_FILE, 'utf8').trim();
        return /^wss?:\/\//.test(u) ? u : '';
    } catch (e) { return ''; }
}

module.exports = { nyalakan, bacaRelayMusik, URL_FILE };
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
    "cards/spotifylive": (module, exports, require) => {
    // ===========================================================================
    // CARD SPOTIFYLIVE — talash karein & play karein gana, plus Room "Dengerin Bareng"
    //
    // Pattern exact meniru buildChessHtml upar: ek WebSocket ke relay-
    // khud (lib/musiklive-relay.js), URL read kiya gaya repeat har Card
    // banaya gaya ke zariye bacaRelayMusik() kyunke Address trycloudflare changed har
    // tunnel restart.
    //
    // Audio aur sampul Nahi sakta hai loaded ke zariye <audio src="https://..."> ya
    // <img src="https://..."> — sandbox Card WA memblokir Request network
    // normal (dekhein note mein scrape/richhtml.js). Makanya server bhej raha
    // audio/sampul sebagai potongan base64 lewat WebSocket jo sama istemal hota hai banayein
    // talash, phir Card ye merakitnya toh Blob URL pehle played - itulah
    // kyun module ye zaroorat hai relay+tunnel khud, nahi hai link Spotify seedha.
    // ===========================================================================

    function escapeHtml(str) {
        return String(str == null ? '' : str)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    function buildMusikLiveHtml(opts = {}) {
        const botName = escapeHtml(opts.botName || 'Bot');
        const playerName = escapeHtml(opts.playerName || 'Aap');

        const relayUrl = String(opts.relayUrl || '').trim();
        const konfig = JSON.stringify({
            url: /^wss?:\/\//.test(relayUrl) ? relayUrl : '',
            nama: opts.playerName || 'Player',
            kode: String(opts.kode || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 4),
            // Key Session 30 minute. Banaya gaya bot ke zariye musiklive-relay.buatKunci(),
            // aur server memutus sambungan waise kuncinya ke zariye Period valid hai.
            kunci: String(opts.kunci || '')
        });

        return `
    <style>
    :root{
      --bg:#121212; --elev:#181818; --elev-2:#232323; --elev-3:#2a2a2a;
      --ink:#ffffff; --ink-soft:#b3b3b3; --muted:#7a7a7a;
      --accent:#1db954; --accent-hi:#1ed760; --line:#2e2e2e;
      --sys:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;
    }
    *{margin:0;padding:0;box-sizing:border-box;-webkit-tap-highlight-color:transparent;}
    html,body{background:transparent;color:var(--ink);font-family:var(--sys);min-height:100vh;overflow-x:hidden;-webkit-font-smoothing:antialiased;}
    .stage{min-height:100vh;display:flex;align-items:flex-start;justify-content:center;padding:14px 10px;}
    
    .app{
      width:100%;max-width:380px;border-radius:16px;overflow:hidden;
      background:linear-gradient(180deg,#3a3a3a 0%,#1f1f1f 26%,var(--bg) 62%);
      box-shadow:0 18px 40px rgba(0,0,0,.55);
      padding:16px 14px 18px;
    }
    
    /* ---------- header ---------- */
    .top{display:flex;align-items:center;gap:10px;margin-bottom:16px;}
    .top__meta{min-width:0;flex:1;}
    .top__sub{font-size:11px;color:var(--ink-soft);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;margin-top:5px;}
    .top__badge{font-size:9.5px;font-weight:700;letter-spacing:.1em;text-transform:uppercase;color:var(--accent);border:1px solid rgba(29,185,84,.4);border-radius:20px;padding:4px 9px;flex:none;}
 
 /* Logo Spotify - SVG jo digambar khud ki taraf se CSS Time Card opened.
 Bedanya ke sath Source aslinya: wahan animasinya repeating lagatar,
 mein Card chat wo mengganggu aur banayein HP working lagatar. Toh executed
 BOHOT ke sath "forwards" taake stop mein Shape jadinya. */
 .brand{display:block;height:26px;width:auto;overflow:visible;}
    .brand #logo--circle{fill:var(--accent-hi);stroke:var(--accent-hi);stroke-dasharray:90;stroke-dashoffset:90;transform-origin:84px 50%;
 animation:sl-Image 2.2s ease forwards, sl-bada 2.2s ease forwards;}
 .brand .logo--circle--bar{fill:#04140b;opacity:0;transform:scaleY(.78);animation:sl-batang 2.2s ease forwards;}
    .brand #logo--circle--bar-1{animation-delay:.18s;}
    .brand #logo--circle--bar-2{animation-delay:.42s;}
    .brand #logo--circle--bar-3{animation-delay:.62s;}
    .brand #logo--name path{fill:var(--ink);stroke:var(--ink);stroke-dasharray:600;stroke-dashoffset:600;animation:sl-Image 2.2s ease forwards;}
 @keyframes sl-Image{0%{fill-opacity:0;stroke-width:1px;}37%{fill-opacity:0;}50%{stroke-width:1px;}100%{fill-opacity:1;stroke-dashoffset:0;stroke-width:0;}}
 @keyframes sl-bada{0%,1%{transform:scale(0);}70%,100%{transform:scale(1);}}
 @keyframes sl-batang{0%,30%{opacity:0;transform:scaleY(.78);}70%,100%{opacity:1;transform:scaleY(1);}}
 
 /* ---------- tab ---------- */
 .tabs{display:flex;gap:8px;margin-bottom:14px;}
    .tabs button{
      flex:1;background:var(--elev-2);border:none;border-radius:999px;padding:9px 0;
      font-size:12px;font-weight:600;color:var(--ink-soft);cursor:pointer;font-family:inherit;
      transition:background .15s,color .15s;
    }
    .tabs button.is-on{background:var(--accent);color:#000;}
    .pane{display:none;}
    .pane.is-on{display:block;}
    
    /* ---------- status ---------- */
    .status{display:flex;align-items:center;gap:8px;margin-bottom:12px;font-size:11.5px;color:var(--ink-soft);}
    .status__dot{width:7px;height:7px;border-radius:50%;background:var(--accent);flex:none;box-shadow:0 0 0 3px rgba(29,185,84,.16);}
    .status__dot.is-wait{background:var(--muted);box-shadow:0 0 0 3px rgba(122,122,122,.14);}
    .status__dot.is-bad{background:#e2514a;box-shadow:0 0 0 3px rgba(226,81,74,.16);}
    
    .mati{font-size:12px;color:var(--ink-soft);line-height:1.6;padding:12px 2px;}
    
    /* ---------- pencarian ---------- */
    .searchbar{display:flex;align-items:center;gap:8px;margin-bottom:12px;}
    .searchbar__box{
      flex:1;display:flex;align-items:center;gap:8px;background:var(--elev-2);
      border-radius:999px;padding:0 14px;height:40px;
    }
    .searchbar__box svg{width:16px;height:16px;color:var(--ink-soft);flex:none;}
    .searchbar input{flex:1;min-width:0;background:none;border:none;outline:none;font-size:13px;color:var(--ink);font-family:inherit;height:100%;}
    .searchbar input::placeholder{color:var(--muted);}
    .searchbar button{
      background:var(--accent);border:none;border-radius:999px;height:40px;padding:0 18px;
      font-size:12.5px;font-weight:700;color:#000;cursor:pointer;font-family:inherit;flex:none;
    }
    .searchbar button:active{background:var(--accent-hi);}
 
 /* ---------- list Song ---------- */
 /* Gulir ke sath RADIUS nahi kar sakte diandalkan andar Card - gerakannya hamesha
 direbut list Message WhatsApp (ho chuka tried ke zariye CSS ya penanganan
 sentuh khud, dua-duanya Lose). Is liye kotaknya digulir ke zariye BUTTON
 up/down chota is ke neeche: bohot pencet swipe karein ek Screen list. */
 .hasil{display:flex;flex-direction:column;max-height:216px;overflow:hidden;margin:0 -6px 8px;padding:0 2px;scroll-behavior:smooth;}
    .hasil.is-gulir{overflow-y:auto;}
    .hasil::-webkit-scrollbar{width:3px;}
    .hasil::-webkit-scrollbar-thumb{background:#4d4d4d;border-radius:3px;}
    
    .gulir{display:none;align-items:center;justify-content:center;gap:8px;margin:0 0 12px;}
    .gulir.is-on{display:flex;}
    .gulir button{width:26px;height:22px;border:none;border-radius:7px;background:var(--elev-2);color:var(--ink-soft);cursor:pointer;line-height:0;padding:0;}
    .gulir button:disabled{opacity:.3;}
    .gulir button svg{width:12px;height:12px;display:block;margin:0 auto;}
    .gulir__info{font-size:10px;color:var(--muted);}
    
    .chat__log{max-height:120px;}
    .chat__mahkota{flex:none;width:12px;height:12px;color:#f0c419;margin-top:1px;}
    #daftar-ruang{max-height:210px;overflow:hidden;scroll-behavior:smooth;}
    #daftar-ruang.is-gulir{overflow-y:auto;}
 /* Row Remaining jatah download karein Song. Sama jaise Card Ytlive: akela Row
 chota upar list - maujood nahi hai dobara calculate karein mundur Session jo pehle use karta hai
 elemen ye, toh namanya back Uniform (#jatah) ke sath Card Ytlive. */
 .jatah{font-size:10.5px;color:var(--muted);margin:-2px 0 8px;}
    .jatah b{color:var(--ink);font-weight:800;}
    .jatah.is-habis{color:#e2514a;}
    .jatah:empty{display:none;margin:0;}
    
    .limit{
      margin:-2px 0 10px;padding:12px 14px;border-radius:12px;
      background:rgba(226,81,74,.09);border:1px solid rgba(226,81,74,.32);
    }
    .limit__judul{font-size:12px;font-weight:800;color:#e2514a;margin-bottom:6px;}
    .limit__isi{font-size:10.5px;color:var(--muted);line-height:1.65;}
    .limit__isi b{color:var(--ink);}
 
 /* Not Music Reserve Time sampul Song maujood nahi hai. MANDATORY berupa SVG, nahi Letter
 "♪": Character wo dianggap emoji ki taraf se perender Card WhatsApp phir exchanged
 ke sath Image emoji jo NAHI KAR SAKTE downloaded se mein sandbox, aur sisanya
 show ke taur par bulatan Red jawan polos upar sampul. */
 .art__nada{width:45%;height:45%;display:block;opacity:.5;}
    .trk{display:flex;align-items:center;gap:11px;border-radius:8px;padding:7px 6px;cursor:pointer;}
    .trk:active{background:var(--elev-2);}
    .trk.is-main{background:rgba(29,185,84,.12);}
    .trk.is-main .trk__title{color:var(--accent);}
    .trk__eq{display:none;width:14px;height:14px;flex:none;align-items:flex-end;gap:2px;}
    .trk.is-main .trk__eq{display:flex;}
    .trk__eq i{display:block;width:3px;background:var(--accent);border-radius:1px;animation:eq .9s ease-in-out infinite;}
    .trk__eq i:nth-child(1){height:6px;animation-delay:-.2s;}
    .trk__eq i:nth-child(2){height:12px;animation-delay:-.5s;}
    .trk__eq i:nth-child(3){height:8px;}
    @keyframes eq{0%,100%{transform:scaleY(.4);}50%{transform:scaleY(1);}}
    .trk__art{
      width:44px;height:44px;border-radius:4px;flex:none;
      background:var(--elev-3) center/cover no-repeat;
      display:flex;align-items:center;justify-content:center;font-size:17px;color:var(--muted);
      box-shadow:0 4px 10px rgba(0,0,0,.4);
    }
    .trk__meta{min-width:0;flex:1;}
    .trk__title{font-size:13px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}
    .trk__artist{font-size:11px;color:var(--ink-soft);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;margin-top:2px;}
    
    /* ---------- pemutar ---------- */
    .player{display:none;background:var(--elev);border-radius:14px;padding:16px 14px 14px;margin-bottom:6px;box-shadow:0 8px 22px rgba(0,0,0,.4);}
    .player.is-on{display:block;}
    .player__top{display:flex;gap:12px;align-items:center;margin-bottom:14px;}
    .player__art{
      width:60px;height:60px;border-radius:6px;flex:none;
      background:var(--elev-3) center/cover no-repeat;
      display:flex;align-items:center;justify-content:center;font-size:22px;color:var(--muted);
      box-shadow:0 8px 18px rgba(0,0,0,.5);
    }
    .player__meta{min-width:0;flex:1;}
    .player__title{font-size:15px;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}
    .player__artist{font-size:12px;color:var(--ink-soft);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;margin-top:3px;}
    .player__bar{-webkit-appearance:none;appearance:none;width:100%;height:4px;border-radius:4px;background:#4d4d4d;accent-color:var(--accent);cursor:pointer;display:block;}
    .player__bar::-webkit-slider-thumb{-webkit-appearance:none;width:12px;height:12px;border-radius:50%;background:#fff;border:none;margin-top:-4px;}
    .player__prog{font-size:10.5px;color:var(--ink-soft);display:flex;justify-content:space-between;margin-top:7px;}
    .player__ctl{display:flex;align-items:center;justify-content:center;gap:24px;margin-top:12px;}
    .player__ctl button{background:none;border:none;color:var(--ink-soft);cursor:pointer;line-height:0;padding:4px;}
    .player__ctl button svg{width:22px;height:22px;display:block;}
    .player__ctl .is-main{
      width:50px;height:50px;border-radius:50%;background:var(--ink);color:#000;
      display:flex;align-items:center;justify-content:center;padding:0;
    }
    .player__ctl .is-main svg{width:24px;height:24px;}
    .player__ctl .is-main:active{transform:scale(.95);}
    .player__load{font-size:11px;color:var(--ink-soft);text-align:center;margin-top:10px;min-height:14px;}
 
 /* ---------- lobby / Room ---------- */
 .field{margin-bottom:12px;}
    .field__label{display:block;font-size:11px;font-weight:600;color:var(--ink-soft);margin-bottom:6px;}
    .field input{width:100%;background:var(--elev-2);border:1px solid transparent;border-radius:6px;padding:11px 12px;font-size:13px;color:var(--ink);font-family:inherit;outline:none;}
    .field input:focus{border-color:var(--ink-soft);}
    .field input::placeholder{color:var(--muted);}
    
    .btn{width:100%;background:var(--accent);border:none;border-radius:999px;padding:12px;font-size:13px;font-weight:700;letter-spacing:.02em;color:#000;cursor:pointer;font-family:inherit;margin-bottom:8px;}
    .btn:active{background:var(--accent-hi);}
    .btn--ghost{background:transparent;border:1px solid #6a6a6a;color:var(--ink);}
    .btn--ghost:active{background:rgba(255,255,255,.06);}
    .sep{text-align:center;font-size:10.5px;font-weight:600;letter-spacing:.08em;text-transform:uppercase;color:var(--muted);margin:10px 0;}
    
    .kode{background:var(--elev);border:1px solid var(--line);border-radius:12px;padding:18px 14px;text-align:center;margin-bottom:12px;}
    .kode__label{font-size:9.5px;letter-spacing:.14em;text-transform:uppercase;color:var(--muted);margin-bottom:8px;}
    .kode__nilai{font-size:30px;font-weight:800;letter-spacing:.2em;color:var(--accent);text-indent:.2em;}
    .kode__catatan{font-size:11px;color:var(--ink-soft);margin-top:10px;line-height:1.55;}
    
    .anggota{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:12px;}
    .anggota__chip{display:inline-flex;align-items:center;gap:6px;background:var(--elev-2);border-radius:999px;padding:5px 11px;font-size:11px;color:var(--ink-soft);}
    .anggota__buang{background:none;border:none;color:inherit;font:inherit;line-height:1;padding:0 0 0 1px;cursor:pointer;opacity:.65;}
 
 /* ---------- list Space global ---------- */
 .ruang{display:flex;align-items:center;gap:10px;background:var(--elev);border:1px solid var(--line);border-radius:12px;padding:10px 12px;margin-bottom:8px;}
    .ruang__meta{min-width:0;flex:1;}
    .ruang__judul{font-size:12.5px;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}
    .ruang__sub{font-size:10.5px;color:var(--ink-soft);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;margin-top:2px;}
    .ruang__masuk{flex:none;background:var(--accent);border:none;border-radius:999px;padding:7px 14px;font-size:11.5px;font-weight:700;color:#04140b;cursor:pointer;font-family:inherit;}
    .ruang__masuk:disabled{background:var(--elev-2);color:var(--muted);cursor:default;}
    .pilihan{display:flex;align-items:center;gap:8px;background:var(--elev-2);border-radius:10px;padding:10px 12px;margin-bottom:12px;cursor:pointer;}
    .pilihan input{width:16px;height:16px;flex:none;accent-color:var(--accent);}
    .pilihan span{font-size:11.5px;color:var(--ink-soft);line-height:1.45;}
    .anggota__buang:active{opacity:1;}
    .anggota__chip.is-host{background:var(--accent);color:#04140b;font-weight:700;}
    
    .ikut{display:flex;align-items:center;gap:8px;flex-wrap:wrap;background:rgba(29,185,84,.1);border:1px solid rgba(29,185,84,.32);border-radius:999px;padding:7px 12px;margin-bottom:10px;}
    .ikut__judul{font-size:9.5px;font-weight:700;letter-spacing:.1em;text-transform:uppercase;color:var(--accent);}
    .ikut__teks{font-size:11.5px;color:var(--ink-soft);}
    .ikut__teks{margin-left:auto;}
    
    .chat{margin-top:14px;}
    .chat__log{max-height:110px;overflow-y:auto;font-size:11.5px;color:var(--ink-soft);margin-bottom:8px;padding:10px;background:var(--elev);border-radius:10px;line-height:1.55;
      -webkit-overflow-scrolling:touch;overscroll-behavior:contain;touch-action:pan-y;}
    .chat__log::-webkit-scrollbar{width:4px;}
    .chat__log::-webkit-scrollbar-thumb{background:#4d4d4d;border-radius:4px;}
    .chat__empty{color:var(--muted);font-style:italic;}
    .chat__row{display:flex;align-items:flex-start;gap:6px;margin-bottom:4px;}
    .chat__row.is-me{color:var(--accent);}
    .chat__isi{min-width:0;flex:1;word-break:break-word;}
    .chat__hapus{flex:none;background:none;border:none;color:var(--muted);font-size:13px;line-height:1;padding:0 2px;cursor:pointer;}
    .chat__hapus:active{color:#e2514a;}
    .chat__row.is-delete karein .chat__isi{color:var(--muted);font-style:italic;}
    .chat__bar{display:flex;gap:6px;}
    .chat__bar input{flex:1;min-width:0;background:var(--elev-2);border:none;border-radius:999px;padding:9px 14px;font-size:12px;color:var(--ink);font-family:inherit;outline:none;}
    .chat__bar input::placeholder{color:var(--muted);}
    .chat__bar button{background:var(--accent);border:none;border-radius:999px;padding:0 16px;font-size:11.5px;font-weight:700;color:#000;cursor:pointer;font-family:inherit;}
    </style>
    
    <div class="stage">
      <div class="app">
        <div class="top">
          <div class="top__meta">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 559 168" class="brand"> <g id="logo--circle"> <path id="logo--circle_1_" d="M84,0.3L84,0.3C37.7,0.3,0.3,37.8,0.3,84c0,46.3,37.5,83.7,83.7,83.7 c46.3,0,83.7-37.5,83.7-83.7C167.7,37.8,130.2,0.3,84,0.3z"/> <path class="logo--circle--bar" id="logo--circle--bar-1" d="M41.7,114.7c29.2-6.7,53.9-3.9,73.6,8.1c2.5,1.5,5.7,0.7,7.2-1.7 c1.5-2.5,0.7-5.7-1.7-7.2c-22.1-13.5-49.4-16.6-81.3-9.3c-2.8,0.6-4.6,3.4-3.9,6.2C36,113.6,38.8,115.4,41.7,114.7z"/> <path class="logo--circle--bar" id="logo--circle--bar-2" d="M130.5,89.3c-25.8-15.9-63.7-20.4-94.1-11.1c-3.4,1-5.4,4.7-4.4,8.1 c1,3.4,4.7,5.4,8.1,4.3c26.6-8.1,60.9-4.1,83.4,9.8c3.1,1.9,7.1,0.9,9-2.2v0C134.5,95.2,133.6,91.2,130.5,89.3z"/> <path class="logo--circle--bar" id="logo--circle--bar-3" d="M144.3,71.8c2.2-3.7,1-8.5-2.7-10.7C110.5,42.6,61.3,40.9,31.7,49.8 c-4.1,1.3-6.5,5.6-5.2,9.8c1.3,4.1,5.6,6.5,9.8,5.2c25.8-7.8,70.3-6.3,97.3,9.7h0C137.2,76.7,142.1,75.5,144.3,71.8z"/> </g> <g id="logo--name"> <path id="logo--name--s" d="M228.1,77.6L228.1,77.6c-14.5-3.5-17.1-5.9-17.1-11c0-4.8,4.5-8,11.2-8 c6.5,0,13,2.5,19.8,7.5c0.2,0.2,0.5,0.2,0.7,0.2c0.3,0,0.5-0.2,0.6-0.4l7.1-10c0.3-0.4,0.2-1-0.2-1.3c-8.1-6.5-17.2-9.6-27.8-9.6 c-15.6,0-26.5,9.4-26.5,22.8c0,14.4,9.4,19.5,25.7,23.4c13.8,3.2,16.2,5.9,16.2,10.6c0,5.3-4.7,8.6-12.3,8.6 c-8.4,0-15.3-2.8-23-9.5c-0.2-0.2-0.5-0.2-0.7-0.2c-0.3,0-0.5,0.1-0.6,0.3l-7.9,9.4c-0.3,0.4-0.3,1,0.1,1.3c9,8,20,12.2,31.9,12.2 c16.8,0,27.7-9.2,27.7-23.4C252.9,88.5,245.7,81.9,228.1,77.6z"/> <path id="logo--name--p" d="M291,63.3L291,63.3c-7.3,0-13.3,2.9-18.2,8.8v-6.6c0-0.5-0.4-0.9-0.9-0.9h-13 c-0.5,0-0.9,0.4-0.9,0.9v73.6c0,0.5,0.4,1,0.9,1h13c0.5,0,0.9-0.4,0.9-1v-23.2c4.9,5.5,10.9,8.2,18.2,8.2 c13.5,0,27.3-10.4,27.3-30.4C318.2,73.8,304.5,63.3,291,63.3z M303.2,93.7c0,10.1-6.2,17.2-15.2,17.2c-8.8,0-15.5-7.4-15.5-17.2 c0-9.8,6.7-17.2,15.5-17.2C296.8,76.5,303.2,83.7,303.2,93.7L303.2,93.7z"/> <path id="logo--name--o" d="M353.4,63.3L353.4,63.3c-17.5,0-31.1,13.4-31.1,30.6c0,17,13.6,30.3,30.9,30.3 c17.5,0,31.2-13.4,31.2-30.5C384.4,76.7,370.8,63.3,353.4,63.3z M353.4,111c-9.3,0-16.3-7.5-16.3-17.3c0-9.9,6.8-17.1,16.1-17.1 c9.3,0,16.4,7.5,16.4,17.4C369.5,103.8,362.7,111,353.4,111z"/> <path id="logo--name--t" d="M421.6,64.5L421.6,64.5l-14.3,0V49.9c0-0.5-0.4-0.9-0.9-0.9h-13c-0.5,0-1,0.4-1,0.9v14.6 h-6.2c-0.5,0-0.9,0.4-0.9,0.9v11.1c0,0.5,0.4,0.9,0.9,0.9h6.2v28.8c0,11.6,5.8,17.5,17.2,17.5c4.6,0,8.5-1,12.1-3 c0.3-0.2,0.5-0.5,0.5-0.8v-10.6c0-0.3-0.2-0.6-0.5-0.8c-0.3-0.2-0.6-0.2-0.9,0c-2.5,1.2-4.9,1.8-7.6,1.8c-4.2,0-6-1.9-6-6.1V77.5 h14.2c0.5,0,0.9-0.4,0.9-0.9V65.5C422.6,64.9,422.2,64.5,421.6,64.5z"/> <g id="logo--name--i"> <path id="logo--name--i-stem" d="M442.5,64.5L442.5,64.5l-13,0c-0.5,0-1,0.4-1,0.9v56.5c0,0.5,0.4,0.9,1,0.9h13 c0.5,0,1-0.4,1-0.9V65.5C443.5,64.9,443,64.5,442.5,64.5z"/> <path id="logo--name--i-dot" d="M436.1,38.8c-5.1,0-9.3,4.2-9.3,9.3c0,5.1,4.2,9.3,9.3,9.3s9.3-4.2,9.3-9.3 C445.4,42.9,441.2,38.8,436.1,38.8z"/> </g> <path id="logo--name--fy" d="M537.6,64.6h-13.5c-0.4,0-0.8,0.3-0.9,0.6l-13.8,39.4l-15.1-39.5 c-0.1-0.4-0.5-0.6-0.9-0.6h-22.1v0l0,0v-1.8c0-5.3,2-7.6,6.5-7.6c2.7,0,4.9,0.5,7.3,1.3c0.3,0.1,0.6,0,0.8-0.1 c0.2-0.2,0.4-0.5,0.4-0.8V44.7c0-0.4-0.3-0.8-0.7-0.9c-2.6-0.8-5.8-1.5-10.8-1.5c-12,0-18.3,6.7-18.3,19.5v2.7h-6.2 c-0.5,0-1,0.4-1,0.9v11.2c0,0.5,0.4,0.9,1,0.9h6.2v44.4c0,0.5,0.4,0.9,1,0.9h12.9c0.5,0,1-0.4,1-0.9V77.5h12.1l18.5,44.4 c-2.1,4.7-4.2,5.6-7,5.6c-2.3,0-4.7-0.7-7.1-2c-0.2-0.1-0.5-0.1-0.8-0.1c-0.2,0.1-0.5,0.3-0.6,0.5l-4.4,9.6c-0.2,0.5,0,1,0.4,1.2 c4.6,2.5,8.7,3.5,13.8,3.5c9.6,0,14.8-4.5,19.5-16.4l22.5-58c0.1-0.3,0.1-0.6-0.1-0.9C538.2,64.7,537.9,64.6,537.6,64.6z"/> <g id="logo--name--registered"> <path id="logo--name--registered-r_1_" d="M551.6,74.4c1.3-0.4,2.2-1.3,2.2-2.9c0-1.9-1.5-3.1-3.7-3.1h-4.3V78h1.8 v-3.3h2L552,78h2.2L551.6,74.4L551.6,74.4z M550,73.2h-2.4v-3h2.4c1.2,0,1.9,0.5,1.9,1.5C551.9,72.6,551.2,73.2,550,73.2z"/> <path id="logo--name--registered-r-circle" d="M549.6,64.4c-5.1,0-9.2,4.2-9.2,9.2c0,5,4,9.1,9.1,9.1 c5.1,0,9.2-4.2,9.2-9.2C558.7,68.5,554.7,64.4,549.6,64.4z M549.5,81.8c-4.6,0-8.2-3.7-8.2-8.2c0-4.5,3.5-8.3,8.2-8.3 c4.6,0,8.2,3.7,8.2,8.2C557.7,78,554.2,81.8,549.5,81.8z"/> </g> </g> </svg>
            <div class="top__sub">${botName}</div>
          </div>
          <span class="top__badge">Live</span>
        </div>
    
        <div class="tabs">
          <button id="tab-cari" class="is-on">Search karein</button>
          <button id="tab-ruang">Bareng</button>
          <button id="tab-global">Space Global</button>
        </div>
    
        <!-- ================= TAB CARI & PUTAR ================= -->
        <div class="pane is-on" id="pane-cari">
          <div class="status"><span class="status__dot is-wait" id="dot"></span><span id="status">Menyambung server par...</span></div>
          <div id="mati" style="display:none"><div class="mati">Server Music live dobara nahi kar sakte used (relay/tunnel Dead). Thori der baad dobara try karein.</div></div>
    
          <div class="ikut" id="ikut" style="display:none">
            <span class="ikut__judul">Listener</span>
            <span class="ikut__teks" id="ikut-teks">Ngikutin host</span>
          </div>
    
          <div class="searchbar">
            <div class="searchbar__box">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>
              <input id="in-cari" maxlength="60" autocomplete="off" spellcheck="false" placeholder="Lagu atau artis">
            </div>
            <button id="btn-cari">Search karein</button>
          </div>
    
          <div class="jatah" id="jatah"></div>
          <div class="limit" id="limit" style="display:none">
            <div class="limit__judul">⚠️ Limit bot habis</div>
            <div class="limit__isi" id="limit-isi"></div>
          </div>
          <div class="hasil" id="hasil"></div>
          <div class="gulir" id="gulir">
            <button id="gulir-atas" title="Ke atas"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M6 15l6-6 6 6"/></svg></button>
            <span class="gulir__info" id="gulir-info"></span>
            <button id="gulir-bawah" title="Ke bawah"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg></button>
          </div>
    
          <div class="player" id="player">
            <div class="player__top">
              <div class="player__art" id="p-art"><svg class="art__nada" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 3v10.55c-.59-.34-1.27-.55-2-.55-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4V7h4V3h-6z"/></svg></div>
              <div class="player__meta">
                <div class="player__title" id="p-title">-</div>
                <div class="player__artist" id="p-artist">-</div>
              </div>
            </div>
            <audio id="audio" style="display:none"></audio>
            <input type="range" class="player__bar" id="p-bar" min="0" max="100" value="0">
            <div class="player__prog"><span id="p-now">0:00</span><span id="p-total">0:00</span></div>
            <div class="player__ctl" id="p-ctl">
              <button id="p-mundur" aria-label="Mundur 10 detik"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M12.5 5V2.5L8 6l4.5 3.5V7A5.5 5.5 0 116.9 13.4a1 1 0 10-1.97.33A7.5 7.5 0 1012.5 5z"/></svg></button>
              <button id="p-play" class="is-main" aria-label="Putar"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.5v13a.75.75 0 001.14.64l10.5-6.5a.75.75 0 000-1.28L9.14 4.86A.75.75 0 008 5.5z"/></svg></button>
              <button id="p-maju" aria-label="Maju 10 detik"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M11.5 5V2.5L16 6l-4.5 3.5V7a5.5 5.5 0 105.6 6.4 1 1 0 011.97.33A7.5 7.5 0 1111.5 5z"/></svg></button>
            </div>
            <div class="player__load" id="p-load"></div>
          </div>
        </div>
    
        <!-- ================= TAB RUANG GLOBAL =================
             Daftar ruangan yang dibuka untuk umum. Tidak perlu kode: tinggal
             pencet Masuk. Ruangan berkode sengaja TIDAK muncul di sini. -->
        <div class="pane" id="pane-global">
          <div class="status"><span class="status__dot is-wait" id="dot2"></span><span id="status2">Loading list Room...</span></div>
          <div class="searchbar" style="margin-bottom:10px">
            <div class="searchbar__box">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>
              <input id="cari-ruang" maxlength="30" autocomplete="off" spellcheck="false" placeholder="Cari nama ruangan atau host">
            </div>
          </div>
    
          <div id="daftar-ruang"></div>
          <div class="gulir" id="gulir-ruang">
            <button id="ruang-atas" title="Ke atas"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M6 15l6-6 6 6"/></svg></button>
            <span class="gulir__info" id="ruang-info"></span>
            <button id="ruang-bawah" title="Ke bawah"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg></button>
          </div>
          <button class="btn btn--ghost" id="btn-segarkan">Load karein repeat list</button>
        </div>
    
        <!-- ================= TAB DENGERIN BARENG ================= -->
        <div class="pane" id="pane-ruang">
          <div class="lobby" id="lobby">
            <div class="mati" style="padding-top:0">Jo create kar raha hai Room toh <b>host</b> - sirf wo jo select kar raha hai Song, playing, aur menjeda. Jo join karein use karein code rehta hai dengerin: lagunya shamil hon Road khud, following host.</div>
    
            <div class="field">
              <label class="field__label" for="in-nama">Name aap</label>
 <input id="in-Name" maxlength="14" autocomplete="off" spellcheck="false" placeholder="${playerName}">
            </div>
    
            <label class="pilihan">
              <input type="checkbox" id="in-publik">
              <span>Open karein ke liye General &mdash; ruanganmu appeared mein Space Global, log doosra sakta enter karein seedha baghair code.</span>
            </label>
    
            <div class="field">
              <label class="field__label" for="in-maks">Max log mein Room (2-10)</label>
              <input id="in-maks" type="number" min="2" max="10" value="10" inputmode="numeric">
            </div>
    
            <div class="field" id="field-judul" style="display:none">
              <label class="field__label" for="in-judul">Name Room (ijazat empty)</label>
              <input id="in-judul" maxlength="30" autocomplete="off" spellcheck="false" placeholder="Santuy sore">
            </div>
    
            <button class="btn" id="btn-buat">Ke liye Room</button>
            <div class="sep">ya</div>
    
            <div class="field">
              <label class="field__label" for="in-kode">Code Room</label>
              <input id="in-kode" maxlength="4" autocomplete="off" spellcheck="false" placeholder="ABCD">
            </div>
            <button class="btn btn--ghost" id="btn-gabung">Join karein Room</button>
          </div>
    
          <div id="arena" style="display:none">
            <div class="kode">
              <div class="kode__label">Code Room</div>
              <div class="kode__nilai" id="kode-besar">----</div>
              <div class="kode__catatan" id="kode-catatan">Share karein code ye.</div>
            </div>
            <div class="anggota" id="anggota"></div>
            <button class="btn btn--ghost" id="btn-keluar-ruang">Exit Room</button>
    
            <div class="chat">
              <div class="chat__log" id="chat-log"><div class="chat__empty">Abhi maujood nahi hai Message. Sapa Dost dengerinmu!</div></div>
              <div class="gulir" id="gulir-chat">
                <button id="chat-atas" title="Ke atas"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M6 15l6-6 6 6"/></svg></button>
                <span class="gulir__info" id="chat-info"></span>
                <button id="chat-bawah" title="Ke bawah"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg></button>
              </div>
              <div class="chat__bar">
                <input id="chat-in" maxlength="120" autocomplete="off" spellcheck="false" placeholder="Ketik pesan...">
                <button id="chat-send">Send karein</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
    <script>
    (function(){
      var CFG = ${konfig};
 var $ = function(id){ return document.getElementById(id); };
 // Ikon pemutar - istemal karein SVG (nahi hai emoji) taake bentuknya sama mein sab HP.
 var IKON_PUTAR = '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.5v13a.75.75 0 001.14.64l10.5-6.5a.75.75 0 000-1.28L9.14 4.86A.75.75 0 008 5.5z"/></svg>';
      var IKON_JEDA  = '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 4.5h3v15H8zM13 4.5h3v15h-3z"/></svg>';
      // Sengaja SVG, nahi hai '\u266A'. Perender Card WhatsApp exchanging Character wo
 // ke sath tasveer emoji, aur gambarnya nahi sakta hai downloaded se mein sandbox -
 // jo Remaining sirf bulatan Red jawan polos menutupi sampul gana.
 var IKON_NOT = '<svg class="art__nada" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 3v10.55c-.59-.34-1.27-.55-2-.55-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4V7h4V3h-6z"/></svg>';
 
 function pilihTab(mode){
 $('tab-search karein').className = mode === 'search karein' ? 'is-on' : '';
 $('tab-Space').className = mode === 'Space' ? 'is-on' : '';
 $('tab-global').className = mode === 'global' ? 'is-on' : '';
 $('pane-search karein').className = 'pane' + (mode === 'search karein' ? ' is-on' : '');
 $('pane-Space').className = 'pane' + (mode === 'Space' ? ' is-on' : '');
 $('pane-global').className = 'pane' + (mode === 'global' ? ' is-on' : '');
 aturSegarDaftar(mode === 'global');
 }
 $('tab-search karein').addEventListener('click', function(){ bukaAudio(); pilihTab('search karein'); });
 $('tab-Space').addEventListener('click', function(){ bukaAudio(); pilihTab('Space'); });
 $('tab-global').addEventListener('click', function(){ bukaAudio(); pilihTab('global'); mintaDaftar(); });
    
      var cid;
      try { cid = localStorage.getItem('musik_cid'); if (!cid){ cid = Math.random().toString(36).slice(2,14); localStorage.setItem('musik_cid', cid); } }
      catch(e){ cid = Math.random().toString(36).slice(2,14); }
 
 var ws = null, nyambung = false, ulangSambung = 0, timerSambung = null;
 var code = CFG.code || '';
 var bongkahMasuk = [], totalBongkahDiharap = 0, metaSaatIni = null;
 var audioUrlLama = null;
 var sedangPutarDariJauh = false; // true agar state aaya se m_kontrol (mat disiarkan back)
 var sayaHost = false; // true sirf banayein Creator Room
 var sayaId = ''; // Sign pengenal hum mein mein Room
 var daftarAnggota = [], namaHost = null, idHost = null;
 var barisChatTerakhir = null; // paigham hum jo abhi bhi waiting nomornya
 var urlLaguSekarang = ''; // gana jo ho raha held Card ye
 var timerDenyut = null; // host mengabarkan posisinya berkala
 var timerPing = null;
 var latensi = 0; // perkiraan waqt tempuh bohot Road (ms)
 
 // Remaining jatah download karein gana din ye, dikabari server ke zariye 'm_jatah'. Save hota hai mein
 // Card taake penolakan pas jatah khatam appeared SEKETIKA, baghair zaroorat hai bolak
 // back server par pehle banayein sun raha hai jawab jo ho chuka sakta hai guessed. Ye
 // murni Display - server Fixed jo memutuskan, toh mengutak-atik score mein
 // sini ke zariye devtools nahi menembus batasnya.
 var jatahBebas = true, jatahSisa = -1, jatahBatas = 0, jatahNama = 'Free';
 
 // Seberapa aksar & seberapa ketat penyelarasan. Angkanya selected taake
 // selisih member ke host average neeche 1 second: kabar har 700ms
 // berarti telat Worst ~0,7 second, added waqt tempuh network jo
 // ho chuka dikompensasi khud ke zariye pengukuran ping.
 var DENYUT_MS = 700;
 var TOLERANSI = 0.45; // second; neeche ye nahi dilompati
 var posisiMenyusul = 0; // second start banayein member jo telat join karein
 var lanjutSetelahRakit = true; // kya gana seedha Road baad dirakit
 
 if (CFG.code) { $('in-code').value = CFG.code; }
 
 if (!CFG.url){
 $('Dead').style.display = '';
        $('dot').className = 'status__dot is-bad';
        $('status').textContent = 'Server Music live Dead.';
 }
 
 function setStatus(Text, Type){
 $('status').textContent = Text;
 $('dot').className = 'status__dot' + (Type === 'wait' ? ' is-wait' : Type === 'bad' ? ' is-bad' : '');
 }
 
 // ================= Role host vs Listener =================
 // Mein mein Room sirf HOST jo setting gana. Banayein member, sab Tool
 // kendali turned OFF yahan (server bhi menolaknya) taake nahi maujood hai dua
 // shakhs jo aapas mein rebut playing/menjeda.
 function pendengarSaja(){ return !!kode && !sayaHost; }
    
      // ================= jatah download karein gana =================
      function tampilJatah(d){
        jatahBebas = !!d.freely;
 jatahBatas = Number(d.Limit) || 0;
 jatahSisa = Number(d.Remaining);
 if (d.Name) jatahNama = d.Name;
 
 var el = $('jatah');
 if (!el) return;
 // Package baghair limit: barisnya dikosongkan (.jatah:khali menyembunyikannya),
 // nahi hai filled "baghair limit" jo sirf eating ooncha Card.
 if (jatahBebas){ el.textContent = ''; el.className = 'jatah'; return; }
 
 el.className = 'jatah' + (jatahSisa <= 0 ? ' is-habis' : '');
        el.innerHTML = 'Jatah unduh lagu hari ini: <b>' + jatahSisa + '/' + jatahBatas + '</b> — reset automatic jam 00:00';
 if (jatahSisa > 0) $('limit').style.display = 'none';
 }
 
 function tampilLimitHabis(d){
 if (d && typeof d.Limit === 'number' && d.Limit) jatahBatas = d.Limit;
 if (d && d.Name) jatahNama = d.Name;
 tampilJatah({ freely:false, Remaining:0, Limit:jatahBatas, Name:jatahNama });
 
 $('limit-fill karein').innerHTML =
 'Ye Bot Package <b>' + escapeHtml(jatahNama) + '</b>, toh sirf sakta downloading ' +
 '<b>' + jatahBatas + ' Song sehari</b> aur ho chuka used tamam.<br><br>' +
 'Jatahnya back khud jam <b>00:00</b> aur <b>nahi kar sakte added ke zariye .claim</b>. ' +
 'Search karein-search karein Song Fixed sakta, sirf pemutarannya jo ditahan. Shamil hon Room log doosra ' +
 'bhi Fixed sakta — jo cut sirf jatah log jo select kar raha hai lagunya.';
 $('limit').style.display = '';
        $('p-load').textContent = 'Limit bot habis.';
 setStatus('Jatah download karein Song ye Bot khatam ho chuka hai.', 'bad');
 }
 
 function terapkanPeran(){
 var sunein = pendengarSaja();
 // Role changed (mis. toh host kyunke host purana bahir niklein) - list member
 // digambar repeat taake Button remove karein shamil hon appeared/missing.
 if (daftarAnggota.length) tampilAnggota(daftarAnggota, namaHost, idHost);
 if (code) mulaiPing();
 if (sayaHost && code) mulaiDenyut();
 $('shamil hon').style.display = sunein ? '' : 'none';
 // Column talash karein banaya gaya sirf-read karein, Nahi hai disembunyikan: isinya following ketikan
 // host, toh member dekhein kya jo ho raha searched host.
 $('in-search karein').readOnly = sunein;
 $('btn-search karein').disabled = sunein;
 $('btn-search karein').style.opacity = sunein ? '.4' : '';
 // List host Fixed nazar aa raha hai bhara hua banayein member; kliknya jo dijaga
 // (dekhein pendengarSaja mein penangan Row).
 $('Result').style.cursor = sunein ? 'default' : '';
 $('p-ctl').style.pointerEvents = sunein ? 'none' : '';
 $('p-ctl').style.opacity = sunein ? '.4' : '';
 $('p-bar').style.pointerEvents = sunein ? 'none' : '';
 if (code){
 $('code-Note').innerHTML = sayaHost
 ? 'Share karein code ye. Open karein tab "Search karein &amp; Play karein" ke liye select kar raha hai Song - tamam Member shamil hon sunein bareng.'
 : 'Aap Listener mein Room ye. Host jo select kar raha hai aur setting lagunya.';
 }
 }
 
 // Kuch hissa HP rejected audio.play() agar elemennya abhi nahi kabhi dibunyikan
 // ke zariye sentuhan pemakai. Pehle wo diatasi ke sath Button "On karein awaz",
 // lekin banayein Listener wo step izafi jo nahi zaroorat hai: pressing "Join karein
 // Room" Wo KHUD ho chuka sentuhan jo sah. Toh par sentuhan wo hum
 // bunyikan piece hening thora - baad wo elemen audionya Open aur
 // gana se host sakta hai seedha Road khud.
 var HENING = 'data:audio/wav;base64,UklGRkQDAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YSADAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA==';
 var audioTerbuka = false, nungguSentuh = false;
 
 function bukaAudio(){
 if (audioTerbuka) return;
 audioTerbuka = true;
 var a = $('audio');
 if (a.src) return; // ho chuka maujood hai gana, nahi zaroorat hai dipancing
 try {
 a.src = HENING;
 var pr = a.play();
 if (pr && pr.then) pr.then(function(){ a.pause(); a.removeAttribute('src'); })
 .catch(function(){ audioTerbuka = false; });
 } catch(e){ audioTerbuka = false; }
 }
 
 // Net pengaman agar pemblokiran Fixed Occurred: sentuhan AGLA / NEXT kahan
 // pun par Card seedha menyalakan lagunya, baghair Button sirf.
 function pasangSentuhSekali(){
 if (nungguSentuh) return;
 nungguSentuh = true;
 var f = function(){
 document.removeEventListener('click', f, true);
 document.removeEventListener('touchstart', f, true);
 nungguSentuh = false;
 sedangPutarDariJauh = true;
 putarAman();
 };
 document.addEventListener('click', f, true);
 document.addEventListener('touchstart', f, true);
 }
 
 function putarAman(){
 var pr;
 try { pr = $('audio').play(); } catch(e){ pasangSentuhSekali(); return; }
        if (pr && pr.catch) pr.catch(function(){ pasangSentuhSekali(); });
      }
    
      function sambung(){
        if (!CFG.url) return;
 if (ws && (ws.readyState === 0 || ws.readyState === 1)) return;
 setStatus(ulangSambung ? 'Menyambung repeat...' : 'Menyambung server par...', 'wait');
 try { ws = new WebSocket(CFG.url); } catch(e){ jadwalSambungUlang(); return; }
 
 // Penjaga waqt. WebSocket jo menggantung mein status CONNECTING Nahi kabhi
 // memicu onerror/onclose khud - kartunya sakta hai chup mein "Menyambung ke
 // server..." berjam-ghanta. Wo jo Occurred agar Address tunnel mein Card ho chuka
 // Expired (cloudflared restart = Address naya, Card purana Fixed menunjuk
 // Address Dead). Toh agar 9 second abhi nahi tersambung, soketnya dipaksa band karein
 // taake path sambung-repeat Road aur pemakai sakta hai paigham jo clear.
 (function(sock){
 setTimeout(function(){
 if (sock && sock.readyState === 0){ try { sock.close(); } catch(e){} }
 }, 9000);
 })(ws);
 
 ws.onopen = function(){
 // Show karein key sesinya pehle; baghair ye server memutus sambungan.
 send karein({ t:'m_kunci', key: CFG.key || '' });
 nyambung = true; ulangSambung = 0;
 setStatus('Tersambung. Search karein Song upar.', null);
 if (code) send karein({ t:'m_gabung', code: code, Name: $('in-Name').value || CFG.Name });
 };
 ws.onclose = function(){ nyambung = false; jadwalSambungUlang(); };
 ws.onerror = function(){ try { ws.close(); } catch(e){} };
 ws.onmessage = function(ev){
 var d; try { d = JSON.parse(ev.data); } catch(e){ return; }
 if (!d || String(d.t).slice(0,2) !== 'm_') return;
 accept(d);
 };
 }
 
 function jadwalSambungUlang(){
 if (sesiMati) return; // key ho chuka Expired, percuma
 if (timerSambung || !CFG.url) return;
 ulangSambung++;
 var pause = Math.min(1000 * ulangSambung, 8000);
 if (ulangSambung >= 3){
 setStatus('Server nahi jawab diya. Card ye shayad Expired.', 'bad');
 $('Dead').style.display = '';
 $('Dead').firstElementChild.textContent = 'Address server mein Card ye ho chuka nahi Alive - alamatnya changed har bot restart, toh Card purana (apalagi Result diteruskan) nahi kar sakte nyambung dobara. Send karein repeat Command .spotifyx ke liye sakta Card naya.';
 } else {
 setStatus('Connection putus. Trying dobara...', 'bad');
 }
 timerSambung = setTimeout(function(){ timerSambung = null; sambung(); }, pause);
 }
 
 function send karein(o){ try { if (ws && ws.readyState === 1) ws.send(JSON.stringify(o)); } catch(e){} }
 
 // ================= denyut penyelaras =================
 // Bhejein Action bohot Road (play/pause/swipe karein) Nahi sirf banayein banayein sab HP
 // Uniform: paigham sakta hai telat, aur har member download kar raha lagunya khud ke sath
 // purana jo farq-farq, toh waise shuru karein, posisinya ho chuka melenceng aur nahi
 // kabhi back dobara. Kyunke wo host mengabarkan Condition asal mein - second ke
 // kitna aur ho raha Road ya nahi - har 2 second, phir har member
 // menyamakan khud ke kabar wo. Efeknya jaise sharing Screen: host pause,
 // sab shamil hon pause; host swipe karein, sab shamil hon swipe karein.
 function mulaiDenyut(){
 if (timerDenyut) return;
 timerDenyut = setInterval(function(){
 if (!sayaHost || !kode || !urlLaguSekarang) return;
          var a = $('audio');
          if (!a.duration) return;
 send karein({ t:'m_denyut', url: urlLaguSekarang, Position: a.currentTime || 0, Road: !a.paused });
 }, DENYUT_MS);
 }
 
 function mulaiPing(){
 if (timerPing) return;
 timerPing = setInterval(function(){
 if (code) send karein({ t:'m_ping', ts: Date.now() });
 }, 5000);
 if (code) send karein({ t:'m_ping', ts: Date.now() });
 }
 
 function catatPong(d){
 var pp = Date.now() - (Number(d.ts) || Date.now());
 var bohot = Math.min(Math.max(pp / 2, 0), 1500);
 latensi = latensi ? (latensi * 0.6 + bohot * 0.4) : bohot;
 }
 
 function ikutiDenyut(d){
 if (sayaHost || !kode) return;
        // Gana member abhi nahi sama ke sath gana host - intezar karein kiriman 'badlein'.
        if (!d.url || d.url !== urlLaguSekarang) return;
        var a = $('audio');
        if (!a.duration) return;
 
 if (d.Road && a.paused){ sedangPutarDariJauh = true; putarAman(); }
 else if (!d.Road && !a.paused){ sedangPutarDariJauh = true; a.pause(); }
 
 // Kabar ye bheja gaya kuch hundred milidetik jo phir, toh agar lagunya
 // ho raha Road, host abhi ho chuka zyada maju sebanyak waqt tempuh abhi thori der pehle.
 var sasaran = (Number(d.Position) || 0) + (d.Road ? latensi / 1000 : 0);
 
 // Selisih chota dibiarkan - agar har kabar dipaksa jump, suaranya
 // toh patah-patah baghair maujood hai gunanya banayein Ear.
 if (Math.abs((a.currentTime || 0) - sasaran) > TOLERANSI){
 try { a.currentTime = sasaran; } catch(e){}
 }
 }
 
 // ================= nateeja se server =================
 function accept(d){
 if (d.t === 'm_err'){ setStatus(d.m, 'bad'); $('p-load').textContent = d.m; return; }
 if (d.t === 'm_jatah'){ tampilJatah(d); return; }
 if (d.t === 'm_limit'){ tampilLimitHabis(d); return; }
 if (d.t === 'm_hasil'){
 if (pendengarSaja() && typeof d.q === 'string') $('in-search karein').value = d.q;
 tampilHasil(d.list);
 return;
 }
 if (d.t === 'm_ketik'){ if (pendengarSaja()) $('in-search karein').value = d.q || ''; return; }
        if (d.t === 'm_proses'){ $('p-load').textContent = d.m; return; }
        if (d.t === 'm_meta'){
          metaSaatIni = d; bongkahMasuk = new Array(d.totalBongkah); totalBongkahDiharap = d.totalBongkah;
          $('player').className = 'player is-on';
          $('p-title').textContent = d.title || 'Baghair Title';
 $('p-artist').textContent = d.artist || 'Artist nahi known';
 $('p-art').style.backgroundImage = d.cover ? 'url(' + d.cover + ')' : '';
 // innerHTML, nahi hai textContent: IKON_NOT abhi contains markup SVG.
 $('p-art').innerHTML = d.cover ? '' : IKON_NOT;
          $('p-load').textContent = 'Downloading 0%...';
 return;
 }
 if (d.t === 'm_bongkah'){
 bongkahMasuk[d.i] = d.data;
 var filled = 0; for (var i=0;i<bongkahMasuk.length;i++) if (bongkahMasuk[i]) terisi++;
          $('p-load').textContent = 'Mengunduh ' + Math.round(terisi/totalBongkahDiharap*100) + '%...';
          return;
        }
        if (d.t === 'm_selesai'){ rakitDanPutar(); return; }
        if (d.t === 'm_ruang'){
          kode = d.kode; sayaHost = !!d.host; sayaId = d.saya || ''; $('kode-besar').textContent = kode;
          $('lobby').style.display = 'none'; $('arena').style.display = '';
          terapkanPeran();
          return;
        }
        if (d.t === 'm_peran'){
          // Host purana bahir niklein - jabatannya turun ke hum.
          sayaHost = !!d.host; terapkanPeran();
          tambahChat('', 'Host sebelumnya keluar. Sekarang kamu yang mengatur lagu.', false);
          return;
        }
        if (d.t === 'm_anggota'){ daftarAnggota = d.anggota || []; namaHost = d.host; idHost = d.hostId; tampilAnggota(daftarAnggota, namaHost, idHost); return; }
        if (d.t === 'm_hilang'){
          kode = ''; sayaHost = false; $('lobby').style.display = ''; $('arena').style.display = 'none';
          terapkanPeran();
          return;
        }
        if (d.t === 'm_chat'){ tambahChat(d.nama, d.m, false, d.id, d.dari); return; }
        if (d.t === 'm_chat_id'){
          // Number banayein paigham jo barusan Hum bhejein - dipasang belakangan supaya
          // tombol hapusnya muncul.
          if (barisChatTerakhir){
            barisChatTerakhir.setAttribute('data-id', d.id);
            barisChatTerakhir.setAttribute('data-dari', sayaId);
            pasangTombolHapus(barisChatTerakhir, d.id);
            barisChatTerakhir = null;
          }
          return;
        }
        if (d.t === 'm_chat_hapus'){ hapusChat(d.id); return; }
        // Sama persis ke sath 'yl_kunci_ok' di kartu Ytlive: kuncinya ho chuka diterima
        // server, kartu nahi zaroorat hai berbuat apa-apa dobara. Masa berlaku sengaja Nahi
        // ditampilkan - dulu maujood hai hitung mundur "Sesi berakhir mein mm:ss" di sini.
        if (d.t === 'm_kunci_ok'){ return; }
        if (d.t === 'm_kunci_habis'){
          // Berhenti mencoba nyambung: kartunya memang ho chuka nahi berlaku, jadi
          // percobaan berulang sirf bikin bingung.
          sesiMati = true;
          if (timerSambung){ clearTimeout(timerSambung); timerSambung = null; }
          try { ws.close(); } catch(e){}
          setStatus('', null);
          $('jatah').textContent = '';
          $('mati').style.display = '';
          $('mati').firstElementChild.textContent = 'Sesi kartu ini berlaku 30 menit dan sudah habis. Kirim .spotifyx lagi buat kartu baru.';
          return;
        }
        if (d.t === 'm_daftar'){
          $('dot2').className = 'status__dot';
          $('status2').textContent = (d.list && d.list.length ? d.list.length + ' ruangan terbuka' : 'Belum ada ruangan terbuka');
          tampilDaftar(d.list);
          return;
        }
        if (d.t === 'm_ditendang'){
          kode = ''; sayaHost = false; sayaId = '';
          $('lobby').style.display = ''; $('arena').style.display = 'none';
          $('chat-log').innerHTML = '<div class="chat__empty">Abhi maujood nahi hai Message.</div>';
 terapkanPeran();
 setStatus('Aap removed se Room ki taraf se host.', 'bad');
 return;
 }
 if (d.t === 'm_kontrol'){ terapkanKontrolJauh(d); return; }
 if (d.t === 'm_denyut'){ ikutiDenyut(d); return; }
 if (d.t === 'm_pong'){ catatPong(d); return; }
 }
 
 // ================= talash & pemutaran =================
 function escapeHtml(s){
 var d = document.createElement('div'); d.textContent = s == null ? '' : String(s); return d.innerHTML;
 }
 
 // Tandai Row gana jo ho raha played - koi baat nahi kelihatan screen par host
 // ya member, toh clear gana kahan jo dobara Road.
 function tandaiAktif(){
 var Row = $('Result').querySelectorAll('.trk');
        for (var i=0;i<baris.length;i++){
          var cocok = urlLaguSekarang && baris[i].getAttribute('data-url') === urlLaguSekarang;
          baris[i].className = 'trk' + (cocok ? ' is-main' : '');
        }
      }
    
      // ================= gulir lewat tombol =================
      // Gulir ke sath jari nahi sakta hai diandalkan di mein kartu WhatsApp (gerakannya
      // direbut list paigham), jadi tiap kotak panjang - nateeja talash, chat, aur
      // list ruang global - memakai sepasang tombol kecil. Ditulis sekali di sini
      // lalu dipasang ke ketiganya, nahi hai disalin tiga kali.
      function pasangGulir(idKotak, idBar, idAtas, idBawah, idInfo, kelasKotak){
        var el = $(idKotak);
    
        function perbarui(){
          var bisa = el.scrollHeight - el.clientHeight > 4;
          $(idBar).className = 'gulir' + (sakta ? ' is-on' : '');
 el.className = kelasKotak + (sakta ? ' is-gulir' : '');
 if (!bisa) return;
          $(idAtas).disabled = el.scrollTop <= 1;
          $(idBawah).disabled = el.scrollTop >= el.scrollHeight - el.clientHeight - 1;
 var hal = Math.max(1, Math.ceil(el.scrollHeight / Math.max(1, el.clientHeight)));
 var abhi = Math.min(hal, Math.floor(el.scrollTop / Math.max(1, el.clientHeight)) + 1);
 $(idInfo).textContent = abhi + '/' + hal;
 }
 
 function swipe karein(direction){
 el.scrollTop += direction * Math.max(60, el.clientHeight - 40);
 setTimeout(update karein, 260);
 }
 
 $(idAtas).addEventListener('click', function(){ swipe karein(-1); });
 $(idBawah).addEventListener('click', function(){ swipe karein(1); });
 el.addEventListener('scroll', update karein);
 return { update karein: update karein, keBawah: function(){ el.scrollTop = el.scrollHeight; setTimeout(update karein, 60); } };
 }
 
 var gulirHasil = pasangGulir('Result', 'gulir', 'gulir-upar', 'gulir-neeche', 'gulir-info', 'Result');
 var gulirChat = pasangGulir('chat-log', 'gulir-chat', 'chat-upar', 'chat-neeche', 'chat-info', 'chat__log');
 var gulirRuang = pasangGulir('list-Space', 'gulir-Space', 'Space-upar', 'Space-neeche', 'Space-info', '');
 function perbaruiGulir(){ gulirHasil.update karein(); }
 
 function tampilHasil(list){
 var el = $('Result'); el.innerHTML = '';
 if (!list || !list.length){ el.innerHTML = '<div class="mati">Maujood nahi hai Result. Try karein Word key doosra.</div>'; return; }
 list.forEach(function(tr){
 var row = document.createElement('div');
 row.className = 'trk';
 row.setAttribute('data-url', tr.url || '');
 // Sampul aaya ke taur par data URI base64 se server (link normal blocked
 // sandbox Card, hasilnya Box khali jaise pehle wala).
 row.innerHTML =
 '<div class="trk__art" style="' + (tr.cover ? 'background-image:url(' + tr.cover.replace(/"/g,'') + ')' : '') + '">' + (tr.cover ? '' : IKON_NOT) + '</div>' +
            '<div class="trk__meta"><div class="trk__title">' + escapeHtml(tr.title) + '</div><div class="trk__artist">' + escapeHtml(tr.artist) + '</div></div>' +
            '<span class="trk__eq"><i></i><i></i><i></i></span>';
 row.addEventListener('click', function(){
 if (pendengarSaja()) return; // member sirf watching list host
 // Gana jo abhi nahi kabhi downloaded mein Card ye zaroorat hai jatah. Jo ho chuka
 // kabhi played Fixed ijazat repeated - byte- ho chuka maujood hai yahan.
 if (!jatahBebas && jatahSisa <= 0 && tr.url !== urlLaguSekarang){ tampilLimitHabis({}); return; }
            sedangPutarDariJauh = false;
            urlLaguSekarang = tr.url;
            tandaiAktif();
            $('p-load').textContent = 'Menyiapkan...';
            kirim({ t:'m_putar', url: tr.url });
            siarkanGanti(tr);
          });
          el.appendChild(row);
        });
        tandaiAktif();
        setTimeout(perbaruiGulir, 30);
      }
    
      $('btn-cari').addEventListener('click', function(){
        var q = $('in-cari').value.trim();
        if (!q) return;
        $('hasil').innerHTML = '<div class="mati">Search kar raha hai...</div>';
 send karein({ t:'m_cari', q: q });
 });
 $('in-search karein').addEventListener('keydown', function(e){
 if (e.key === 'Enter'){ e.preventDefault(); $('btn-search karein').click(); }
 });
 
 // Ketikan host shamil hon show screen par member. Dibatasi (throttle)
 // taake har Letter nahi toh ek paigham khud - 200ms ho chuka terasa
 // seedha banayein Eye, lekin door zyada hemat banayein soketnya.
 function rem(fn, pause){
 var key = false, delay = null;
 return function(){
 if (key){ clearTimeout(delay); delay = setTimeout(function(){ key = false; fn(); }, pause); return; }
 key = true; fn();
 setTimeout(function(){ key = false; }, pause);
 };
 }
 
 var siarKetik = rem(function(){
 if (sayaHost && code) send karein({ t:'m_ketik', q: $('in-search karein').value });
 }, 200);
 $('in-search karein').addEventListener('input', siarKetik);
    
    
      function b64ToBlob(b64, mime){
        var bin = atob(b64);
        var arr = new Uint8Array(bin.length);
        for (var i=0;i<bin.length;i++) arr[i] = bin.charCodeAt(i);
        return new Blob([arr], { type: mime });
      }
    
      function rakitDanPutar(){
        if (!metaSaatIni) return;
        var utuh = bongkahMasuk.join('');
        var blob = b64ToBlob(utuh, 'audio/mpeg');
        if (audioUrlLama) URL.revokeObjectURL(audioUrlLama);
        audioUrlLama = URL.createObjectURL(blob);
        var audio = $('audio');
        audio.src = audioUrlLama;
        $('p-load').textContent = '';
    
        // Member jo gabung di tengah gana: lompat ke posisi host dulu, naya jalan.
        if (posisiMenyusul > 0){
 var jump = posisiMenyusul; posisiMenyusul = 0;
 audio.addEventListener('loadedmetadata', function bohot(){
 audio.removeEventListener('loadedmetadata', bohot);
 try { audio.currentTime = Math.min(jump, audio.duration || jump); } catch(e){}
 });
 }
 
 if (sedangPutarDariJauh){
 // Aaya se host: shamil hon Road, siwaye host waqai dobara menjeda.
 if (lanjutSetelahRakit) putarAman();
 lanjutSetelahRakit = true;
 } else {
 putarAman();
 }
 sedangPutarDariJauh = false;
 }
 
 var audio = $('audio');
 audio.addEventListener('play', function(){
 $('p-play').innerHTML = IKON_JEDA;
        if (sedangPutarDariJauh) sedangPutarDariJauh = false; else siarkanKontrol('play');
      });
      audio.addEventListener('pause', function(){
        $('p-play').innerHTML = IKON_PUTAR;
        if (sedangPutarDariJauh) sedangPutarDariJauh = false; else siarkanKontrol('pause');
      });
      audio.addEventListener('timeupdate', function(){
        if (!audio.duration) return;
        $('p-bar').value = (audio.currentTime / audio.duration) * 100;
        $('p-now').textContent = fmtWaktu(audio.currentTime);
        $('p-total').textContent = fmtWaktu(audio.duration);
      });
      function fmtWaktu(s){ s = Math.floor(s||0); return Math.floor(s/60) + ':' + String(s%60).padStart(2,'0'); }
    
    
      $('p-play').addEventListener('click', function(){ if (audio.paused) audio.play().catch(function(){}); else audio.pause(); });
      $('p-mundur').addEventListener('click', function(){ audio.currentTime = Math.max(0, audio.currentTime - 10); siarkanSeek(); });
      $('p-maju').addEventListener('click', function(){ audio.currentTime = Math.min(audio.duration||0, audio.currentTime + 10); siarkanSeek(); });
      audio.addEventListener('seeked', function(){ if (!sedangPutarDariJauh) siarkanSeek(); });
      $('p-bar').addEventListener('change', function(){
        if (audio.duration) audio.currentTime = (parseFloat($('p-bar').value)/100) * audio.duration;
 siarkanSeek();
 });
 
 // ================= sinkron Room =================
 // Sirf host jo menyiarkan. Member memanggil Function ye bhi (path kodenya
 // sama), lekin stop mein penjaga ye - taake nahi maujood hai paigham sia-sia jo
 // ujungnya rejected server.
 function siarkanGanti(tr){ if (!sayaHost) return; send karein({ t:'m_kontrol', Action:'change karein', Position:0, track:{ title:tr.title, artist:tr.artist, cover:tr.cover, url:tr.url } }); }
 function siarkanKontrol(Action){ if (!sayaHost) return; send karein({ t:'m_kontrol', Action: Action, Position: audio.currentTime||0 }); }
 function siarkanSeek(){ if (!sayaHost) return; send karein({ t:'m_kontrol', Action:'seek', Position: audio.currentTime||0 }); }
 
 function terapkanKontrolJauh(d){
 if (d.Action === 'change karein' && d.track && d.track.url){
 sedangPutarDariJauh = true;
 urlLaguSekarang = d.track.url;
 tandaiAktif();
 $('shamil hon-Text').textContent = 'Ngikutin ' + (d.se || 'host');
 posisiMenyusul = (Number(d.Position) || 0) + (d.Road === false ? 0 : latensi / 1000);
 lanjutSetelahRakit = (d.Road !== false);
 $('p-load').textContent = 'Menyiapkan Song se ' + escapeHtml(d.se) + '...';
 send karein({ t:'m_putar', url: d.track.url });
 pilihTab('search karein');
 return;
 }
 if (d.Action === 'play'){
 sedangPutarDariJauh = true;
 if (audio.duration && typeof d.Position === 'number') { try { audio.currentTime = d.Position; } catch(e){} }
 putarAman();
 return;
 }
 if (d.Action === 'pause'){ sedangPutarDariJauh = true; audio.pause(); return; }
 if (d.Action === 'seek'){ if (audio.duration) audio.currentTime = d.Position || 0; return; }
 }
 
 // ================= Room: banayein/join karein/bahir niklein/chat =================
 function tampilAnggota(list, hostNama, hostId){
 var el = $('Member'); el.innerHTML = '';
 (list||[]).forEach(function(a){
 // List abhi contains object {id, naam}. Shape purana (text) Fixed
 // received taake Card jo abhi nahi updated nahi seedha damaged.
 var id = (a && a.id) || '';
 var Name = (a && a.Name) || String(a || '');
 var iniHost = hostId ? (id === hostId) : (hostNama && Name === hostNama);
 
 var chip = document.createElement('span');
 chip.className = 'anggota__chip' + (iniHost ? ' is-host' : '');
 chip.appendChild(document.createTextNode(iniHost ? (Name + ' - host') : Name));
 
 // Button remove karein sirf appeared banayein host, aur nahi par khud khud.
 if (sayaHost && !iniHost && id){
            var buang = document.createElement('button');
            buang.className = 'anggota__buang';
            buang.textContent = '\u00d7';
 buang.title = 'Remove karein ' + Name;
 buang.addEventListener('click', function(){
 send karein({ t:'m_tendang', id: id });
 });
 chip.appendChild(buang);
 }
 el.appendChild(chip);
 });
 }
 
 // ================= Space global =================
 var timerDaftar = null;
 // sesiMati sirf penanda "Card ho chuka nahi valid hai" taake sambung-repeat
 // stop. Nahi maujood hai dobara calculate karein mundur Remaining Session jaise pehle - following
 // Card Ytlive, Period valid hai key ditangani mukammal taur par server par aur Card
 // naya bereaksi waqt server sahi-sahi bhej raha 'm_kunci_habis'.
 var sesiMati = false;
 
 function mintaDaftar(){ send karein({ t:'m_daftar' }); }
 
 function aturSegarDaftar(ON){
 // List disegarkan berkala Sirf selagi tabnya opened - agar Road lagatar,
 // har Card jo Open hoga menghujani server baghair maujood hai jo dekh raha hai.
 if (ON && !timerDaftar){ timerDaftar = setInterval(mintaDaftar, 6000); }
        else if (!nyala && timerDaftar){ clearInterval(timerDaftar); timerDaftar = null; }
 }
 
 var daftarRuang = [];
 
 function tampilDaftar(list){
 if (list) daftarRuang = list;
 var el = $('list-Space');
 var key = ($('search karein-Space').value || '').toLowerCase().trim();
        list = daftarRuang.filter(function(r){
          if (!kunci) return true;
 return ((r.Title || '') + ' ' + (r.host || '')).toLowerCase().indexOf(key) >= 0;
 });
 el.innerHTML = '';
 if (key && !list.length){
          el.innerHTML = '<div class="mati">Maujood nahi hai Room jo cocok ke sath "' + escapeHtml(key) + '".</div>';
 gulirRuang.update karein();
 return;
 }
 if (!list || !list.length){
          el.innerHTML = '<div class="mati">Abhi maujood nahi hai Room General jo Open. Aap kar sakte hain create kar raha hai khud mein tab "Bareng" - centang "Open karein ke liye General".</div>';
 gulirRuang.update karein();
 return;
 }
 list.forEach(function(r){
 var Row = document.createElement('div');
 Row.className = 'Space';
 
 var meta = document.createElement('div');
 meta.className = 'ruang__meta';
 var Title = document.createElement('div');
 Title.className = 'ruang__judul';
 Title.textContent = r.Title || r.code;
 var sub = document.createElement('div');
 sub.className = 'ruang__sub';
 sub.textContent = (r.Song ? (r.Song + ' - ' + (r.Artist || '')) : 'Abhi maujood nahi hai Song') +
 ' \u00b7 ' + r.Amount + '/' + r.Max + ' log';
 meta.appendChild(Title); meta.appendChild(sub);
 
 var enter karein = document.createElement('button');
 enter karein.className = 'ruang__masuk';
 if (code === r.code){ enter karein.textContent = 'Yahan'; enter karein.disabled = true; }
 else if (r.Amount >= r.Max){ enter karein.textContent = 'Full'; enter karein.disabled = true; }
 else {
 enter karein.textContent = 'Enter karein';
 enter karein.addEventListener('click', function(){
 bukaAudio();
 send karein({ t:'m_gabung', code: r.code, Name: $('in-Name').value || CFG.Name || 'Player' });
 pilihTab('Space');
 });
 }
 
 Row.appendChild(meta); Row.appendChild(enter karein);
 el.appendChild(Row);
 });
 setTimeout(gulirRuang.update karein, 30);
 }
 
 $('search karein-Space').addEventListener('input', function(){ tampilDaftar(null); });
    
      $('btn-segarkan').addEventListener('click', mintaDaftar);
 
 // Column naam Room sirf mufeed agar ruangannya waqai opened ke liye General.
 $('in-Public').addEventListener('change', function(){
 $('field-Title').style.display = this.checked ? '' : 'none';
 });
 
 function tambahChat(Name, Text, milikSaya, idPesan, dariId){
 var log = $('chat-log');
 var empty = log.querySelector('.chat__empty');
 if (empty) empty.remove();
 
 var row = document.createElement('div');
 row.className = 'chat__row' + (milikSaya ? ' is-me' : '');
 if (idPesan) row.setAttribute('data-id', idPesan);
 if (dariId) row.setAttribute('data-se', dariId);
 
 // Crown chota menandai paigham se host - mein Room busy, baghair penanda
 // ye shakhs aksar nahi pata hai instruksi aaya se jo megang gana.
 var dariHost = (dariId && idHost && dariId === idHost) || (milikSaya && sayaHost);
 if (dariHost){
 var mk = document.createElement('span');
 mk.className = 'chat__mahkota';
 mk.innerHTML = '<svg viewBox="0 0 24 24" fill="currentColor" style="width:100%;height:100%;display:block"><path d="M3 8l4.5 3L12 4l4.5 7L21 8l-1.8 9.5a1 1 0 01-1 .8H5.8a1 1 0 01-1-.8L3 8z"/></svg>';
 mk.title = 'Host Room';
 row.appendChild(mk);
 }
 
 var fill karein = document.createElement('span');
 fill karein.className = 'chat__isi';
 if (Name || milikSaya){
 var b = document.createElement('b'); b.textContent = (milikSaya ? 'Aap' : Name) + ': ';
 fill karein.appendChild(b);
 }
 fill karein.appendChild(document.createTextNode(Text));
 row.appendChild(fill karein);
 
 // Paigham sakta hai delete kiya gaya penulisnya khud, aur host sakta hai delete kar raha paigham
 // kaun pun. Paigham System (baghair naam & baghair id) nahi sakta hai Button.
 if (idPesan && (milikSaya || sayaHost)){
 var delete karein = document.createElement('button');
 delete karein.className = 'chat__hapus';
 delete karein.textContent = '\u00d7';
 delete karein.title = 'Message delete karein';
 delete karein.addEventListener('click', function(){
 send karein({ t:'m_chat_hapus', id: idPesan, se: dariId || sayaId });
 });
 row.appendChild(delete karein);
 }
 
 log.appendChild(row);
 gulirChat.keBawah();
 return row;
 }
 
 function pasangTombolHapus(row, idPesan){
 if (!row || row.querySelector('.chat__hapus')) return;
 var delete karein = document.createElement('button');
 delete karein.className = 'chat__hapus';
 delete karein.textContent = '\u00d7';
 delete karein.title = 'Message delete karein';
 delete karein.addEventListener('click', function(){
 send karein({ t:'m_chat_hapus', id: idPesan, se: sayaId });
 });
 row.appendChild(delete karein);
 }
 
 function hapusChat(idPesan){
 var row = $('chat-log').querySelector('[data-id="' + idPesan + '"]');
        if (!row) return;
 row.className = 'chat__row is-delete karein';
 row.innerHTML = '';
 var fill karein = document.createElement('span');
 fill karein.className = 'chat__isi';
 fill karein.textContent = 'Message deleted';
 row.appendChild(fill karein);
 }
 
 $('btn-ke liye').addEventListener('click', function(){
 bukaAudio();
 send karein({
 t:'m_buat',
 Name: $('in-Name').value || 'Player',
 Public: $('in-Public').checked,
 Title: $('in-Title').value,
 Max: parseInt($('in-Max').value, 10) || 10
 });
 });
 $('btn-join karein').addEventListener('click', function(){
 bukaAudio();
 var k = ($('in-code').value || '').toUpperCase().trim();
        if (!k) return;
 send karein({ t:'m_gabung', code: k, Name: $('in-Name').value || 'Player' });
 });
 $('btn-exit-Space').addEventListener('click', function(){
 send karein({ t:'m_keluar' });
 code = ''; sayaHost = false; sayaId = ''; daftarAnggota = [];
 $('lobby').style.display = ''; $('arena').style.display = 'none';
 terapkanPeran();
 });
 function kirimChat(){
 var Text = $('chat-in').value.trim();
        if (!teks) return;
 send karein({ t:'m_chat', m: Text.slice(0,120) });
 // Show kiya gaya seketika taake terasa tez; number pesannya menyusul se
 // server ke zariye m_chat_id, naya Button hapusnya installed.
 barisChatTerakhir = tambahChat('Aap', Text, true);
 $('chat-in').value = '';
      }
      $('chat-send').addEventListener('click', kirimChat);
      $('chat-in').addEventListener('keydown', function(e){ if (e.key === 'Enter'){ e.preventDefault(); kirimChat(); } });
 
 window.addEventListener('pagehide', function(){ send karein({ t:'m_keluar' }); });
 
 terapkanPeran();
 sambung();
 // Agar kartunya opened ke sath code Room (mis. ".spotifyx K7QP"),
 // seedha move ke tab Dengerin Bareng taake Player nahi zaroorat hai talash karein khud.
 if (CFG.code) pilihTab('Space');
 })();
 </script>
    `;
    }

    module.exports = { buildMusikLiveHtml };
        }
}

const feature = (module, exports, require) => {
// CARD LIVE: Spotifylive — talash karein & play karein gana Spotify + Dengerin Bareng seedha mein mein Card WhatsApp
//   .spotifyx -> Card, tab Talash karein
//   .spotifyx <kode ruangan> -> Card, seedha join karein Room Dengerin Bareng
const LN = require('../../lib/livenet')
const __tunggu = async (cek, ms) => { const t0 = Date.now(); let v = cek(); while (!v && Date.now() - t0 < ms) { await new Promise((r) => setTimeout(r, 1500)); v = cek() } return v }
const { buildMusikLiveHtml } = require('../../lib/cards/spotifylive')
const { sendHtmlCard } = require('../../lib/htmlcard')

module.exports = {
  name: 'spotifyx',
  alias: [],
  category: 'rich',
  desc: 'Talash karein & play karein gana Spotify + Dengerin Bareng seedha mein mein Card WhatsApp',
  run: async ({ sock, m, reply, text, pushname }) => {
    LN.start()
    if (!LN.sp.aktif()) {
      await reply('Menyiapkan server Spotifylive. Pehli baar sakta hai 30-90 second (download kar raha aur menyalakan tunnel), meherbani kar ke intezar karein...')
      if (!(await __tunggu(() => LN.sp.aktif(), 25000))) return reply('Server Spotifylive abhi nahi menyala. Check karein log bot: aam taur par cloudflared nakaam downloaded ya VPS memblokir GitHub. Install karein manual: cloudflared folder mein bot ya fill karein CLOUDFLARED_BIN, phir koshish karein dobara.')
    }
    let relayUrl = LN.spT.bacaRelayMusik()
    if (!relayUrl) relayUrl = await __tunggu(() => LN.spT.bacaRelayMusik(), 90000)
    if (!relayUrl) return reply('Tunnel Spotifylive abhi nahi terbentuk. Koshish karein dobara thora; agar Fixed nakaam check karein log cloudflared console mein bot.')
    const kode = String(text || '').trim().toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 4)
    const kunci = LN.sp.buatKunci(m.sender, { bebas: false })
    const botName = (sock.user && sock.user.name) || global.namebot || 'Abdul MD'
    const html = buildMusikLiveHtml({ botName, playerName: pushname || m.sender.split('@')[0], relayUrl, kunci, kode })
    await sendHtmlCard(sock, m, html, `Spotifylive - ${botName}`, '🎧')
  },
}
    }

dioRegister("rich/spotifylive", feature, libs)

let handler = (m, ctx) => dioRun("rich/spotifylive", m, ctx)

handler.command = ['spotifyx']
handler.help = ['spotifyx']
handler.tags = ['rich']

const __plugin = handler

// ek command = naam file; command purana dibuang (alias)
export default oneCommand(__plugin, 'spotifylive', { subs: false })
