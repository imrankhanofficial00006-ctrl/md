// cr: Abdul MD
// .packing <jenis> [din] — list default Journey jo menyesuaikan Type aur purana
import { B } from '../../lib/core/data.js'
import { fromSpec } from '../../lib/platform/wa.js'
const DASAR = ['KTP / identitas', 'Wallet, Cash & Card', 'Mobile Phone + charger + Cable', 'Power bank', 'Medicine Private & P3K chota', 'Tool bath (Toothbrush, Soap, Shampoo)', 'Masker & hand sanitizer', 'Bottle drink', 'Tas kecil untuk bawaan harian']
const JENIS = {
  pantai: { alias: ['laut'], extra: ['Pakaian renang', 'Sandal jepit', 'Tabir surya', 'Hat / Glasses Black', 'Towel Beach', 'Kantong kedap air ke liye Mobile Phone', 'Pakaian ganti cadangan'] },
  gunung: { alias: ['hiking', 'camping'], extra: ['Sepatu gunung', 'Jacket mota & Suit Rain', 'Senter / headlamp + Battery Reserve', 'Socks mota Reserve', 'Glove Hand & kupluk', 'Food ooncha Energy', 'Tenda, matras, kantong sleep', 'Map / path offline', 'Kantong sampah'] },
  kota: { alias: ['wisata', 'liburan'], extra: ['Sepatu nyaman untuk jalan', 'Umbrella lipat', 'Camera', 'Map / tiket offline', 'Tas selempang anti-copet'] },
  bisnis: { alias: ['dinas', 'kerja'], extra: ['Pakaian formal', 'Laptop + charger', 'Business Card', 'Document presentasi / flashdisk', 'Shoes formal', 'Alat tulis'] },
  luarnegeri: { alias: ['internasional', 'abroad'], extra: ['Paspor (berlaku > 6 bulan)', 'Visa / e-visa', 'Tiket & proof akomodasi (cetak + digital)', 'Asuransi Journey', 'Adaptor Plug', 'Money asing + Card baghair Fee external negeri', 'Salinan Document Separate se aslinya', 'Kartu SIM / eSIM lokal'] },
  mudik: { alias: ['pulang', 'lebaran'], extra: ['Oleh-oleh', 'Pocket Money / amplop', 'Clothes Ibadat / Clothes Eid / Festival', 'Pillow Neck & Blanket chota', 'Camilan Journey', 'Cek kendaraan: ban, oli, aki, BBM'] },
}
const spec = {
  name: 'packing', alias: [], category: 'asisten', noLimit: true, cmds: ['packing'],
  desc: 'List default Journey ke mutabiq Type (Beach, Mountain, City, bisnis, external negeri, mudik) aur purana din',
  run: async ({ args, prefix, reply }) => {
    const key = String(args[0] || '').toLowerCase(), jenis = Object.keys(JENIS).find(k => k === key || JENIS[k].alias.includes(key)), hari = args[1] === undefined ? 3 : parseInt(args[1], 10)
    if (!jenis || !(hari >= 1 && hari <= 60)) return reply(`☾ ${B('PACKING LIST')}\n${prefix}packing <jenis> [din]\nType: ${Object.keys(JENIS).join(', ')}\nMisaal: ${prefix}packing Beach 4`)
    const baju = Math.min(hari, 7) + (hari > 7 ? 1 : 0), dalam = Math.min(hari + 1, 8), kaos = Math.min(hari, 7)
    const isi = [`Clothes upar × ${kaos}`, `Pants / bawahan × ${Math.max(2, Math.ceil(hari / 2))}`, `Clothes mein × ${dalam}`, `Kaus Foot × ${Math.min(hari + 1, 8)}`, ...(hari > 7 ? [`Wash repeat/laundry: le jao sirf ke liye ${baju} din sirf`] : []), ...DASAR, ...JENIS[jenis].extra]
    return reply(`☾ ${B('PACKING LIST')} — ${jenis} · ${hari} din\n\n` + isi.map(x => `◇ ${x}`).join('\n') + `\n\n_Centang mein Head pehle berangkat. Journey > 7 din: wash Clothes mein jagah Destination, nahi hai le kar ja raha hai sab kuch._`)
  },
}

export default fromSpec(spec)
