// cr: Abdul MD
// fun/moveon — ek file: metadata + code feature (gabungan se engine7/plugins/fun/moveon.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "moveon",
  "command": [
    "moveon"
  ],
  "category": "fun",
  "desc": "Abdul MD Feature",
  "usage": "",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "cooldown": 3,
  "energi": 1,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/fun").split('\\').join('/')
module.exports = __hm.plugin("fun/moveon", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/moveon.js'
  const __hmExports = {};
  const FEATURE_CREDIT = "Feature By: Abdul MD\nFeature SC Bot Abdul MD 👑";
  
  
  /*
 
 # Feature : Gatau
 # Type : Plugins ESM
 # Created by : https://whatsapp.com/channel/0029Vb7JOvhEwEjnQgO8Ui3d
  # Api : Local Logic
  
     ⚠️ _Note_ ⚠️
  
  */
  
  const pluginConfig = {
    name: "moveon",
    alias: [],
    category: "fun",
    description: "Abdul MD Feature",
    usage: "",
    example: "",
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 3,
    energi: 1,
    isEnabled: true,
  };
  
  async function handler(m, { sock }) {
      const conn = sock;
    const alasanGagal = [
      "*Error: Masih menyimpan fotonya di galeri*",
      "*Error: Abhi bhi pasand stalking story- har night*",
      "*Error: File Heart ho raha used ki taraf se Process doosra: 'yaad aati hai.exe'*",
      "*Error: Failed! Delete nahi ho saka kyunki Memory bohot zyada mein*",
      "*Error: System mendeteksi denyut Heart increased waqt dekh raha hai namanya*",
      "*Error: Module 'ikhlas.wagera' abhi nahi Installed*",
      "*Error: Abhi bhi umeed hai baghair sadar*",
      "*Error: Abhi bhi yaad tamam Password wo*",
      "*Error: Process move on terhenti, kyunki Song 'Memory Sweet.mp3' played wapas*",
      "*Error: Chat terakhir belum dihapus, masih dibaca berulang-ulang*"
    ]
  
    const teks = [
      "⏳ *Menjalankan perintah: moveon.exe*",
      "⌛ Mengakses direktori Memory...",
      "⌛ Find kiya 1.042 file Related: Ex.jpg, tawa.mp3, chat_kita.txt, Hug aakhri.mp4",
      "⌛ Delete kar raha hai file: Ex.jpg",
      "⌛ Delete kar raha hai file: tawa.mp3",
      "⌛ Delete kar raha hai file: chat_kita.txt",
      "⌛ Delete kar raha hai file: Hug aakhri.mp4",
      "⌛ Cleaning folder: /hati/Memory/spesial",
      "⌛ Delete kar raha hai log malam_nangis.log",
      "⌛ Delete kar raha hai config: Hope.yaml",
      "⌛ Disabling module: berharap_lagi.wagera",
      "⌛ Close kar raha hai port luka_terbuka 4040",
      "⌛ Mencabut Permission Access Memory emosional",
      "⌛ Restart System Feeling...",
      "⌛ Verifikasi status...",
      "❌ *Gagal*"
    ]
  
    for (let i = 0; i < teks.length; i++) {
      setTimeout(() => {
        conn.sendMessage(m.chat, { text: teks[i] }, { quoted: m })
      }, i * 1600)
    }
  
    
    setTimeout(() => {
      let alasan = alasanGagal[Math.floor(Math.random() * alasanGagal.length)]
      conn.sendMessage(m.chat, { text: alasan }, { quoted: m })
    }, teks.length * 1600)
  }
  
  
  
  Object.defineProperty(__hmExports, "FEATURE_CREDIT", { enumerable: true, get: () => FEATURE_CREDIT });
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
