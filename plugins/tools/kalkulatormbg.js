// cr: Abdul MD
// tools/kalkulatormbg — ek file: metadata + code feature (gabungan se engine3/plugins/tools/kalkulatormbg.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "kalkulatormbg",
  "command": [
    "kalkulatormbg",
    "kkmbg"
  ],
  "category": "tools",
  "desc": "Calculate karein Duration aur comparison dana Eat Bergizi Free (MBG)",
  "usage": ".kkmbg <jumlah_uang>",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 5,
  "energi": 1,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/tools").split('\\').join('/')
module.exports = __hm.plugin("tools/kalkulatormbg", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/kalkulatormbg.js'
  const __hmExports = {};
  const pluginConfig = {
    name: "kalkulatormbg",
    alias: ["kkmbg"],
    category: "tools",
    description: "Calculate karein Duration aur comparison dana Eat Bergizi Free (MBG)",
    usage: ".kkmbg <jumlah_uang>",
    example: ".kkmbg 1000000000",
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 5,
    energi: 1,
    isEnabled: true,
  };
  
  function hitungMBG(uang) {
    const pengeluaranPerHari = 319600000000;
    const hargaPorsi = 15000;
  
    const hariFloat = uang / pengeluaranPerHari;
  
    const tahun = Math.floor(hariFloat / 365);
    const bulan = Math.floor((hariFloat % 365) / 30);
    const hari = Math.floor(hariFloat % 30);
  
    const jam = Math.floor((hariFloat % 1) * 24);
    const menit = Math.floor(((hariFloat * 24) % 1) * 60);
    const detik = (((hariFloat * 24 * 60) % 1) * 60);
  
    const porsi = Math.floor(uang / hargaPorsi);
  
    const umrDKI = 5400000;
    const umrJateng = 2040000;
    const guruHonorer = 300000;
  
    const persenDKI = ((uang / umrDKI) * 100).toFixed(1);
    const persenJateng = ((uang / umrJateng) * 100).toFixed(1);
    const kaliGuru = (uang / guruHonorer).toFixed(1);
  
    const pemain = [
      { nama: "Cristiano Ronaldo (Al Nassr)", gaji: 4500000000000 },
      { nama: "Lionel Messi (Inter Miami)", gaji: 2100000000000 },
      { nama: "Karim Benzema (Al-Ittihad)", gaji: 1700000000000 },
      { nama: "Kylian Mbappé (Real Madrid)", gaji: 1500000000000 },
      { nama: "Erling Haaland (Man City)", gaji: 1300000000000 },
      { nama: "Vinícius Jr. (Real Madrid)", gaji: 960000000000 },
      { nama: "Mohamed Galat (Liverpool)", gaji: 880000000000 },
      { nama: "Sadio Mané (Al Nassr)", gaji: 864000000000 },
      { nama: "Jude Bellingham (Real Madrid)", gaji: 704000000000 },
      { nama: "Lamine Yamal (Barcelona)", gaji: 688000000000 }
    ];
  
    const perbandinganPemain = pemain.map(p => {
      const persen = ((uang / p.gaji) * 100);
      return {
        nama: p.nama,
        gaji: p.gaji,
        persen: persen < 0.0001 ? "0%" : persen.toFixed(4) + "%"
      };
    });
  
    return {
      durasi: {
        tahun,
        bulan,
        hari,
        jam,
        menit,
        detik: detik.toFixed(2)
      },
      pengeluaran: pengeluaranPerHari,
      porsi,
      gajiIndonesia: {
        dki: persenDKI + "%",
        jateng: persenJateng + "%",
        guru: kaliGuru + "x"
      },
      pemain: perbandinganPemain
    };
  }
  
  function formatRupiah(angka) {
    const formatted = angka.toLocaleString('id-ID');
    return angka < 1000 ? `${formatted} Silver` : `Rp ${formatted}`;
  }
  
  async function handler(m, { args }) {
    if (!args[0]) {
      let txt = `🧮 *KALKULATOR MBG (Eat Bergizi Free)* 🧮\n\n`;
      txt += `Salam bhai! Penasaran kitna purana paise aap sakta hai nyuplai Program Eat Bergizi Free se-Indonesia?\n\n`;
      txt += `*Method Istemal karein:*\n`;
      txt += `👉 \`${m.prefix}kkmbg <nominal paise>\`\n\n`;
      txt += `*Contoh:*\n`;
      txt += `\`${m.prefix}kkmbg 1000000000\``;
      return m.reply(txt);
    }
  
    await m.react("🧮");
  
    try {
      const uang = Number(args[0].replace(/[^0-9]/g, ''));
      if (isNaN(uang) || uang <= 0) {
        return m.reply("❌ Bhai, tolong masukin number paise jo valid ya! (Sirf number sirf, Example 500000)");
      }
  
      const data = hitungMBG(uang);
  
      let contentTxt = `💰 *Dana :* ${formatRupiah(uang)}\n\n`;
      contentTxt += `⏳ *Duration MBG:*\n`;
      contentTxt += `${data.durasi.tahun} Saal, ${data.durasi.bulan} Mahina, ${data.durasi.hari} Din\n`;
      contentTxt += `${data.durasi.jam} Ghanta, ${data.durasi.menit} Minute, ${data.durasi.detik} Second\n`;
      contentTxt += `_(Ki bunyad par pengeluaran ~Rp ${(data.pengeluaran / 1000000000).toFixed(1)} Miliar/din)_\n\n`;
      
      contentTxt += `🍱 *Setara Porsi Eat:*\n`;
      contentTxt += `${data.porsi.toLocaleString('id-ID')} porsi (@ Rp 15.000/porsi)\n\n`;
  
      contentTxt += `📊 *Comparison Salary Indonesia:*\n`;
      contentTxt += `🏢 UMR DKI Jakarta (Rp 5,4 Jt/mahina): ${data.gajiIndonesia.dki}\n`;
      contentTxt += `🏭 UMR Jawa Middle (Rp 2,04 Jt/mahina): ${data.gajiIndonesia.jateng}\n`;
      contentTxt += `👨‍🏫 Salary Teacher Honorer (Rp 300rb/mahina): ${data.gajiIndonesia.guru}\n\n`;
  
      contentTxt += `⚽ *Comparison Salary Pesepakbola:*\n`;
      for (let p of data.pemain) {
        contentTxt += `🏆 ${p.nama}\n`;
        contentTxt += `💵 ${formatRupiah(p.gaji)}/tahun\n`;
        contentTxt += `📈 Percentage: ${p.persen}\n\n`;
      }
  
      let txt = `🍽️ *Nateeja CALCULATE KAREIN KALKULATOR MBG* 🍽️\n\n`;
      txt += contentTxt.trim().split("\n").map(line => line.trim() ? `${line}` : ``).join("\n");
  
      await m.reply(txt);
      await m.react("✅");
    } catch (e) { globalThis.__haimiyaCatch?.(e);
      m.reply(`❌ Sorry bhai, koi error aa gaya hai waqt calculating! 😭\nError: ${e.message}`);
    }
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
