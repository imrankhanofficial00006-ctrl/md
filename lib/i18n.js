// lib/i18n.js — English output layer (Indonesian -> English).
// Every outgoing message passes through sock.sendMessage; this layer translates the user-visible fields
// (text, caption, footer, button labels, list rows ...) while leaving commands, URLs, @mentions, numbers,
// emoji, box-drawing characters and WhatsApp markup (*bold* _italic_ ~strike~ `code`) untouched.
//
// Order of lookup per text fragment:  dictionary (lib/i18n-dict.js)  ->  cache (database/i18n-cache.json)
//                                     ->  remote translator (Google gtx, fallback bing-translate-api)
// Remote results are cached forever, so each unique sentence is translated only once.
// If the remote translator is slow or down, the original text is sent immediately and the cache is filled
// in the background, so the NEXT time the message appears it is already English. Messages are never blocked.
//
// Switch off:  global.lang = 'id'  in settings.js  (default 'en').
'use strict'

const fs = require('fs')
const path = require('path')
const DICT = require('./i18n-dict')

const CACHE_FILE = path.join(__dirname, '..', 'database', 'i18n-cache.json')
const MAX_CACHE = 30000
const DEFAULT_BUDGET_MS = 500 // max extra delay a message may wait for translation
const CONCURRENCY = 32
const CHUNK = 400

// ---------------------------------------------------------------- cache
const cache = new Map()
try {
  const o = JSON.parse(fs.readFileSync(CACHE_FILE, 'utf8'))
  for (const [k, v] of Object.entries(o)) if (typeof v === 'string') cache.set(k, v)
} catch {}

let saveTimer = null
function scheduleSave() {
  if (saveTimer) return
  saveTimer = setTimeout(() => {
    saveTimer = null
    try {
      while (cache.size > MAX_CACHE) cache.delete(cache.keys().next().value)
      fs.mkdirSync(path.dirname(CACHE_FILE), { recursive: true })
      fs.writeFileSync(CACHE_FILE, JSON.stringify(Object.fromEntries(cache)))
    } catch {}
  }, 5000)
  if (saveTimer.unref) saveTimer.unref()
}

const enabled = () => String(global.lang || 'ur').toLowerCase() !== 'off'

// ---------------------------------------------------------------- language heuristic
// A fragment is only sent to the translator when it contains at least one Indonesian marker word and
// no more English markers than Indonesian ones. This keeps names, English text and bare commands intact.
const ID_WORDS = new Set(
  ('yang dan di ke dari untuk dengan ini itu atau tidak bisa akan sudah belum ada adalah pada dalam kamu aku saya kita ' +
    'mereka anda jangan harap silakan silahkan mohon coba gagal berhasil tunggu sebentar fitur perintah grup hanya cuma ' +
    'sedang lagi juga lebih sangat sekali banget dong deh nih kok sih ya nya gak nggak ga tak bukan masih telah oleh agar ' +
    'supaya karena jika kalau bila saat ketika setelah sebelum cek kirim balas pesan nomor nama pengguna sandi buat bikin ' +
    'pakai gunakan menggunakan contoh cara daftar hapus tambah ubah ganti pilih lihat tampilkan tampil lagu gambar foto ' +
    'judul tautan harus perlu dapat mau ingin lalu terus dulu semua setiap tiap satu dua tiga berikut berikan beri kasih ' +
    'statistik bantuan kategori pengaturan informasi selamat datang pagi siang sore malam terima kasih maaf mohon ' +
    'sini sana mana siapa kapan kenapa bagaimana apa apakah gimana udah dah sudah lah kah punya milik jadi menjadi ' +
    'tunggu menunggu mengunduh mencari membuat mengirim memproses menyiapkan menghitung ditemukan dikirim dibuat ' +
    'digunakan dipakai diubah dihapus ditambah dikeluarkan diaktifkan dinonaktifkan aktifkan nonaktifkan hidupkan ' +
    'matikan sebagai antara tentang seputar kumpulan seru sekarang nanti besok kemarin hari ini jam menit detik ' +
    'bulan tahun orang teman grup anggota pemilik saldo uang peringkat batas habis dulu aja saja doang kok').split(/\s+/)
)
const EN_WORDS = new Set(
  ('the and is are was were you your this that with for from not can will has have be to of in on it as at by or an if ' +
    'please use try example usage failed success sorry error command group only owner admin your yours our their what ' +
    'when where which who how why enter send reply type name number message').split(/\s+/)
)

