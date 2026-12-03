// cr: Abdul MD
// canvas/Calendar — ek file: metadata + code feature (gabungan se engine3/plugins/canvas/Calendar.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "Calendar",
  "command": [
    "calendar",
    "tanggalan"
  ],
  "category": "image",
  "desc": "dekhein Calendar Complete Year 2026 ya per Month.",
  "usage": ".kalender [Month/Year]",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 5,
  "energi": 2,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/canvas").split('\\').join('/')
module.exports = __hm.plugin("canvas/kalender", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/kalender.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const { createCanvas, GlobalFonts } = require("@napi-rs/canvas");
  const fs = __hmDef(require("fs"));
  const path = __hmDef(require("path"));
  const https = __hmDef(require("https"));
  
  const pluginConfig = {
      name: 'kalender',
      alias: ['calendar', 'tanggalan'],
      category: 'image',
      description: 'dekhein Calendar Complete saal 2026 ya per mahina.',
      usage: '.kalender [mahina/saal]',
      example: '.kalender January',
      isOwner: false,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 5,
      energi: 2,
      isEnabled: true
  };
  
  const TAHUN = 2026;
  
  const NAMA_BULAN = ["Januari","February","March","April","May","June","July","August","September","October","November","Desember"];
  const NAMA_HARI = ["SEN","CELL","RAB","KAM","JUM","SAB","MIN"];
  
  const LIBUR = {
    "1-1":  { nama: "New Year Masehi", tipe: "nasional" },
    "1-16": { nama: "Isra Mi'raj Nabi Muhammad SAW", tipe: "keagamaan" },
    "2-16": { nama: "Leave Saath Imlek", tipe: "Leave" },
    "2-17": { nama: "New Year Imlek 2577 Kongzili", tipe: "Culture" },
    "3-18": { nama: "Leave Saath Nyepi", tipe: "Leave" },
    "3-19": { nama: "Eid / Festival Nyepi (New Year Saka 1948)", tipe: "keagamaan" },
    "3-20": { nama: "Leave Saath Idul Fitri", tipe: "Leave" },
    "3-21": { nama: "Eid / Festival Idul Fitri 1447 H", tipe: "keagamaan" },
    "3-22": { nama: "Eid / Festival Idul Fitri 1447 H", tipe: "keagamaan" },
    "3-23": { nama: "Leave Saath Idul Fitri", tipe: "Leave" },
    "3-24": { nama: "Leave Saath Idul Fitri", tipe: "Leave" },
    "4-3":  { nama: "Wafat Yesus Kristus (Friday Agung)", tipe: "keagamaan" },
    "4-5":  { nama: "Kebangkitan Yesus Kristus (Paskah)", tipe: "keagamaan" },
    "5-1":  { nama: "Day Buruh Internasional", tipe: "nasional" },
    "5-14": { nama: "Kenaikan Yesus Kristus", tipe: "keagamaan" },
    "5-15": { nama: "Leave Saath Kenaikan Yesus Kristus", tipe: "Leave" },
    "5-27": { nama: "Eid / Festival Idul Adha 1447 H", tipe: "keagamaan" },
    "5-28": { nama: "Leave Saath Idul Adha", tipe: "Leave" },
    "5-31": { nama: "Eid / Festival Waisak 2570 BE", tipe: "keagamaan" },
    "6-1":  { nama: "Day Born Pancasila", tipe: "nasional" },
    "6-16": { nama: "New Year Islam 1448 H", tipe: "keagamaan" },
    "8-17": { nama: "Day Kemerdekaan Republik Indonesia", tipe: "nasional" },
    "8-25": { nama: "Maulid Nabi Muhammad SAW", tipe: "keagamaan" },
    "12-24": { nama: "Leave Saath Natal", tipe: "Leave" },
    "12-25": { nama: "Eid / Festival Natal", tipe: "keagamaan" },
  };
  
  const WARNA = {
    merah: "#A6192E",
    merahTua: "#7A0F20",
    krem: "#FBF6EC",
    kremKartu: "#FFFDF9",
    tinta: "#221A17",
    emas: "#B7862C",
    emasLembut: "#EFDFB8",
    batik: "#C89B4A",
    garis: "#E7DCC6",
    abu: "#8A8078",
    minggu: "#B5473E",
    tipe: {
      nasional: "#A6192E",
      keagamaan: "#B7862C",
      budaya: "#5B7A6B",
      cuti: "#2E6E7E",
    },
    tipeTeks: {
      nasional: "#FFFFFF",
      keagamaan: "#3A2A05",
      budaya: "#FFFFFF",
      cuti: "#FFFFFF",
    },
  };
  
  function jumlahHariDiBulan(bulanNum) {
    return new Date(TAHUN, bulanNum, 0).getDate();
  }
  
  function offsetHariPertama(bulanNum) {
    const pertama = new Date(TAHUN, bulanNum - 1, 1);
    return (pertama.getDay() + 6) % 7;
  }
  
  function liburDiBulan(bulanNum) {
    return Object.keys(LIBUR)
      .filter((k) => parseInt(k.split("-")[0], 10) === bulanNum)
      .map((k) => ({ tgl: parseInt(k.split("-")[1], 10), ...LIBUR[k] }))
      .sort((a, b) => a.tgl - b.tgl);
  }
  
  function unduhFile(url, tujuan) {
    const opsi = {
      headers: {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36",
        "Accept": "*/*",
      },
    };
    return new Promise((resolve, reject) => {
      https.get(url, opsi, (res) => {
        if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
          return unduhFile(res.headers.location, tujuan).then(resolve).catch(reject);
        }
        if (res.statusCode !== 200) return reject(new Error(`Nakaam download karein ${url}: ${res.statusCode}`));
        const file = fs.createWriteStream(tujuan);
        res.pipe(file);
        file.on("finish", () => file.close(resolve));
      }).on("error", reject);
    });
  }
  
  async function pastikanFontTersedia() {
    const dir = path.join(process.cwd(), "assets", "fonts", "Calendar");
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  
    const daftarFont = [
      { file: "Inter-Regular.woff2", url: "https://raw.githubusercontent.com/rsms/inter/master/docs/font-files/Inter-Regular.woff2" },
      { file: "Inter-Medium.woff2", url: "https://raw.githubusercontent.com/rsms/inter/master/docs/font-files/Inter-Medium.woff2" },
      { file: "Inter-SemiBold.woff2", url: "https://raw.githubusercontent.com/rsms/inter/master/docs/font-files/Inter-SemiBold.woff2" },
      { file: "Inter-Bold.woff2", url: "https://raw.githubusercontent.com/rsms/inter/master/docs/font-files/Inter-Bold.woff2" },
      { file: "Inter-ExtraBold.woff2", url: "https://raw.githubusercontent.com/rsms/inter/master/docs/font-files/Inter-ExtraBold.woff2" },
      { file: "Manrope-Bold.ttf", url: "https://cdn.jsdelivr.net/npm/@expo-google-fonts/manrope@0.4.0/700Bold/Manrope_700Bold.ttf" },
      { file: "Manrope-ExtraBold.ttf", url: "https://cdn.jsdelivr.net/npm/@expo-google-fonts/manrope@0.4.0/800ExtraBold/Manrope_800ExtraBold.ttf" },
    ];
  
    for (const f of daftarFont) {
      const tujuan = path.join(dir, f.file);
      if (fs.existsSync(tujuan)) continue;
      try {
        await unduhFile(f.url, tujuan);
      } catch (e) {
        console.warn(`Nahi sakta hai download kar raha font ${f.file} (${e.message}), use karta hai font default System.`);
      }
    }
  }
  
  function daftarkanFont() {
    const dir = path.join(process.cwd(), "assets", "fonts", "Calendar");
    if (!fs.existsSync(dir)) return;
  
    const petaFamily = {
      "Inter-Regular.woff2": "Inter",
      "Inter-Medium.woff2": "Inter Medium",
      "Inter-SemiBold.woff2": "Inter SemiBold",
      "Inter-Bold.woff2": "Inter Bold",
      "Inter-ExtraBold.woff2": "Inter ExtraBold",
      "Manrope-Bold.ttf": "Manrope Bold",
      "Manrope-ExtraBold.ttf": "Manrope ExtraBold",
    };
  
    fs.readdirSync(dir).forEach((f) => {
      if (!f.endsWith(".ttf") && !f.endsWith(".otf") && !f.endsWith(".woff2")) return;
      const tujuan = path.join(dir, f);
      if (petaFamily[f]) {
        GlobalFonts.registerFromPath(tujuan, petaFamily[f]);
      } else {
        GlobalFonts.registerFromPath(tujuan);
      }
    });
  }
  
  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }
  
  function gambarMotifBatik(ctx, x, y, w, h, opacity) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(x, y, w, h);
    ctx.clip();
    ctx.globalAlpha = opacity;
    ctx.strokeStyle = WARNA.batik;
    ctx.lineWidth = 2;
    const langkah = 34;
    for (let d = -h; d < w + h; d += langkah) {
      ctx.beginPath();
      ctx.moveTo(x + d, y);
      ctx.lineTo(x + d + h, y + h);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x + d, y + h);
      ctx.lineTo(x + d + h, y);
      ctx.stroke();
    }
    ctx.fillStyle = WARNA.batik;
    for (let yy = y + 17; yy < y + h; yy += 34) {
      for (let xx = x + 17; xx < x + w; xx += 34) {
        ctx.beginPath();
        ctx.arc(xx, yy, 3, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }
  
  function gambarHeader(ctx, x, y, w, opts) {
    const tinggi = opts.tinggi;
    const grad = ctx.createLinearGradient(0, y, 0, y + tinggi);
    grad.addColorStop(0, WARNA.merahTua);
    grad.addColorStop(0.7, WARNA.merah);
    ctx.fillStyle = grad;
    ctx.fillRect(x, y, w, tinggi);
  
    gambarMotifBatik(ctx, x, y, w, tinggi, 0.16);
  
    const tengah = x + w / 2;
  
    ctx.save();
    const eyebrow = "YEAR 1948 SAKA \u00b7  1447\u20131448 HIJRIAH";
    ctx.fillStyle = "#EFDFB8";
    ctx.textAlign = "left";
    ctx.font = "13px 'Inter Bold', sans-serif";
    const spasiEyebrow = eyebrow.split("").join(" ");
    const lebarEyebrow = ctx.measureText(spasiEyebrow).width;
    ctx.fillText(spasiEyebrow, tengah - lebarEyebrow / 2, y + 56);
    ctx.restore();
  
    ctx.textAlign = "center";
    ctx.fillStyle = "#FBF6EC";
    ctx.font = "64px 'Manrope ExtraBold', sans-serif";
    ctx.fillText(opts.judul, tengah, y + 128);
  
    if (opts.subjudulBaris && opts.subjudulBaris.length) {
      ctx.fillStyle = "#F3D9D4";
      ctx.font = "17px 'Inter Bold', sans-serif";
      let sy = y + 168;
      opts.subjudulBaris.forEach((baris) => {
        ctx.fillText(baris, tengah, sy);
        sy += 26;
      });
    }
  
    if (opts.statistik) {
      const gapAntarStat = 130;
      const totalLebar = (opts.statistik.length - 1) * gapAntarStat;
      let sx = tengah - totalLebar / 2;
      opts.statistik.forEach((s) => {
        ctx.fillStyle = "#FFFFFF";
        ctx.font = "32px 'Manrope ExtraBold', sans-serif";
        ctx.fillText(s.angka, sx, y + tinggi - 62);
        ctx.fillStyle = "#F3D9D4";
        ctx.font = "11px 'Inter Bold', sans-serif";
        ctx.fillText(s.label.toUpperCase(), sx, y + tinggi - 40);
        sx += gapAntarStat;
      });
    }
  }
  
  function gambarLegenda(ctx, x, y, w, h) {
    roundRect(ctx, x, y, w, h, 16);
    ctx.fillStyle = WARNA.kremKartu;
    ctx.fill();
    ctx.strokeStyle = WARNA.garis;
    ctx.lineWidth = 1;
    ctx.stroke();
  
    const item = [
      { label: "Din Nasional", warna: WARNA.tipe.nasional },
      { label: "Din Bada Keagamaan", warna: WARNA.tipe.keagamaan },
      { label: "Din Culture", warna: WARNA.tipe.budaya },
      { label: "Leave Saath", warna: WARNA.tipe.cuti },
    ];
  
    ctx.font = "15px 'Inter SemiBold', sans-serif";
    ctx.textBaseline = "middle";
    const lebarTiap = item.map((it) => 14 + 10 + ctx.measureText(it.label).width);
    const gap = 40;
    const totalLebar = lebarTiap.reduce((a, b) => a + b, 0) + gap * (item.length - 1);
    let cx = x + (w - totalLebar) / 2;
    const cy = y + h / 2;
  
    item.forEach((it, i) => {
      ctx.beginPath();
      ctx.arc(cx + 7, cy, 7, 0, Math.PI * 2);
      ctx.fillStyle = it.warna;
      ctx.fill();
      ctx.fillStyle = WARNA.tinta;
      ctx.textAlign = "left";
      ctx.fillText(it.label, cx + 24, cy + 1);
      cx += lebarTiap[i] + gap;
    });
    ctx.textBaseline = "alphabetic";
  }
  
  function hitungTinggiKartuBulan(bulanNum, w, skala) {
    const s = skala || 1;
    const tinggiHead = 58 * s;
    const headerHariY = tinggiHead + 20 * s;
    const offset = offsetHariPertama(bulanNum);
    const totalHari = jumlahHariDiBulan(bulanNum);
    const baris = Math.ceil((offset + totalHari) / 7);
    const tinggiSel = 34 * s;
    const grafikMulaiY = headerHariY + 16 * s;
    const yTabelSelesai = grafikMulaiY + tinggiSel * baris + 8 * s;
  
    const libur = liburDiBulan(bulanNum);
    const tinggiBarisDaftar = 19 * s;
    const tinggiDaftar = libur.length === 0 ? 12 * s : libur.length * tinggiBarisDaftar;
  
    const yDaftarMulai = yTabelSelesai + 22 * s;
    const yAkhir = yDaftarMulai + tinggiDaftar;
  
    return yAkhir + 16 * s;
  }
  
  function gambarKartuBulan(ctx, x, y, w, tinggiKartu, bulanNum, namaBulan, skala) {
    const s = skala || 1;
    const h = tinggiKartu;
  
    roundRect(ctx, x, y, w, h, 18 * s);
    ctx.fillStyle = WARNA.kremKartu;
    ctx.fill();
    ctx.strokeStyle = WARNA.garis;
    ctx.lineWidth = 1;
    ctx.stroke();
  
    const tinggiHead = 58 * s;
    ctx.save();
    roundRect(ctx, x, y, w, h, 18 * s);
    ctx.clip();
    ctx.fillStyle = WARNA.emasLembut;
    ctx.fillRect(x, y, w, tinggiHead);
    ctx.restore();
  
    const libur = liburDiBulan(bulanNum);
  
    ctx.textAlign = "left";
    ctx.textBaseline = "alphabetic";
    ctx.fillStyle = WARNA.merahTua;
    ctx.font = `${22 * s}px 'Manrope Bold', sans-serif`;
    ctx.fillText(namaBulan, x + 18 * s, y + 36 * s);
  
    const labelJumlah = `${libur.length} Holiday`;
    ctx.font = `${11 * s}px 'Inter Bold', sans-serif`;
    const lebarLabel = ctx.measureText(labelJumlah).width;
    const padPill = 10 * s;
    const pillW = lebarLabel + padPill * 2;
    const pillH = 22 * s;
    const pillX = x + w - pillW - 16 * s;
    const pillY = y + 18 * s;
    roundRect(ctx, pillX, pillY, pillW, pillH, pillH / 2);
    ctx.fillStyle = "#FFFFFF";
    ctx.fill();
    ctx.fillStyle = WARNA.emas;
    ctx.textAlign = "center";
    ctx.fillText(labelJumlah, pillX + pillW / 2, pillY + pillH / 2 + 4 * s);
  
    const kolLebar = w / 7;
    const headerHariY = y + tinggiHead + 20 * s;
    ctx.font = `${11 * s}px 'Inter Bold', sans-serif`;
    ctx.fillStyle = WARNA.abu;
    ctx.textAlign = "center";
    NAMA_HARI.forEach((h2, i) => {
      ctx.fillText(h2, x + kolLebar * i + kolLebar / 2, headerHariY);
    });
  
    const offset = offsetHariPertama(bulanNum);
    const totalHari = jumlahHariDiBulan(bulanNum);
    const baris = Math.ceil((offset + totalHari) / 7);
    const tinggiSel = 34 * s;
    const grafikMulaiY = headerHariY + 16 * s;
  
    const liburMap = {};
    libur.forEach((l) => (liburMap[l.tgl] = l));
  
    for (let i = 0; i < totalHari; i++) {
      const tgl = i + 1;
      const posisi = offset + i;
      const barisI = Math.floor(posisi / 7);
      const kolom = posisi % 7;
      const cx = x + kolLebar * kolom + kolLebar / 2;
      const cy = grafikMulaiY + tinggiSel * barisI + tinggiSel / 2;
  
      const info = liburMap[tgl];
      if (info) {
        ctx.beginPath();
        ctx.arc(cx, cy, 13 * s, 0, Math.PI * 2);
        ctx.fillStyle = WARNA.tipe[info.tipe];
        ctx.fill();
        ctx.fillStyle = WARNA.tipeTeks[info.tipe];
        ctx.font = `${13 * s}px 'Inter Bold', sans-serif`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(String(tgl), cx, cy + 1);
        ctx.textBaseline = "alphabetic";
      } else {
        const dow = kolom;
        ctx.fillStyle = dow === 6 ? WARNA.minggu : WARNA.tinta;
        ctx.font = `${13 * s}px 'Inter', sans-serif`;
        ctx.textAlign = "center";
        ctx.fillText(String(tgl), cx, cy + 4 * s);
      }
    }
  
    const yTabelSelesai = grafikMulaiY + tinggiSel * baris + 8 * s;
    ctx.strokeStyle = WARNA.garis;
    ctx.setLineDash([4 * s, 3 * s]);
    ctx.beginPath();
    ctx.moveTo(x + 18 * s, yTabelSelesai);
    ctx.lineTo(x + w - 18 * s, yTabelSelesai);
    ctx.stroke();
    ctx.setLineDash([]);
  
    let yDaftar = yTabelSelesai + 22 * s;
    ctx.textAlign = "left";
    if (libur.length === 0) {
      ctx.fillStyle = WARNA.abu;
      ctx.font = `italic ${12 * s}px 'Inter', sans-serif`;
      ctx.fillText("Maujood nahi hai Date Red Month ye.", x + 18 * s, yDaftar);
    } else {
      libur.forEach((l) => {
        ctx.fillStyle = WARNA.merahTua;
        ctx.font = `${12 * s}px 'Inter ExtraBold', sans-serif`;
        ctx.fillText(String(l.tgl), x + 18 * s, yDaftar);
        ctx.fillStyle = "#4B4137";
        ctx.font = `${12 * s}px 'Inter', sans-serif`;
        ctx.fillText(l.nama, x + 44 * s, yDaftar);
        yDaftar += 19 * s;
      });
    }
  }
  
  async function renderTahun(outputPath) {
    const lebarKartu = 700;
    const gap = 34;
    const kolom = 3;
    const margin = 40;
    const lebarKanvas = margin * 2 + lebarKartu * kolom + gap * (kolom - 1);
    const skalaKartu = 1.6;
  
    const tinggiHeader = 360;
    const tinggiLegenda = 74;
    const jumlahBaris = Math.ceil(12 / kolom);
  
    const tinggiTiapKartu = [];
    for (let b = 1; b <= 12; b++) {
      tinggiTiapKartu.push(hitungTinggiKartuBulan(b, lebarKartu, skalaKartu));
    }
  
    const tinggiTiapBaris = [];
    for (let brs = 0; brs < jumlahBaris; brs++) {
      const potongan = tinggiTiapKartu.slice(brs * kolom, brs * kolom + kolom);
      tinggiTiapBaris.push(Math.max(...potongan));
    }
  
    const totalTinggiKartu = tinggiTiapBaris.reduce((a, b) => a + b, 0) + gap * (jumlahBaris - 1);
    const tinggiKanvas = tinggiHeader + 24 + tinggiLegenda + 40 + totalTinggiKartu + 60;
  
    const canvas = createCanvas(lebarKanvas, tinggiKanvas);
    const ctx = canvas.getContext("2d");
  
    ctx.fillStyle = WARNA.krem;
    ctx.fillRect(0, 0, lebarKanvas, tinggiKanvas);
  
    gambarHeader(ctx, 0, 0, lebarKanvas, {
      tinggi: tinggiHeader,
      judul: "Calendar Indonesia 2026",
      subjudulBaris: [
        "Dua belas bulan lengkap dengan hari libur nasional, hari besar",
        "keagamaan, perayaan Culture, aur Leave saath.",
      ],
      statistik: [
        { angka: "17", label: "Holiday Nasional" },
        { angka: "8", label: "Leave Saath" },
        { angka: "25", label: "Total Tareekh Red" },
      ],
    });
  
    const legendaY = tinggiHeader - 26;
    gambarLegenda(ctx, margin, legendaY, lebarKanvas - margin * 2, tinggiLegenda);
  
    const mulaiY = legendaY + tinggiLegenda + 40;
    let yBaris = mulaiY;
  
    for (let brs = 0; brs < jumlahBaris; brs++) {
      for (let kol = 0; kol < kolom; kol++) {
        const b = brs * kolom + kol;
        if (b >= 12) continue;
        const x = margin + kol * (lebarKartu + gap);
        gambarKartuBulan(ctx, x, yBaris, lebarKartu, tinggiTiapKartu[b], b + 1, NAMA_BULAN[b], skalaKartu);
      }
      yBaris += tinggiTiapBaris[brs] + gap;
    }
  
    const pngData = await canvas.encode('png');
    fs.writeFileSync(outputPath, pngData);
    return outputPath;
  }
  
  async function renderBulan(bulanNum, outputPath) {
    const margin = 40;
    const lebarKartu = 760;
    const lebarKanvas = margin * 2 + lebarKartu;
    const skalaKartu = 2.1;
  
    const tinggiHeader = 300;
    const tinggiLegenda = 74;
    const tinggiKartu = hitungTinggiKartuBulan(bulanNum, lebarKartu, skalaKartu);
  
    const tinggiKanvas = tinggiHeader + 24 + tinggiLegenda + 40 + tinggiKartu + 50;
    const canvas = createCanvas(lebarKanvas, tinggiKanvas);
    const ctx = canvas.getContext("2d");
  
    ctx.fillStyle = WARNA.krem;
    ctx.fillRect(0, 0, lebarKanvas, canvas.height);
  
    const namaBulan = NAMA_BULAN[bulanNum - 1];
    const libur = liburDiBulan(bulanNum);
  
    gambarHeader(ctx, 0, 0, lebarKanvas, {
      tinggi: tinggiHeader,
      judul: `${namaBulan} 2026`,
      subjudulBaris: [
        "Kalender Indonesia dengan hari libur nasional, hari besar",
        "keagamaan, perayaan Culture, aur Leave saath.",
      ],
      statistik: [{ angka: String(libur.length), label: "Tareekh Red Mahina Ye" }],
    });
  
    const legendaY = tinggiHeader - 26;
    gambarLegenda(ctx, margin, legendaY, lebarKanvas - margin * 2, tinggiLegenda);
  
    const kartuY = legendaY + tinggiLegenda + 40;
    gambarKartuBulan(ctx, margin, kartuY, lebarKartu, tinggiKartu, bulanNum, namaBulan, skalaKartu);
  
    const pngData = await canvas.encode('png');
    fs.writeFileSync(outputPath, pngData);
    return outputPath;
  }
  
  const NAMA_KE_NOMOR = {
    januari: 1, februari: 2, maret: 3, april: 4, mei: 5, juni: 6,
    juli: 7, agustus: 8, september: 9, oktober: 10, november: 11, desember: 12,
  };
  
  async function handler(m, { sock, text }) {
      try {
          let mode = "Year";
          let nomorBulan = 0;
          let namaBulanStr = "";
  
          if (text) {
              const input = text.trim().toLowerCase();
              if (NAMA_KE_NOMOR[input]) {
                  mode = "Month";
                  nomorBulan = NAMA_KE_NOMOR[input];
                  namaBulanStr = input;
              } else if (input === "tahun" || input === "2026") {
                  mode = "Year";
              } else {
                  return m.reply(
                      `❌ *FORMAT Mahina Nahi VALID*\n\n` +
                      `Meherbani kar ke daalein naam mahina jo sahi (misaal: *January*, *February*, wagera) ya biarkan khali ke liye dekh raha hai Calendar bhara hua dauran setahun.`
                  );
              }
          }
  
          await m.react('🕕');
  
          await pastikanFontTersedia();
          daftarkanFont();
  
          const tempDir = path.join(process.cwd(), 'temp');
          if (!fs.existsSync(tempDir)) fs.mkdirSync(tempDir, { recursive: true });
  
          const outputPath = path.join(tempDir, `kalender_${mode}_${Date.now()}.png`);
  
          if (mode === "tahun") {
              await renderTahun(outputPath);
              await sock.sendMessage(m.chat, { 
                  image: { url: outputPath }, 
                  caption: `📅 *CALENDAR INDONESIA 2026*\n\nYe hai Calendar Complete saal 2026 jo dilengkapi ke sath tamam din Holiday nasional aur Leave saath.`
              }, { quoted: m });
          } else {
              await renderBulan(nomorBulan, outputPath);
              const namaBulanProper = namaBulanStr.charAt(0).toUpperCase() + namaBulanStr.slice(1);
              await sock.sendMessage(m.chat, { 
                  image: { url: outputPath }, 
                  caption: `📅 *CALENDAR ${namaBulanProper.toUpperCase()} 2026*\n\nYe hai Calendar ke liye mahina ${namaBulanProper} saal 2026 jo dilengkapi ke sath list din Holiday.`
              }, { quoted: m });
          }
  
          if (fs.existsSync(outputPath)) fs.unlinkSync(outputPath);
          await m.react('✅');
  
      } catch (error) {
          console.error(error);
          await m.react('❌');
          m.reply(`❌ *Nakaam Bana raha CALENDAR*\n\nSorry, System experiencing Issue waqt trying bana raha tasveer Calendar. Meherbani kar ke dobara koshish karein baad mein.`);
      }
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