function looksIndonesian(s) {
  const words = s.toLowerCase().match(/[\p{L}']+/gu)
  if (!words) return false
  let id = 0
  let en = 0
  for (const w of words) {
    if (ID_WORDS.has(w)) id++
    else if (EN_WORDS.has(w)) en++
  }
  return id > 0 && id >= en
}

// ---------------------------------------------------------------- protected-token segmentation
const PROTECT = new RegExp(
  [
    '```[\\s\\S]*?```', // code blocks
    '`[^`\\n]*`', // inline code
    'https?:\\/\\/\\S+',
    'www\\.\\S+',
    '[\\w.+-]+@[\\w-]+\\.[\\w.-]+', // e-mail
    '@\\d{5,}', // mentions by number
    '@[\\w.]+',
    '(?<![\\p{L}\\p{N}])[.!#\\/][a-z][\\w-]*', // commands: .play  /start  #tag
    '\\d[\\d.,:\\/%-]*\\w*', // numbers, times, sizes
    '[\\p{Extended_Pictographic}\\u200d\\ufe0f\\u20e3]+', // emoji
    '[*_~]+', // WhatsApp markup
    '\\n',
    '[│┃║╭╮╰╯┌┐└┘├┤┬┴┼─━═▬▰▱•▪▫◦➤➜»«→←↑↓✦✧❖⋆|<>\\[\\]{}=+\\\\]+' // frames / separators
  ].join('|'),
  'gu'
)

function segment(str) {
  const out = []
  let last = 0
  str.replace(PROTECT, (m, off) => {
    if (off > last) out.push({ t: str.slice(last, off), x: true })
    out.push({ t: m, x: false })
    last = off + m.length
    return m
  })
  if (last < str.length) out.push({ t: str.slice(last), x: true })
  return out
}

// ---------------------------------------------------------------- remote translators
let axios = null
try { axios = require('axios') } catch {}
let remoteImpl = null // test hook
let downUntil = 0
let fails = 0


const RU_WORD_MAP = {"yang": "jo", "tidak": "nahi", "bukan": "nahi", "belum": "abhi nahi", "sudah": "ho chuka", "udah": "ho chuka", "telah": "ho chuka", "sedang": "ho raha", "akan": "hoga", "bisa": "sakta", "dapat": "sakta", "harus": "zaroori", "wajib": "mandatory", "perlu": "zaroorat", "boleh": "ijazat", "jangan": "mat", "silakan": "please", "silahkan": "please", "mohon": "please", "harap": "please", "untuk": "ke liye", "dengan": "ke sath", "dari": "se", "pada": "par", "dalam": "mein", "didalam": "andar", "diluar": "bahar", "diatas": "upar", "dibawah": "neeche", "disini": "yahan", "disana": "wahan", "dimana": "kahan", "kemana": "kahan", "darimana": "kahan se", "disaat": "jab", "oleh": "ki taraf se", "kepada": "ko", "terhadap": "Towards", "tentang": "ke bare mein", "mengenai": "ke bare mein", "seputar": "ke bare mein", "antara": "darmiyan", "diantara": "darmiyan", "selama": "dauran", "sebelum": "pehle", "sesudah": "baad", "setelah": "ke baad", "hingga": "tak", "sampai": "pahunch gaya", "sejak": "jab se", "menuju": "ki taraf", "melalui": "ke zariye", "melewati": "guzar kar", "lewat": "ke zariye", "tanpa": "baghair", "kecuali": "siwaye", "selain": "is ke ilawa", "seperti": "jaise", "bagaikan": "jaise", "ibarat": "jaise", "sebagai": "ke taur par", "sesuai": "ke mutabiq", "menurut": "ke mutabiq", "berdasarkan": "ki bunyad par", "demi": "ke liye", "bagi": "ke liye", "buat": "ke liye", "dan": "aur", "atau": "ya", "tapi": "lekin", "tetapi": "lekin", "namun": "lekin", "melainkan": "balke", "sedangkan": "jabke", "padahal": "halanke", "karena": "kyunki", "karna": "kyunki", "sebab": "wajah", "akibat": "nateeja", "sehingga": "is liye", "maka": "toh", "jika": "agar", "kalau": "agar", "kalo": "agar", "apabila": "agar", "jikalau": "agar", "andaikan": "agar", "seandainya": "agar", "meskipun": "agarche", "walaupun": "agarche", "walau": "agarche", "meski": "agarche", "biarpun": "agarche", "supaya": "taake", "lalu": "phir", "kemudian": "phir", "serta": "aur", "maupun": "ya", "bahwa": "ke", "ketika": "jab", "sewaktu": "jab", "tatkala": "jab", "saat": "waqt", "sementara": "temporary", "sambil": "sath sath", "seraya": "sath sath", "ini": "ye", "itu": "wo", "tersebut": "wo", "begini": "aise", "begitu": "waise", "demikian": "is tarah", "kamu": "aap", "anda": "aap", "kalian": "aap sab", "aku": "main", "kita": "hum", "kami": "hum", "mereka": "wo log", "beliau": "wo", "dirinya": "khud", "dirimu": "khud", "diriku": "khud", "sendiri": "khud", "sendirian": "akela", "seseorang": "koi shakhs", "sesuatu": "koi cheez", "siapapun": "koi bhi", "apapun": "kuch bhi", "dimanapun": "kahin bhi", "kapanpun": "kabhi bhi", "bagaimanapun": "kisi bhi tarah", "semua": "tamam", "semuanya": "sab kuch", "seluruh": "poora", "segala": "tamam", "setiap": "har", "tiap": "har", "beberapa": "kuch", "sebagian": "kuch hissa", "banyak": "bohot", "sedikit": "thora", "kurang": "kam", "lebih": "zyada", "terlalu": "bohot zyada", "sangat": "bohot", "amat": "bohot", "banget": "bohot", "sekali": "bohot", "paling": "sab se", "cukup": "kaafi", "hanya": "sirf", "cuma": "sirf", "cuman": "sirf", "saja": "sirf", "doang": "sirf", "juga": "bhi", "pula": "bhi", "lagipula": "aur phir", "malah": "balke", "bahkan": "yahan tak ke", "lagi": "dobara", "masih": "abhi bhi", "tetap": "Fixed", "selalu": "hamesha", "senantiasa": "hamesha", "sering": "aksar", "kerap": "aksar", "kadang": "kabhi kabhi", "jarang": "kam hi", "pernah": "kabhi", "biasa": "normal", "biasanya": "aam taur par", "umumnya": "aam taur par", "khusus": "sirf", "khususnya": "khaas taur par", "tertentu": "khaas", "sebenarnya": "asal mein", "sebenernya": "asal mein", "memang": "waqai", "emang": "waqai", "pasti": "zaroor", "tentu": "zaroor", "tentunya": "zaroor", "mungkin": "shayad", "barangkali": "shayad", "sepertinya": "lagta hai", "kayaknya": "lagta hai", "rasanya": "lagta hai", "hampir": "taqreeban", "nyaris": "taqreeban", "sekitar": "taqreeban", "segera": "foran", "langsung": "seedha", "terus": "lagatar", "dulu": "pehle", "dahulu": "pehle", "nanti": "baad mein", "nantinya": "baad mein", "sekarang": "abhi", "kini": "abhi", "tadi": "abhi thori der pehle", "barusan": "abhi", "besok": "kal", "lusa": "parson", "kemarin": "guzra kal", "apa": "kya", "apakah": "kya", "siapa": "kaun", "siapakah": "kaun hai", "kapan": "kab", "kapankah": "kab", "kenapa": "kyun", "mengapa": "kyun", "bagaimana": "kaise", "gimana": "kaise", "berapa": "kitna", "berapakah": "kitna", "mana": "kahan", "manakah": "kaunsa", "adalah": "hai", "ialah": "hai", "merupakan": "hai", "yaitu": "yani", "yakni": "yani", "ada": "maujood hai", "adanya": "maujoodgi", "berada": "maujood hai", "terdapat": "Available", "tersedia": "Available", "jadi": "toh", "menjadi": "ban gaya", "dijadikan": "banaya gaya", "terjadi": "Occurred", "punya": "ke paas hai", "mempunyai": "rakhta hai", "memiliki": "rakhta hai", "milik": "ka", "lain": "doosra", "lainnya": "baqi", "berbeda": "different", "beda": "farq", "serupa": "milta julta", "mirip": "milta julta", "saling": "aapas mein", "bersama": "saath", "secara": "taur par", "sebuah": "ek", "seorang": "ek", "seekor": "ek", "suatu": "ek", "satu": "ek", "tiga": "teen", "empat": "char", "lima": "panch", "enam": "chay", "tujuh": "saat", "delapan": "aath", "sembilan": "nau", "sepuluh": "das", "sebelas": "gyarah", "seratus": "sau", "seribu": "hazar", "juta": "million", "ribu": "thousand", "ratus": "hundred", "puluh": "tens", "pertama": "pehla", "kedua": "doosra", "ketiga": "teesra", "keempat": "chautha", "kelima": "panchwa", "terakhir": "aakhri", "berikut": "ye", "berikutnya": "Next", "sebelumnya": "Previous", "selanjutnya": "Next", "akhirnya": "aakhirkar", "awalnya": "shuru mein", "awal": "start", "akhir": "end", "gak": "nahi", "nggak": "nahi", "ngga": "nahi", "enggak": "nahi", "kagak": "nahi", "ndak": "nahi", "tak": "nahi", "bener": "sahi", "beneran": "waqai", "pake": "use", "bikin": "banayein", "kasih": "dein", "ngasih": "dein", "bilang": "kaha", "ngomong": "baat karein", "ngobrol": "chat karein", "nonton": "dekhein", "liat": "dekhein", "denger": "sunein", "nyari": "search karein", "dapet": "mila", "nyerah": "Surrender", "ketemu": "mila", "kesel": "naraz", "seneng": "khush", "capek": "thak gaya", "cape": "thak gaya", "cepet": "jaldi", "gede": "bada", "keren": "awesome", "kece": "cool", "gokil": "crazy", "mantap": "zabardast", "mantul": "zabardast", "parah": "bohot bura", "gampang": "asaan", "susah": "mushkil", "ribet": "mushkil", "seru": "mazedar", "asik": "mazedar", "asyik": "mazedar", "bosen": "bore", "bosan": "bore", "males": "susti", "malas": "sust", "gabut": "free", "kepo": "curious", "baper": "emotional", "galau": "udas", "santuy": "chill", "santai": "chill", "kocak": "funny", "ngakak": "hansi aa gayi", "wkwk": "haha", "wkwkwk": "hahaha", "nih": "ye", "tuh": "wo", "deh": "", "dong": "", "kok": "kyun", "sih": "", "kan": "na", "aja": "sirf", "dll": "wagera", "dsb": "wagera", "misal": "Example", "misalnya": "for Example", "contoh": "example", "contohnya": "for Example", "fitur": "Feature", "perintah": "Command", "grup": "Group", "saluran": "Channel", "pesan": "Message", "teks": "Text", "tulisan": "Text", "gambar": "Image", "foto": "Photo", "stiker": "Sticker", "suara": "Voice", "lagu": "Song", "musik": "Music", "tautan": "Link", "alamat": "Address", "nomor": "Number", "nama": "Name", "judul": "Title", "deskripsi": "Description", "keterangan": "Details", "penjelasan": "Explanation", "catatan": "Note", "bantuan": "Help", "panduan": "Guide", "petunjuk": "Hint", "pengaturan": "Settings", "konfigurasi": "Config", "daftar": "list", "pilihan": "Options", "opsi": "Option", "tombol": "Button", "kartu": "Card", "tampilan": "Display", "halaman": "Page", "bagian": "part", "baris": "Row", "kolom": "Column", "kotak": "Box", "papan": "Board", "layar": "Screen", "jendela": "Window", "berkas": "File", "dokumen": "Document", "arsip": "Archive", "cadangan": "Reserve", "riwayat": "History", "statistik": "Stats", "informasi": "Info", "notifikasi": "Notification", "pemberitahuan": "Notice", "peringatan": "Warning", "perhatian": "Attention", "pengumuman": "Announcement", "laporan": "Report", "permintaan": "Request", "respons": "Response", "balasan": "Reply", "komentar": "Comment", "ulasan": "Review", "peringkat": "Rank", "posisi": "Position", "tingkat": "level", "kategori": "Category", "jenis": "Type", "tipe": "Type", "macam": "Type", "bentuk": "Shape", "tema": "Theme", "warna": "Color", "ukuran": "Size", "panjang": "lamba", "lebar": "chauda", "tinggi": "ooncha", "berat": "bhaari", "jarak": "Distance", "kecepatan": "Speed", "durasi": "Duration", "waktu": "Time", "jadwal": "Schedule", "kalender": "Calendar", "tanggal": "Date", "hari": "Day", "harian": "Daily", "minggu": "Week", "mingguan": "Weekly", "bulan": "Month", "bulanan": "Monthly", "tahun": "Year", "tahunan": "Yearly", "menit": "minute", "detik": "second", "pagi": "morning", "siang": "afternoon", "sore": "evening", "malam": "night", "subuh": "Fajr", "dzuhur": "Zuhr", "ashar": "Asr", "maghrib": "Maghrib", "isya": "Isha", "senin": "Monday", "selasa": "Tuesday", "rabu": "Wednesday", "kamis": "Thursday", "jumat": "Friday", "sabtu": "Saturday", "januari": "January", "februari": "February", "maret": "March", "mei": "May", "juni": "June", "juli": "July", "agustus": "August", "oktober": "October", "desember": "December", "pengguna": "User", "anggota": "Member", "pemilik": "Owner", "pembuat": "Creator", "pengembang": "Developer", "asisten": "Assistant", "peserta": "Participant", "pemain": "Player", "pemenang": "Winner", "juara": "Champion", "lawan": "Opponent", "musuh": "Enemy", "sekutu": "Ally", "karakter": "Character", "tokoh": "Character", "peran": "Role", "akun": "Account", "profil": "Profile", "identitas": "Identity", "sandi": "Password", "kunci": "lock", "kode": "Code", "akses": "Access", "izin": "Permission", "sesi": "Session", "koneksi": "Connection", "jaringan": "network", "sumber": "Source", "tujuan": "Destination", "lokasi": "Location", "tempat": "Place", "wilayah": "Region", "daerah": "Area", "provinsi": "Province", "kabupaten": "District", "kota": "City", "desa": "Village", "negara": "Country", "dunia": "World", "bahasa": "Language", "versi": "Version", "terbaru": "Latest", "pembaruan": "Update", "sistem": "System", "mesin": "Engine", "perangkat": "Device", "aplikasi": "App", "program": "Program", "skrip": "Script", "modul": "Module", "paket": "Package", "ruang": "Space", "penyimpanan": "Storage", "memori": "Memory", "proses": "Process", "konversi": "Convert", "otomatis": "Automatic", "bawaan": "Default", "tambahan": "Extra", "utama": "main", "dasar": "Basic", "standar": "Standard", "lengkap": "Complete", "ringkas": "Compact", "sederhana": "simple", "pribadi": "Private", "publik": "Public", "umum": "General", "rahasia": "secret", "resmi": "Official", "palsu": "Fake", "acak": "Random", "aktif": "Active", "nonaktif": "Inactive", "berhasil": "Success", "sukses": "Success", "gagal": "Failed", "kesalahan": "Error", "galat": "Error", "masalah": "Issue", "gangguan": "Issue", "hasil": "Result", "keluaran": "Output", "masukan": "feedback", "nilai": "score", "angka": "Number", "huruf": "Letter", "kata": "Word", "kalimat": "Sentence", "paragraf": "Paragraph", "isi": "fill karein", "konten": "Content", "jumlah": "Amount", "sisa": "Remaining", "batas": "Limit", "maksimal": "Max", "maksimum": "Max", "maks": "Max", "minimal": "Min", "minimum": "Min", "persen": "percent", "tingkatan": "Tier", "langkah": "step", "tahap": "Stage", "giliran": "Turn", "ronde": "Round", "babak": "Round", "skor": "Score", "poin": "Points", "bintang": "Star", "lencana": "Badge", "medali": "Medal", "piala": "Trophy", "hadiah": "Reward", "taruhan": "Bet", "undian": "Lucky Draw", "lotre": "Lottery", "kuis": "Quiz", "soal": "Question", "pertanyaan": "Question", "jawaban": "Answer", "tanya": "Ask", "alasan": "Reason", "syarat": "Requirement", "aturan": "Rules", "peraturan": "Rules", "larangan": "Ban", "hukuman": "Penalty", "denda": "Fine", "biaya": "Fee", "harga": "Price", "diskon": "Discount", "potongan": "piece", "saldo": "Balance", "uang": "Money", "koin": "Coins", "duit": "Money", "modal": "Capital", "laba": "Profit", "untung": "Profit", "rugi": "Loss", "hutang": "Debt", "utang": "Debt", "pinjaman": "Loan", "tagihan": "Bill", "faktur": "Invoice", "struk": "Receipt", "transaksi": "Transaction", "pembayaran": "Payment", "pesanan": "Order", "produk": "Product", "barang": "Item", "dagangan": "Goods", "stok": "Stock", "toko": "Shop", "warung": "Shop", "pasar": "Market", "lelang": "Auction", "sewa": "Rent", "donasi": "Donate", "gratis": "Free", "berbayar": "Paid", "murah": "Cheap", "mahal": "Expensive", "kaya": "Rich", "miskin": "Poor", "metode": "Method", "cara": "Method", "penggunaan": "Usage", "efek": "Effect", "aksi": "Action", "reaksi": "Reaction", "kondisi": "Condition", "keadaan": "Condition", "energi": "Energy", "stamina": "Stamina", "nyawa": "Lives", "darah": "HP", "kekuatan": "Power", "serangan": "attack", "pertahanan": "Defense", "keberuntungan": "Luck", "pengalaman": "EXP", "kemampuan": "Skill", "keahlian": "Skill", "senjata": "Weapon", "pedang": "Sword", "panah": "Bow", "perisai": "Shield", "baju": "Clothes", "pakaian": "Clothes", "celana": "Pants", "sepatu": "Shoes", "topi": "Hat", "cincin": "Ring", "kalung": "Necklace", "perhiasan": "Jewelry", "ramuan": "Potion", "obat": "Medicine", "racun": "Poison", "kutukan": "Curse", "berkah": "Blessing", "sihir": "Magic", "misi": "Mission", "tugas": "Task", "pekerjaan": "Job", "kerja": "Work", "profesi": "Profession", "gaji": "Salary", "penghasilan": "Income", "permainan": "Game", "pertandingan": "Match", "pertarungan": "Battle", "perang": "War", "serbuan": "Raid", "petualangan": "Adventure", "ekspedisi": "Expedition", "perjalanan": "Journey", "peta": "Map", "menara": "Tower", "kastil": "Castle", "benteng": "Fortress", "kerajaan": "Kingdom", "hutan": "Forest", "gua": "Cave", "gunung": "Mountain", "bukit": "Hill", "lembah": "Valley", "sungai": "River", "danau": "Lake", "laut": "Sea", "samudra": "Ocean", "pantai": "Beach", "pulau": "Island", "gurun": "Desert", "langit": "Sky", "awan": "Cloud", "hujan": "Rain", "salju": "Snow", "badai": "Storm", "petir": "Lightning", "angin": "Wind", "cuaca": "Weather", "musim": "Season", "matahari": "Sun", "bumi": "Earth", "tanah": "Soil", "batu": "Stone", "pasir": "Sand", "kayu": "Wood", "besi": "Iron", "baja": "Steel", "perak": "Silver", "emas": "Gold", "berlian": "Diamond", "permata": "Gem", "kristal": "Crystal", "mutiara": "Pearl", "batubara": "Coal", "tembaga": "Copper", "perunggu": "Bronze", "logam": "Metal", "kaca": "Glass", "kertas": "Paper", "kain": "Cloth", "kulit": "Leather", "plastik": "Plastic", "karet": "Rubber", "bahan": "Material", "alat": "Tool", "peralatan": "Equipment", "perlengkapan": "Supplies", "gudang": "Storage", "tas": "Bag", "ransel": "Backpack", "karung": "Sack", "peti": "Chest", "harta": "Treasure", "harta karun": "Treasure", "catur": "Chess", "bidak": "Piece", "dadu": "Dice", "monopoli": "Monopoly", "domino": "Domino", "pancing": "Fishing Rod", "umpan": "Bait", "kebun": "Garden", "ladang": "Farm", "sawah": "Rice Field", "benih": "Seed", "bibit": "Seedling", "biji": "Seed", "pupuk": "Fertilizer", "panen": "Harvest", "pohon": "Tree", "bunga": "Flower", "daun": "Leaf", "akar": "Root", "buah": "Fruit", "sayur": "Vegetable", "rumput": "Grass", "tanaman": "Plant", "tumbuhan": "Plant", "hewan": "Animal", "binatang": "Animal", "peliharaan": "Pet", "ternak": "Livestock", "kucing": "Cat", "anjing": "Dog", "burung": "Bird", "ayam": "Chicken", "bebek": "Duck", "ikan": "Fish", "sapi": "Cow", "kambing": "Goat", "domba": "Sheep", "kuda": "Horse", "babi": "Pig", "kelinci": "Rabbit", "tikus": "Mouse", "monyet": "Monkey", "gajah": "Elephant", "singa": "Lion", "harimau": "Tiger", "macan": "Tiger", "serigala": "Wolf", "rubah": "Fox", "beruang": "Bear", "buaya": "Crocodile", "ular": "Snake", "katak": "Frog", "kodok": "Frog", "penyu": "Turtle", "kepiting": "Crab", "udang": "Shrimp", "cumi": "Squid", "gurita": "Octopus", "kerang": "Shell", "hiu": "Shark", "paus": "Whale", "semut": "Ant", "lebah": "Bee", "nyamuk": "Mosquito", "lalat": "Fly", "kecoa": "Cockroach", "belalang": "Grasshopper", "cacing": "Worm", "naga": "Dragon", "kerbau": "Buffalo", "rusa": "Deer", "jerapah": "Giraffe", "badak": "Rhino", "unta": "Camel", "elang": "Eagle", "merpati": "Pigeon", "gagak": "Crow", "angsa": "Swan", "makanan": "Food", "minuman": "Drink", "nasi": "Rice", "roti": "Bread", "daging": "Meat", "telur": "Egg", "susu": "Milk", "keju": "Cheese", "mentega": "Butter", "tepung": "Flour", "gula": "Sugar", "garam": "Salt", "madu": "Honey", "kopi": "Coffee", "teh": "Tea", "kue": "Cake", "permen": "Candy", "coklat": "Brown", "cokelat": "Chocolate", "kacang": "Nut", "jagung": "Corn", "kentang": "Potato", "wortel": "Carrot", "tomat": "Tomato", "bawang": "Onion", "cabai": "Chili", "cabe": "Chili", "pisang": "Banana", "apel": "Apple", "jeruk": "Orange", "mangga": "Mango", "anggur": "Grape", "semangka": "Watermelon", "melon": "Melon", "pepaya": "Papaya", "nanas": "Pineapple", "kelapa": "Coconut", "stroberi": "Strawberry", "durian": "Durian", "alpukat": "Avocado", "jambu": "Guava", "bubur": "Porridge", "bakso": "Meatball", "sate": "Satay", "goreng": "Fried", "bakar": "Grilled", "rebus": "Boiled", "panggang": "Roasted", "pedas": "Spicy", "manis": "Sweet", "asin": "Salty", "asam": "Sour", "pahit": "Bitter", "enak": "Tasty", "lezat": "Delicious", "segar": "fresh", "lapar": "Bhook lagi hai", "haus": "Pyaas lagi hai", "kenyang": "Pait bhar gaya", "resep": "Recipe", "ketik": "type karein", "mengetik": "typing kar rahe hain", "kirim": "send karein", "mengirim": "send kar raha hai", "mengirimkan": "send kar raha hai", "dikirim": "sent", "terkirim": "Sent", "balas": "reply karein", "membalas": "reply kar raha hai", "dibalas": "replied", "pilih": "select karein", "memilih": "select kar raha hai", "dipilih": "selected", "terpilih": "Selected", "cari": "search karein", "mencari": "search kar raha hai", "dicari": "searched", "temukan": "find karein", "menemukan": "find kiya", "ditemukan": "found", "lihat": "dekhein", "melihat": "dekh raha hai", "dilihat": "dekha gaya", "terlihat": "nazar aa raha hai", "tampil": "show", "tampilkan": "show karein", "menampilkan": "show kar raha hai", "ditampilkan": "show kiya gaya", "baca": "read karein", "membaca": "read kar raha hai", "dibaca": "read kiya gaya", "tulis": "likhein", "menulis": "likh raha hai", "ditulis": "likha gaya", "tertulis": "likha hua", "ubah": "change karein", "mengubah": "change kar raha hai", "diubah": "changed", "berubah": "changed", "perubahan": "Change", "ganti": "change karein", "mengganti": "change kar raha hai", "diganti": "replaced", "berganti": "change ho gaya", "hapus": "delete karein", "menghapus": "delete kar raha hai", "dihapus": "deleted", "terhapus": "Deleted", "tambah": "add karein", "tambahkan": "add karein", "menambah": "add kar raha hai", "menambahkan": "add kar raha hai", "ditambah": "added", "ditambahkan": "added", "bertambah": "badh gaya", "kurangi": "kam karein", "mengurangi": "kam kar raha hai", "dikurangi": "kam kiya gaya", "berkurang": "kam ho gaya", "membuat": "create kar raha hai", "dibuat": "created", "terbuat": "bana hua", "pembuatan": "Creation", "pakai": "use karein", "memakai": "use kar raha hai", "dipakai": "used", "terpakai": "used", "gunakan": "use karein", "menggunakan": "use kar raha hai", "digunakan": "used", "ambil": "lein", "mengambil": "fetch kar raha hai", "diambil": "taken", "terambil": "taken", "dapatkan": "hasil karein", "mendapat": "mila", "mendapatkan": "hasil kar raha hai", "didapat": "mila", "didapatkan": "mila", "simpan": "save karein", "menyimpan": "save kar raha hai", "disimpan": "saved", "tersimpan": "Saved", "muat": "load karein", "memuat": "loading", "dimuat": "loaded", "unduh": "download karein", "mengunduh": "downloading", "diunduh": "downloaded", "mendownload": "downloading", "didownload": "downloaded", "unggah": "upload karein", "mengunggah": "uploading", "diunggah": "uploaded", "salin": "copy karein", "menyalin": "copy kar raha hai", "disalin": "copied", "tempel": "paste karein", "menempel": "paste kar raha hai", "buka": "open karein", "membuka": "open kar raha hai", "dibuka": "opened", "terbuka": "Open", "tutup": "close karein", "menutup": "close kar raha hai", "ditutup": "closed", "tertutup": "Closed", "mengunci": "lock kar raha hai", "dikunci": "locked", "terkunci": "Locked", "mulai": "start karein", "memulai": "start kar raha hai", "dimulai": "started", "berhenti": "stop", "hentikan": "stop karein", "menghentikan": "stop kar raha hai", "dihentikan": "stopped", "selesai": "complete", "selesaikan": "complete karein", "menyelesaikan": "complete kar raha hai", "diselesaikan": "completed", "lanjut": "continue karein", "lanjutkan": "continue karein", "melanjutkan": "continue kar raha hai", "dilanjutkan": "continued", "jeda": "pause", "tunda": "delay", "ditunda": "delayed", "batal": "cancel", "batalkan": "cancel karein", "membatalkan": "cancel kar raha hai", "dibatalkan": "cancelled", "ulang": "repeat", "ulangi": "repeat karein", "mengulang": "repeat kar raha hai", "mengulangi": "repeat kar raha hai", "diulang": "repeated", "tunggu": "wait karein", "menunggu": "waiting", "ditunggu": "awaited", "coba": "try karein", "mencoba": "trying", "dicoba": "tried", "cek": "check karein", "mengecek": "checking", "dicek": "checked", "periksa": "check karein", "memeriksa": "checking", "diperiksa": "checked", "pastikan": "make sure karein", "memastikan": "confirm kar raha hai", "konfirmasi": "confirm", "aktifkan": "enable karein", "mengaktifkan": "enabling", "diaktifkan": "enabled", "nonaktifkan": "disable karein", "menonaktifkan": "disabling", "dinonaktifkan": "disabled", "hidupkan": "ON karein", "menghidupkan": "ON kar raha hai", "dihidupkan": "ON kiya gaya", "nyalakan": "ON karein", "dinyalakan": "ON kiya gaya", "nyala": "ON", "matikan": "OFF karein", "mematikan": "OFF kar raha hai", "dimatikan": "turned OFF", "atur": "set karein", "mengatur": "setting", "diatur": "configured", "teratur": "organized", "pasang": "Tide", "memasang": "installing", "dipasang": "installed", "terpasang": "Installed", "jalankan": "run karein", "menjalankan": "running", "dijalankan": "executed", "berjalan": "walking", "memproses": "processing", "diproses": "processed", "terproses": "processed", "masuk": "enter karein", "masukkan": "enter karein", "memasukkan": "entering", "dimasukkan": "entered", "termasuk": "Included", "keluar": "exit", "keluarkan": "remove karein", "mengeluarkan": "removing", "dikeluarkan": "removed", "gabung": "join karein", "bergabung": "join ho gaya", "gabungkan": "merge karein", "menggabungkan": "merging", "digabungkan": "merged", "mendaftar": "registering", "daftarkan": "register karein", "didaftarkan": "registered", "terdaftar": "Registered", "terima": "accept", "menerima": "received", "diterima": "received", "tolak": "reject karein", "menolak": "rejected", "ditolak": "rejected", "izinkan": "allow karein", "mengizinkan": "allowing", "diizinkan": "allowed", "larang": "forbid", "melarang": "forbidding", "dilarang": "forbidden", "blokir": "block karein", "diblokir": "blocked", "terblokir": "blocked", "dukung": "support", "mendukung": "supporting", "didukung": "supported", "dukungan": "Support", "bantu": "help karein", "membantu": "helping", "dibantu": "helped", "bagikan": "share karein", "membagikan": "sharing", "dibagikan": "shared", "berbagi": "sharing", "sebut": "mention", "sebutkan": "batayein", "menyebut": "mentioning", "disebut": "kaha jata hai", "beri": "dein", "berikan": "dein", "memberi": "de raha hai", "memberikan": "de raha hai", "diberi": "diya gaya", "diberikan": "given", "minta": "request karein", "meminta": "requesting", "diminta": "requested", "tanyakan": "poochein", "bertanya": "pooch raha hai", "menanyakan": "pooch raha hai", "ditanyakan": "poocha gaya", "menjawab": "jawab diya", "dijawab": "answered", "tebak": "Guess karein", "menebak": "guessing", "ditebak": "guessed", "hitung": "calculate karein", "menghitung": "calculating", "dihitung": "calculated", "perhitungan": "Calculation", "putar": "play karein", "memutar": "playing", "diputar": "played", "berputar": "spinning", "tekan": "press karein", "menekan": "pressing", "ditekan": "pressed", "geser": "swipe karein", "menggeser": "swiping", "tarik": "withdraw karein", "menarik": "interesting", "ditarik": "withdrawn", "setor": "deposit karein", "menyetor": "depositing", "disetor": "deposited", "beli": "Buy karein", "membeli": "buying", "dibeli": "bought", "pembelian": "Purchase", "pembeli": "Buyer", "jual": "Sell karein", "menjual": "selling", "dijual": "sold", "penjualan": "Sale", "penjual": "Seller", "bayar": "Pay karein", "membayar": "paying", "dibayar": "paid", "tukar": "exchange karein", "menukar": "exchanging", "ditukar": "exchanged", "bertukar": "swapping", "kumpul": "collect", "kumpulkan": "collect karein", "mengumpulkan": "collecting", "terkumpul": "collected", "kumpulan": "Collection", "mengisi": "filling", "diisi": "filled", "terisi": "filled", "berisi": "contains", "kosongkan": "empty karein", "mengosongkan": "emptying", "bersihkan": "clean karein", "membersihkan": "cleaning", "dibersihkan": "cleaned", "perbaiki": "fix karein", "memperbaiki": "fixing", "diperbaiki": "fixed", "perbaikan": "Fix", "perbarui": "update karein", "memperbarui": "updating", "diperbarui": "updated", "tingkatkan": "upgrade karein", "meningkatkan": "upgrading", "ditingkatkan": "upgraded", "meningkat": "increased", "turunkan": "lower karein", "menurunkan": "lowering", "menurun": "decreased", "naik": "up", "naikkan": "raise karein", "menaikkan": "raising", "turun": "down", "kembali": "wapas", "kembalikan": "return karein", "mengembalikan": "returning", "dikembalikan": "returned", "balik": "back", "membalik": "flip", "berbalik": "turned back", "pindah": "move", "pindahkan": "move karein", "memindahkan": "moving", "dipindahkan": "moved", "berpindah": "moved", "bergerak": "moving", "gerakan": "Movement", "berlari": "running", "lari": "run", "lompat": "jump", "melompat": "jumping", "terbang": "fly", "berenang": "swimming", "menyelam": "diving", "mendaki": "climbing", "memanjat": "climbing", "jatuh": "fall", "terjatuh": "fell", "bangun": "wake up", "membangun": "building", "dibangun": "built", "bangunan": "Building", "duduk": "sit", "berdiri": "stand", "tidur": "sleep", "tertidur": "asleep", "istirahat": "rest", "beristirahat": "resting", "makan": "eat", "memakan": "eating", "dimakan": "eaten", "minum": "drink", "meminum": "drinking", "diminum": "drunk", "masak": "cook", "memasak": "cooking", "dimasak": "cooked", "masakan": "Dish", "mandi": "bath", "cuci": "wash", "mencuci": "washing", "dicuci": "washed", "bekerja": "working", "belajar": "study", "mengajar": "teaching", "bermain": "playing", "memainkan": "playing", "dimainkan": "played", "menang": "Win", "memenangkan": "won", "kemenangan": "Victory", "kalah": "Lose", "mengalahkan": "defeat", "dikalahkan": "defeated", "kekalahan": "Defeat", "menyerah": "Surrender", "serang": "Attack", "menyerang": "attacking", "diserang": "attacked", "tembak": "shoot", "menembak": "shooting", "ditembak": "shot", "pukul": "hit", "memukul": "hitting", "dipukul": "hit", "tendang": "kick", "menendang": "kicking", "ditendang": "kicked", "bunuh": "kill", "membunuh": "killing", "dibunuh": "killed", "terbunuh": "killed", "tangkap": "catch", "menangkap": "catching", "ditangkap": "caught", "tertangkap": "caught", "curi": "steal", "mencuri": "stealing", "dicuri": "stolen", "pencuri": "Thief", "rampok": "rob", "merampok": "robbing", "dirampok": "robbed", "perampok": "Robber", "lindungi": "protect", "melindungi": "protecting", "dilindungi": "protected", "perlindungan": "Protection", "sembuh": "healed", "sembuhkan": "heal", "menyembuhkan": "healing", "disembuhkan": "healed", "hidup": "Alive", "kehidupan": "Life", "mati": "Dead", "kematian": "Death", "meninggal": "passed away", "tewas": "killed", "luka": "wound", "terluka": "injured", "sakit": "sick", "penyakit": "Disease", "sehat": "healthy", "kesehatan": "Health", "tahu": "pata hai", "mengetahui": "jaanta hai", "diketahui": "known", "pengetahuan": "Knowledge", "kenal": "know", "mengenal": "knowing", "dikenal": "known", "dikenali": "recognized", "terkenal": "famous", "paham": "samajh gaya", "memahami": "samajh raha hai", "mengerti": "samajh gaya", "ingat": "yaad", "mengingat": "yaad kar raha hai", "ingatkan": "yaad dilayein", "pengingat": "Reminder", "lupa": "bhool gaya", "melupakan": "bhool raha hai", "terlupakan": "forgotten", "pikir": "soch", "berpikir": "soch raha hai", "memikirkan": "soch raha hai", "pikiran": "thought", "suka": "pasand", "menyukai": "pasand karta hai", "disukai": "pasand kiya jata hai", "cinta": "pyaar", "mencintai": "pyaar karta hai", "dicintai": "loved", "bercinta": "romance", "sayang": "pyaara", "menyayangi": "pyaar karta hai", "benci": "nafrat", "membenci": "nafrat karta hai", "marah": "gussa", "sedih": "udas", "kesedihan": "sadness", "senang": "khush", "bahagia": "khush", "kebahagiaan": "happiness", "gembira": "khush", "takut": "dar", "ketakutan": "fear", "kaget": "hairan", "terkejut": "shocked", "heran": "hairan", "malu": "sharm", "bangga": "fakhar", "kesal": "naraz", "kecewa": "mayoos", "cemburu": "jealous", "rindu": "yaad aati hai", "kangen": "yaad aa rahi hai", "tenang": "sukoon", "khawatir": "fikar", "cemas": "pareshan", "bingung": "confused", "pusing": "sar dard", "lelah": "thaka hua", "ngantuk": "neend aa rahi hai", "mengantuk": "neend aa rahi hai", "tertawa": "hasna", "senyum": "muskurahat", "tersenyum": "muskurana", "menangis": "rona", "nangis": "rona", "teriak": "cheekhna", "berteriak": "cheekh raha hai", "nyanyi": "gaana", "bernyanyi": "gaa raha hai", "menyanyi": "gaa raha hai", "penyanyi": "Singer", "menari": "dance", "tarian": "Dance", "melukis": "painting", "lukisan": "Painting", "menggambar": "drawing", "potong": "cut", "memotong": "cutting", "dipotong": "cut", "terpotong": "cut", "pecah": "broken", "rusak": "damaged", "hancur": "destroyed", "hilang": "missing", "menghilang": "disappeared", "muncul": "appeared", "memunculkan": "showing", "datang": "aaya", "kedatangan": "Arrival", "pergi": "gaya", "kepergian": "Departure", "pulang": "ghar wapas", "tiba": "pahuncha", "tinggal": "rehta hai", "meninggalkan": "chhod diya", "ditinggalkan": "left behind", "bawa": "le jao", "membawa": "le kar ja raha hai", "dibawa": "le jaya gaya", "terbawa": "carried", "antar": "deliver", "mengantar": "delivering", "diantar": "delivered", "jemput": "pick up", "menjemput": "picking up", "ajak": "invite", "mengajak": "inviting", "diajak": "invited", "undang": "invite", "mengundang": "inviting", "diundang": "invited", "undangan": "Invitation", "kunjungi": "visit", "mengunjungi": "visiting", "berkunjung": "visiting", "kunjungan": "Visit", "hubungi": "contact karein", "menghubungi": "contacting", "dihubungi": "contacted", "berhubungan": "related", "hubungan": "connection", "ikuti": "follow karein", "mengikuti": "following", "diikuti": "followed", "pengikut": "Follower", "ikut": "shamil hon", "berbicara": "baat kar raha hai", "bicara": "baat karein", "berkata": "kaha", "mengatakan": "keh raha hai", "dikatakan": "kaha jata hai", "katakan": "kaho", "dengar": "sunein", "mendengar": "sun raha hai", "terdengar": "sunayi de raha hai", "pendengar": "Listener", "pandang": "dekhein", "memandang": "dekh raha hai", "pemandangan": "View", "tonton": "watch karein", "menonton": "watching", "ditonton": "watched", "penonton": "Viewer", "tunjuk": "point", "tunjukkan": "show karein", "menunjukkan": "showing", "ditunjukkan": "shown", "jelaskan": "explain karein", "menjelaskan": "explaining", "dijelaskan": "explained", "ceritakan": "batayein", "menceritakan": "telling", "bercerita": "telling a story", "cerita": "Story", "laporkan": "report karein", "melaporkan": "reporting", "dilaporkan": "reported", "pelapor": "Reporter", "sampaikan": "deliver karein", "menyampaikan": "conveying", "disampaikan": "conveyed", "umumkan": "announce karein", "mengumumkan": "announcing", "diumumkan": "announced", "inginkan": "chahte hain", "menginginkan": "wanting", "diinginkan": "desired", "ingin": "chahte hain", "mau": "chahte hain", "butuh": "zaroorat hai", "membutuhkan": "needs", "dibutuhkan": "needed", "kebutuhan": "Needs", "memerlukan": "requires", "diperlukan": "required", "harapkan": "umeed karein", "berharap": "umeed hai", "diharapkan": "expected", "harapan": "Hope", "semoga": "umeed hai", "doakan": "dua karein", "berdoa": "dua kar raha hai", "percaya": "yaqeen", "mempercayai": "trusting", "dipercaya": "trusted", "kepercayaan": "Trust", "ragu": "shak", "yakin": "yaqeen", "janji": "wada", "berjanji": "wada karta hoon", "maaf": "Sorry", "maafkan": "maaf karein", "memaafkan": "forgiving", "permisi": "Excuse me", "halo": "Salam", "selamat": "Mubarak", "nikmati": "enjoy karein", "menikmati": "enjoying", "rasakan": "feel karein", "merasakan": "feeling", "merasa": "mehsoos kar raha hai", "perasaan": "Feeling", "rasa": "Taste", "alami": "natural", "mengalami": "experiencing", "dialami": "experienced", "lakukan": "karein", "melakukan": "kar raha hai", "dilakukan": "kiya jata hai", "berlaku": "valid hai", "berfungsi": "kaam karta hai", "fungsi": "Function", "berguna": "mufeed", "bermanfaat": "faidemand", "manfaat": "Benefit", "keberhasilan": "Success", "kegagalan": "Failure", "berkembang": "growing", "perkembangan": "Progress", "berakhir": "ended", "berlangsung": "ongoing", "berulang": "repeating", "berwarna": "colored", "berbentuk": "shaped", "berukuran": "sized", "berjumlah": "totaling", "bernilai": "worth", "berharga": "valuable", "bernama": "named", "berawalan": "starts with", "berakhiran": "ends with", "berasal": "comes from", "beredar": "circulating", "berduri": "thorny", "berbulu": "furry", "berbisa": "venomous", "beracun": "poisonous", "berbahaya": "dangerous", "bahaya": "Danger", "aman": "Safe", "keamanan": "Security", "kedaluwarsa": "Expired", "kadaluarsa": "Expired", "kadaluwarsa": "Expired", "terlambat": "Late", "terburu": "rushing", "terbatas": "Limited", "terjangkau": "Affordable", "terpercaya": "Trusted", "terbaik": "Best", "terburuk": "Worst", "terbesar": "Biggest", "terkecil": "Smallest", "tertinggi": "Highest", "terendah": "Lowest", "terpanjang": "Longest", "terpendek": "Shortest", "tercepat": "Fastest", "terlama": "Oldest", "terbanyak": "Most", "tersedikit": "Least", "termahal": "Most Expensive", "termurah": "Cheapest", "terkuat": "Strongest", "terlemah": "Weakest", "terdekat": "Nearest", "terjauh": "Farthest", "teratas": "Top", "terbawah": "Bottom", "terdepan": "Front", "terbelakang": "Behind", "terhubung": "Connected", "terputus": "Disconnected", "terdeteksi": "Detected", "terverifikasi": "Verified", "tercatat": "Recorded", "terpenuhi": "Fulfilled", "tersisa": "Remaining", "tercapai": "Achieved", "terjamin": "Guaranteed", "terbukti": "Proven", "terpisah": "Separate", "tergabung": "Joined", "terkait": "Related", "terkadang": "Sometimes", "ternyata": "pata chala", "terutama": "khaas kar", "dicoret": "crossed out", "disalurkan": "channeled", "diperoleh": "obtained", "disediakan": "provided", "diterapkan": "applied", "ditentukan": "determined", "ditempatkan": "placed", "menguap": "yawn", "memeluk": "hug", "pelukan": "Hug", "mencium": "kiss", "ciuman": "Kiss", "pegangan": "Handle", "memegang": "holding", "dipegang": "held", "besar": "bada", "kecil": "chota", "pendek": "chota", "rendah": "neecha", "sempit": "tang", "tebal": "mota", "tipis": "patla", "gemuk": "mota", "kurus": "patla", "ringan": "halka", "keras": "sakht", "lembut": "naram", "lunak": "naram", "kasar": "khurdura", "halus": "smooth", "tajam": "tez", "tumpul": "blunt", "cepat": "fast", "lambat": "slow", "pelan": "slow", "kencang": "tez", "kuat": "strong", "lemah": "weak", "panas": "garam", "hangat": "halka garam", "dingin": "thanda", "sejuk": "thanda", "basah": "geela", "kering": "khushk", "bersih": "saaf", "kotor": "ganda", "rapi": "neat", "berantakan": "messy", "terang": "roshan", "gelap": "andhera", "cerah": "bright", "mendung": "cloudy", "baru": "naya", "lama": "purana", "tua": "boodha", "muda": "jawan", "baik": "accha", "bagus": "accha", "buruk": "bura", "jelek": "bura", "cantik": "khoobsurat", "indah": "khoobsurat", "ganteng": "handsome", "tampan": "handsome", "lucu": "funny", "imut": "cute", "aneh": "ajeeb", "unik": "unique", "benar": "sahi", "betul": "sahi", "salah": "galat", "tepat": "exact", "jelas": "clear", "kabur": "blur", "nyata": "real", "penuh": "full", "kosong": "empty", "hampa": "empty", "ramai": "busy", "sepi": "quiet", "sunyi": "quiet", "berisik": "noisy", "ribut": "noisy", "mudah": "asaan", "sulit": "mushkil", "rumit": "complex", "penting": "important", "siap": "Ready", "sibuk": "Busy", "bebas": "free", "dekat": "paas", "jauh": "door", "atas": "upar", "bawah": "neeche", "depan": "samne", "depannya": "samne wala", "belakang": "peeche", "samping": "side", "tengah": "middle", "pinggir": "edge", "ujung": "end", "pojok": "corner", "sudut": "Angle", "kiri": "left", "kanan": "right", "utara": "North", "selatan": "South", "timur": "East", "barat": "West", "merah": "Red", "biru": "Blue", "hijau": "Green", "kuning": "Yellow", "hitam": "Black", "putih": "White", "ungu": "Purple", "oranye": "Orange", "jingga": "Orange", "abu": "Gray", "pintar": "smart", "cerdas": "intelligent", "pandai": "clever", "bodoh": "stupid", "rajin": "hardworking", "jujur": "honest", "bohong": "jhoot", "berani": "brave", "penakut": "coward", "ramah": "friendly", "sombong": "arrogant", "nakal": "naughty", "jahat": "evil", "kejam": "cruel", "setia": "loyal", "sopan": "polite", "adil": "fair", "curang": "cheating", "bulat": "round", "bundar": "round", "persegi": "square", "segitiga": "triangle", "lonjong": "oval", "lurus": "straight", "bengkok": "bent", "miring": "tilted", "datar": "flat", "rata": "even", "licin": "slippery", "lengket": "sticky", "harum": "fragrant", "wangi": "fragrant", "bau": "smell", "busuk": "rotten", "layu": "wilted", "matang": "ripe", "mentah": "raw", "cair": "liquid", "padat": "solid", "beku": "frozen", "orang": "log", "manusia": "insaan", "pria": "mard", "lelaki": "mard", "cowok": "ladka", "wanita": "aurat", "perempuan": "aurat", "cewek": "ladki", "anak": "bacha", "bayi": "baby", "remaja": "teenager", "dewasa": "adult", "keluarga": "Family", "ayah": "Father", "bapak": "Father", "ibu": "Mother", "kakak": "Elder Sibling", "adik": "Younger Sibling", "saudara": "Relative", "suami": "Husband", "istri": "Wife", "pasangan": "Partner", "pacar": "Partner", "pacaran": "Dating", "kekasih": "Lover", "mantan": "Ex", "jodoh": "Soulmate", "kencan": "Date", "menikah": "Married", "nikah": "Marriage", "pernikahan": "Wedding", "cerai": "Divorce", "teman": "Dost", "kawan": "Dost", "sahabat": "Best Friend", "tetangga": "Neighbor", "tamu": "Guest", "guru": "Teacher", "murid": "Student", "siswa": "Student", "mahasiswa": "University Student", "dosen": "Lecturer", "dokter": "Doctor", "perawat": "Nurse", "polisi": "Police", "tentara": "Soldier", "hakim": "Judge", "pengacara": "Lawyer", "presiden": "President", "menteri": "Minister", "raja": "King", "ratu": "Queen", "pangeran": "Prince", "putri": "Princess", "pahlawan": "Hero", "penjahat": "Villain", "hantu": "Ghost", "setan": "Devil", "iblis": "Demon", "malaikat": "Angel", "dewa": "God", "artis": "Artist", "aktor": "Actor", "aktris": "Actress", "pembalap": "Racer", "pelukis": "Painter", "penulis": "Writer", "petani": "Farmer", "nelayan": "Fisherman", "pedagang": "Merchant", "koki": "Chef", "sopir": "Driver", "supir": "Driver", "kurir": "Courier", "satpam": "Security Guard", "tukang": "Worker", "karyawan": "Employee", "pegawai": "Staff", "pekerja": "Worker", "perusahaan": "Company", "kantor": "Office", "pabrik": "Factory", "sekolah": "School", "kelas": "Class", "kampus": "Campus", "universitas": "University", "perpustakaan": "Library", "rumah": "House", "kamar": "Room", "ruangan": "Room", "dapur": "Kitchen", "teras": "Terrace", "taman": "Park", "gedung": "Building", "gereja": "Church", "istana": "Palace", "penjara": "Prison", "stasiun": "Station", "bandara": "Airport", "pelabuhan": "Port", "terminal": "Terminal", "jalan": "Road", "jalanan": "Street", "jembatan": "Bridge", "terowongan": "Tunnel", "pintu": "Door", "gerbang": "Gate", "dinding": "Wall", "tembok": "Wall", "lantai": "Floor", "atap": "Roof", "tangga": "Stairs", "pagar": "Fence", "meja": "Table", "kursi": "Chair", "bangku": "Bench", "lemari": "Cabinet", "kasur": "Mattress", "bantal": "Pillow", "guling": "Bolster", "selimut": "Blanket", "lampu": "Lamp", "cermin": "Mirror", "kipas": "Fan", "kulkas": "Fridge", "kompor": "Stove", "panci": "Pot", "wajan": "Pan", "piring": "Plate", "mangkuk": "Bowl", "gelas": "Glass", "cangkir": "Cup", "botol": "Bottle", "sendok": "Spoon", "garpu": "Fork", "pisau": "Knife", "gunting": "Scissors", "jarum": "Needle", "benang": "Thread", "tali": "Rope", "paku": "Nail", "palu": "Hammer", "obeng": "Screwdriver", "gergaji": "Saw", "sapu": "Broom", "ember": "Bucket", "handuk": "Towel", "sabun": "Soap", "sampo": "Shampoo", "sisir": "Comb", "sikat": "Brush", "payung": "Umbrella", "kacamata": "Glasses", "dompet": "Wallet", "buku": "Book", "koran": "Newspaper", "majalah": "Magazine", "kamus": "Dictionary", "komik": "Comic", "kartun": "Cartoon", "surat": "Letter", "pensil": "Pencil", "pulpen": "Pen", "pena": "Pen", "penghapus": "Eraser", "penggaris": "Ruler", "tinta": "Ink", "stempel": "Stamp", "bendera": "Flag", "lambang": "Symbol", "tanda": "Sign", "merk": "Brand", "merek": "Brand", "kendaraan": "Vehicle", "mobil": "Car", "motor": "Motorcycle", "sepeda": "Bicycle", "kereta": "Train", "pesawat": "Airplane", "helikopter": "Helicopter", "kapal": "Ship", "perahu": "Boat", "roket": "Rocket", "truk": "Truck", "taksi": "Taxi", "roda": "Wheel", "bensin": "Petrol", "komputer": "Computer", "telepon": "Phone", "handphone": "Mobile Phone", "ponsel": "Mobile Phone", "televisi": "TV", "kamera": "Camera", "bola": "Ball", "olahraga": "Sports", "balapan": "Racing", "lomba": "Contest", "kompetisi": "Competition", "turnamen": "Tournament", "acara": "Event", "pesta": "Party", "konser": "Concert", "pertunjukan": "Show", "berita": "News", "iklan": "Ad", "promosi": "Promo", "kegiatan": "Activity", "aktivitas": "Activity", "kebiasaan": "Habit", "hobi": "Hobby", "libur": "Holiday", "liburan": "Vacation", "cuti": "Leave", "sampah": "Trash", "rokok": "Cigarette", "asap": "Smoke", "debu": "Dust", "lumpur": "Mud", "banjir": "Flood", "gempa": "Earthquake", "kebakaran": "Fire", "ledakan": "Explosion", "pelangi": "Rainbow", "bayangan": "Shadow", "cahaya": "Light", "sinar": "Ray", "tubuh": "Body", "badan": "Body", "kepala": "Head", "rambut": "Hair", "wajah": "Face", "muka": "Face", "mata": "Eye", "telinga": "Ear", "kuping": "Ear", "hidung": "Nose", "mulut": "Mouth", "bibir": "Lip", "gigi": "Tooth", "lidah": "Tongue", "leher": "Neck", "bahu": "Shoulder", "pundak": "Shoulder", "tangan": "Hand", "lengan": "Arm", "jari": "Radius", "kuku": "Nail", "dada": "Chest", "perut": "Stomach", "punggung": "Back", "pinggang": "Waist", "kaki": "Foot", "lutut": "Knee", "jantung": "Heart", "hati": "Heart", "otak": "Brain", "tulang": "Bone", "otot": "Muscle", "keringat": "Sweat", "nafas": "Breath", "napas": "Breath", "umur": "Age", "usia": "Age", "lahir": "Born", "kelahiran": "Birth", "sholat": "Namaz", "salat": "Namaz", "puasa": "Roza", "ramadhan": "Ramadan", "sedekah": "Sadaqah", "pahala": "Sawab", "dosa": "Gunah", "surga": "Jannat", "neraka": "Jahannam", "ibadah": "Ibadat", "kiblat": "Qibla", "adzan": "Azan", "dzikir": "Zikr", "terjemahan": "Translation", "artinya": "matlab", "arti": "Meaning", "makna": "Meaning", "maksud": "Meaning", "ciri": "Feature", "sifat": "Trait", "watak": "Character", "nasib": "Fate", "takdir": "Destiny", "mimpi": "Dream", "khayalan": "Imagination", "kenangan": "Memory", "masa": "Period", "zaman": "Era", "sejarah": "history", "budaya": "Culture", "tradisi": "Tradition", "adat": "Custom", "suku": "Tribe", "bangsa": "Nation", "rakyat": "People", "masyarakat": "Society", "pemerintah": "Government", "hukum": "Law", "ilmu": "Science", "matematika": "Math", "fisika": "Physics", "kimia": "Chemistry", "biologi": "Biology", "geografi": "Geography", "ekonomi": "Economy", "seni": "Art", "sastra": "Literature", "puisi": "Poetry", "pantun": "Poetry", "lirik": "Lyrics", "nada": "Tone", "irama": "Rhythm", "inggris": "English", "jepang": "Japan", "perancis": "France", "jerman": "Germany", "belanda": "Netherlands", "spanyol": "Spain", "italia": "Italy", "rusia": "Russia", "amerika": "America", "tiongkok": "China", "cina": "China", "mesir": "Egypt", "turki": "Turkey", "selandia": "New Zealand", "eropa": "Europe", "afrika": "Africa", "benda": "Object", "objek": "Object", "perkara": "matter", "lapisan": "layer", "garis": "Line", "titik": "dot", "lingkaran": "circle", "pola": "pattern", "arah": "direction", "jalur": "path", "rute": "route", "jejak": "trail", "peluang": "chance", "kesempatan": "chance", "kemungkinan": "possibility", "risiko": "risk", "resiko": "risk", "keuntungan": "advantage", "kerugian": "loss", "kelebihan": "pros", "kekurangan": "cons", "keunggulan": "advantage", "kualitas": "quality", "kuantitas": "quantity", "kapasitas": "capacity", "derajat": "Degree", "skala": "scale", "rasio": "ratio", "urutan": "order", "susunan": "arrangement", "struktur": "structure", "kaitan": "relation", "perbandingan": "comparison", "perbedaan": "difference", "persamaan": "Equation", "kesimpulan": "conclusion", "ringkasan": "summary", "rincian": "details", "bukti": "proof", "fakta": "fact", "opini": "opinion", "pendapat": "opinion", "saran": "suggestion", "kritik": "criticism", "pujian": "praise", "tanggapan": "response", "solusi": "solution", "strategi": "strategy", "rencana": "plan", "perencanaan": "planning", "persiapan": "preparation", "pelaksanaan": "execution", "pengawasan": "monitoring", "penilaian": "evaluation", "pengujian": "testing", "percobaan": "trial", "latihan": "practice", "pelatihan": "training", "pendidikan": "education", "pelajaran": "lesson", "ujian": "exam", "ulangan": "test", "ijazah": "diploma", "sertifikat": "certificate", "penghargaan": "award", "prestasi": "achievement", "rekor": "record", "kisah": "story", "dongeng": "fairy tale", "legenda": "legend", "mitos": "myth", "misteri": "mystery", "teka": "riddle", "kejutan": "surprise", "keajaiban": "miracle", "impian": "dream", "cita": "goal", "semangat": "himmmat", "usaha": "effort", "perjuangan": "struggle", "pengorbanan": "sacrifice", "kerjasama": "teamwork", "persatuan": "unity", "perdamaian": "peace", "kebebasan": "freedom", "keadilan": "justice", "kebenaran": "truth", "kejujuran": "honesty", "kesetiaan": "loyalty", "kesabaran": "patience", "keberanian": "courage", "kebijaksanaan": "wisdom", "kebaikan": "kindness", "keindahan": "beauty", "kenyamanan": "comfort", "kemudahan": "ease", "kesulitan": "difficulty", "tantangan": "challenge", "hambatan": "obstacle", "rintangan": "obstacle", "ancaman": "threat", "bencana": "disaster", "kecelakaan": "accident", "krisis": "crisis", "konflik": "conflict", "kerusuhan": "riot", "kejahatan": "crime", "pelanggaran": "violation", "korupsi": "corruption", "penipuan": "scam", "pencurian": "theft", "pembunuhan": "murder", "keris": "Dagger", "pesiar": "Cruise", "warnet": "Internet Cafe", "diskotik": "Disco", "personil": "Member", "kembang": "Flower", "pengirim": "Sender", "penerima": "Receiver", "pengelola": "Manager", "pengurus": "Admin", "pendiri": "Founder", "ketua": "Leader", "wakil": "Vice", "sekretaris": "Secretary", "bendahara": "Treasurer", "pelanggan": "Customer", "konsumen": "Consumer", "pengunjung": "Visitor", "pendatang": "Newcomer", "penumpang": "Passenger", "pasien": "Patient", "korban": "Victim", "tersangka": "Suspect", "saksi": "Witness", "juri": "Jury", "wasit": "Referee", "pelatih": "Coach", "kapten": "Captain", "kiper": "Goalkeeper", "penyerang": "Striker", "bek": "Defender", "gelandang": "Midfielder", "gawang": "Goal", "lapangan": "Field", "stadion": "Stadium", "kolam": "Pool", "lintasan": "Track", "peluit": "Whistle", "raket": "Racket", "jaring": "Net", "sarung": "Glove", "helm": "Helmet", "sabuk": "Belt", "dasi": "Tie", "jaket": "Jacket", "jas": "Suit", "gaun": "Dress", "rok": "Skirt", "kaos": "T-shirt", "kemeja": "Shirt", "sandal": "Sandal", "kaos kaki": "Socks", "anting": "Earring", "gelang": "Bracelet", "bros": "Brooch", "mahkota": "Crown", "topeng": "Mask", "kostum": "Costume", "seragam": "Uniform", "jubah": "Robe", "sayap": "Wing", "ekor": "Tail", "tanduk": "Horn", "cakar": "Claw", "paruh": "Beak", "sirip": "Fin", "insang": "Gill", "sisik": "Scale", "bulu": "Feather", "belalai": "Trunk", "gading": "Tusk", "punuk": "Hump", "kandang": "Cage", "sarang": "Nest", "akuarium": "Aquarium", "terumbu": "Reef", "karang": "Coral", "ombak": "Wave", "gelombang": "Wave", "arus": "Current", "surut": "Low Tide", "muara": "Estuary", "hulu": "Upstream", "hilir": "Downstream", "jurang": "Ravine", "tebing": "Cliff", "puncak": "Peak", "lereng": "Slope", "kawah": "Crater", "lahar": "Lava", "rawa": "Swamp", "padang": "Field", "sabana": "Savanna", "stepa": "Steppe", "kutub": "Pole", "embun": "Dew", "kabut": "Fog", "udara": "Air", "oksigen": "Oxygen", "listrik": "Electricity", "baterai": "Battery", "kabel": "Cable", "colokan": "Plug", "saklar": "Switch", "sinyal": "Signal", "frekuensi": "Frequency", "satelit": "Satellite", "planet": "Planet", "galaksi": "Galaxy", "alam": "Nature", "semesta": "Universe", "gerhana": "Eclipse", "komet": "Comet", "meteor": "Meteor", "angkasa": "Space", "gravitasi": "Gravity", "magnet": "Magnet", "tenaga": "Power", "daya": "Power", "tekanan": "Pressure", "suhu": "Temperature", "massa": "Mass", "luas": "Area", "keliling": "Perimeter", "diameter": "Diameter", "sisi": "Side", "bidang": "Plane", "kubus": "Cube", "balok": "Cuboid", "tabung": "Cylinder", "kerucut": "Cone", "limas": "Pyramid", "prisma": "Prism", "pecahan": "Fraction", "desimal": "Decimal", "persentase": "Percentage", "pangkat": "Power", "rumus": "Formula", "grafik": "Graph", "diagram": "Diagram", "tabel": "Table", "sel": "Cell", "menyusunnya": "organize karta hai", "menyusun": "organize karein", "bertugas": "duty karta hai", "mengayomi": "hifazat karta hai", "didatangi": "aate hain", "kerajinan": "craft", "bergantung": "depend karta hai", "persis": "bilkul", "ditanya": "poocha gaya", "telanjang": "bare", "variabel": "variable", "kontak": "Contact", "animasi": "Animation", "undi": "draw", "arisan": "Lucky Draw", "klik": "click", "lokal": "local", "luar": "external", "bila": "agar"};
const _RU_KEYS = Object.keys(RU_WORD_MAP).sort((a, b) => b.length - a.length);
const RU_WORD_RE = new RegExp('\\b(' + _RU_KEYS.map(k => k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|') + ')\\b', 'gi');
function localRomanUrdu(text) {
  const raw = String(text || '');
  const low = raw.trim().toLowerCase().replace(/[.!?]+$/, '');
  if (DICT[low]) return DICT[low];
  return raw.replace(RU_WORD_RE, (m) => {
    const r = RU_WORD_MAP[m.toLowerCase()];
    if (r === undefined) return m;
    if (!r) return '';
    return m[0] === m[0].toUpperCase() ? r[0].toUpperCase() + r.slice(1) : r;
  }).replace(/  +/g, ' ');
}

async function viaGoogle(text) { return localRomanUrdu(text) }
async function viaBing(text) { return localRomanUrdu(text) }

async function remote(text) {
  if (remoteImpl) return remoteImpl(text)
  if (Date.now() < downUntil) throw new Error('translator cooling down')
  let out = null
  try { out = await viaGoogle(text) } catch {}
  if (!out) { try { out = await viaBing(text) } catch {} }
  if (!out) {
    if (++fails >= 4) { downUntil = Date.now() + 60000; fails = 0 } // stop hammering for a minute
    throw new Error('all translators failed')
  }
  fails = 0
  return out
}

let active = 0
const waiters = []
async function limited(fn) {
  if (active >= CONCURRENCY) await new Promise((r) => waiters.push(r))
  active++
  try { return await fn() } finally {
    active--
    const w = waiters.shift()
    if (w) w()
  }
}

function chunks(text) {
  if (text.length <= CHUNK) return [text]
  const parts = text.split(/(?<=[.!?])\s+/)
  const out = []
  let cur = ''
  for (const p of parts) {
    if (cur && (cur + ' ' + p).length > CHUNK) { out.push(cur); cur = p } else cur = cur ? cur + ' ' + p : p
  }
  if (cur) out.push(cur)
  return out.flatMap((c) => (c.length > CHUNK * 2 ? c.match(new RegExp(`[\\s\\S]{1,${CHUNK}}`, 'g')) : [c]))
}

const inflight = new Map()
function fetchTranslation(core) {
  if (inflight.has(core)) return inflight.get(core)
  const p = limited(async () => {
    const pieces = await Promise.all(chunks(core).map((c) => remote(c)))
    return pieces.join(' ').replace(/\s+/g, ' ').trim()
  })
    .then((t) => {
      if (t) { cache.set(core, t); scheduleSave() }
      return t || core
    })
    .catch(() => core)
    .finally(() => inflight.delete(core))
  inflight.set(core, p)
  return p
}

// ---------------------------------------------------------------- fragment / text translation
const TRAIL = /[\s.!?:;,…]+$/

function dictLookup(core) {
  const trail = (TRAIL.exec(core) || [''])[0]
  const key = core.slice(0, core.length - trail.length).toLowerCase()
  const hit = DICT[key]
  if (!hit) return null
  const base = core.slice(0, core.length - trail.length)
  const val = base.length > 1 && base === base.toUpperCase() && /\p{L}/u.test(base) ? hit.toUpperCase() : hit
  return val + trail
}

// -> string (instant) or Promise<string> (needs the remote translator)
function fragment(core) {
  if (!/\p{L}/u.test(core) || core.length < 2) return core
  const d = dictLookup(core)
  if (d) return d
  const c = cache.get(core)
  if (c) return c
  if (!looksIndonesian(core)) return core
  return fetchTranslation(core)
}

const sleep = (ms) => new Promise((r) => { const t = setTimeout(r, ms); if (t.unref) t.unref() })

async function translateText(str, budget = DEFAULT_BUDGET_MS) {
  if (typeof str !== 'string' || !str.trim() || !enabled()) return str
  const segs = segment(str)
  const jobs = segs.map((seg) => {
    if (!seg.x) return seg.t
    const m = /^(\s*)([\s\S]*?)(\s*)$/.exec(seg.t)
    if (!m[2]) return seg.t
    const r = fragment(m[2])
    if (typeof r === 'string') return m[1] + r + m[3]
    return Promise.race([r, sleep(budget).then(() => m[2])]).then((v) => m[1] + v + m[3])
  })
  return (await Promise.all(jobs)).join('')
}

// ---------------------------------------------------------------- message content walker (copy-on-write)
const KEYS = new Set([
  'text', 'caption', 'footer', 'title', 'subtitle', 'body', 'header', 'description', 'displayText', 'display_text',
  'buttonText', 'button_text', 'hint', 'label', 'headerText', 'footerText', 'contentText', 'sectionTitle'
])
const SKIP = new Set([
  'mentions', 'mentionedJid', 'quoted', 'key', 'id', 'buttonId', 'rowId', 'url', 'mimetype', 'fileName', 'jpegThumbnail',
  'thumbnail', 'image', 'video', 'audio', 'document', 'sticker', 'react', 'delete', 'forward', 'contacts', 'location'
])

function isPlain(v) {
  if (!v || typeof v !== 'object') return false
  if (Array.isArray(v)) return true
  const p = Object.getPrototypeOf(v)
  return p === Object.prototype || p === null
}

async function walk(v, depth, key) {
  if (depth > 8) return v
  if (typeof v === 'string') {
    if (key === 'buttonParamsJson' || key === 'paramsJson') {
      try { return JSON.stringify(await walk(JSON.parse(v), depth + 1)) } catch { return v }
    }
    return KEYS.has(key) ? translateText(v) : v
  }
  if (Array.isArray(v)) {
    const out = await Promise.all(v.map((x) => walk(x, depth + 1, key)))
    return out.some((y, i) => y !== v[i]) ? out : v
  }
  if (isPlain(v)) {
    const entries = Object.entries(v)
    const res = await Promise.all(entries.map(async ([k, x]) => [k, SKIP.has(k) ? x : await walk(x, depth + 1, k)]))
    return res.some(([, y], i) => y !== entries[i][1]) ? Object.fromEntries(res) : v
  }
  return v
}

const translateContent = (content) => walk(content, 0, '')

// ---------------------------------------------------------------- socket hook
const OBJECT_HELPERS = [
  'sendButtons', 'sendList', 'sendTemplate', 'sendCarousel', 'sendProductList', 'sendProduct', 'sendLinkPreview',
  'sendLocationButtons', 'sendTable', 'sendPreview', 'sendOrder', 'sendEvent', 'createAIRich'
]

function install(sock) {
  if (!sock || sock.__i18n) return sock
  sock.__i18n = true

  const send = sock.sendMessage.bind(sock)
  sock.sendMessage = async (jid, content, ...rest) => {
    if (enabled() && content && typeof content === 'object') {
      try { content = await translateContent(content) } catch {}
    }
    return send(jid, content, ...rest)
  }

  // helper senders that may not go through sendMessage
  for (const name of OBJECT_HELPERS) {
    const fn = sock[name]
    if (typeof fn !== 'function' || fn.__i18n) continue
    const wrapped = async (...args) => {
      if (enabled()) {
        try { args = await Promise.all(args.map((a, i) => (i > 0 && isPlain(a) ? translateContent(a) : a))) } catch {}
      }
      return fn.apply(sock, args)
    }
    wrapped.__i18n = true
    sock[name] = wrapped
  }
  if (typeof sock.sendText === 'function' && !sock.sendText.__i18n) {
    const fn = sock.sendText
    const wrapped = async (jid, text, ...rest) => {
      if (enabled() && typeof text === 'string') { try { text = await translateText(text) } catch {} }
      return fn.call(sock, jid, text, ...rest)
    }
    wrapped.__i18n = true
    sock.sendText = wrapped
  }
  return sock
}

// ---------------------------------------------------------------- plugin metadata (menu text drawn as images)
// Menu cards are rendered to images from plugin.desc, so they must be translated BEFORE drawing.
// Runs in the background in small batches; already-cached entries resolve instantly.
async function translatePlugins(list) {
  if (!enabled() || !Array.isArray(list)) return 0
  const FIELDS = ['desc', 'description', 'usage']
  const todo = []
  for (const p of list) {
    if (!p || typeof p !== 'object') continue
    for (const f of FIELDS) if (typeof p[f] === 'string' && p[f].trim() && p['__i18n_' + f] !== p[f]) todo.push([p, f])
  }
  let changed = 0
  for (let i = 0; i < todo.length; i += 24) {
    await Promise.all(
      todo.slice(i, i + 24).map(async ([p, f]) => {
        const orig = p[f]
        let out = orig
        try { out = await translateText(orig, 20000) } catch {}
        try { p[f] = out; p['__i18n_' + f] = out } catch {}
        if (out !== orig) changed++
      })
    )
  }
  return changed
}

module.exports = {
  install, enabled, translateText, translateContent, translatePlugins, segment, looksIndonesian,
  cache, _setRemote: (fn) => { remoteImpl = fn }
}
