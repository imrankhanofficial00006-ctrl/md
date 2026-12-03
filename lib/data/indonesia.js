// cr: Abdul MD
// Data Province (38) & code plat number Vehicle Indonesia
// Province: naam | ibukota | Region
const PROVINSI = `Aceh|Banda Aceh|Sumatera
Sumatera North|Medan|Sumatera
Sumatera West|Field|Sumatera
Riau|Pekanbaru|Sumatera
Kepulauan Riau|Tanjungpinang|Sumatera
Jambi|Jambi|Sumatera
Sumatera South|Palembang|Sumatera
Kepulauan Bangka Belitung|Pangkalpinang|Sumatera
Bengkulu|Bengkulu|Sumatera
Lampung|Bandar Lampung|Sumatera
Banten|Attack|Jawa
DKI Jakarta|Jakarta|Jawa
Jawa West|Bandung|Jawa
Jawa Middle|Semarang|Jawa
MEIN Yogyakarta|Yogyakarta|Jawa
Jawa East|Surabaya|Jawa
Bali|Denpasar|Bali & Nusa Tenggara
Nusa Tenggara West|Mataram|Bali & Nusa Tenggara
Nusa Tenggara East|Kupang|Bali & Nusa Tenggara
Kalimantan West|Pontianak|Kalimantan
Kalimantan Middle|Palangka Raya|Kalimantan
Kalimantan South|Banjarmasin|Kalimantan
Kalimantan East|Samarinda|Kalimantan
Kalimantan North|Tanjung Selor|Kalimantan
Sulawesi North|Manado|Sulawesi
Gorontalo|Gorontalo|Sulawesi
Sulawesi Middle|Hammer|Sulawesi
Sulawesi West|Mamuju|Sulawesi
Sulawesi South|Makassar|Sulawesi
Sulawesi Tenggara|Kendari|Sulawesi
Maluku|Ambon|Maluku
Maluku North|Sofifi|Maluku
Papua|Jayapura|Papua
Papua West|Manokwari|Papua
Papua West Power|Sorong|Papua
Papua South|Merauke|Papua
Papua Middle|Nabire|Papua
Papua Pegunungan|Wamena|Papua`
  .split('\n')
  .map((l) => {
    const [nama, ibukota, wilayah] = l.split('|')
    return { nama, ibukota, wilayah }
  })

// code plat -> Region (Letter start par pelat; sakta hai changed kyunke pemekaran)
const PLAT = `A|Banten (Attack, Cilegon, Pandeglang, Lebak)
B|DKI Jakarta, City/Kab. Tangerang, Tangerang South, Bekasi, Depok
D|Bandung aur sekitarnya (Jawa West)
E|Cirebon, Indramayu, Majalengka, Kuningan (Jawa West)
F|Bogor, Sukabumi, Cianjur (Jawa West)
T|Karawang, Purwakarta, Subang (Jawa West)
Z|Garut, Tasikmalaya, Sumedang, Ciamis, Banjar (Jawa West)
G|Pekalongan, Tegal, Brebes, Batang (Jawa Middle)
H|Semarang, Kendal, Salatiga, Demak (Jawa Middle)
K|Pati, Kudus, Jepara, Rembang, Blora (Jawa Middle)
R|Banyumas, Cilacap, Purbalingga (Jawa Middle)
AA|Kedu: Magelang, Purworejo, Temanggung, Kebumen (Jawa Middle)
AD|Surakarta, Sukoharjo, Klaten, Boyolali, Karanganyar (Jawa Middle)
AB|MEIN Yogyakarta
L|Surabaya (Jawa East)
M|Madura (Jawa East)
N|Malang, Probolinggo, Pasuruan, Lumajang (Jawa East)
P|Besuki: Jember, Banyuwangi, Bondowoso (Jawa East)
S|Bojonegoro, Lamongan, Tuban, Mojokerto, Jombang (Jawa East)
W|Sidoarjo, Gresik (Jawa East)
AE|Madiun, Ngawi, Magetan, Ponorogo (Jawa East)
AG|Kediri, Blitar, Tulungagung, Nganjuk (Jawa East)
DK|Bali
DR|Lombok (Nusa Tenggara West)
EA|Sumbawa (Nusa Tenggara West)
DH|Timor (Nusa Tenggara East)
EB|Flores (Nusa Tenggara East)
ED|Sumba (Nusa Tenggara East)
BL|Aceh
BB|Sumatera North part West (Tapanuli, Sibolga)
BK|Sumatera North part East (Medan, Deli Serdang)
BA|Sumatera West
BM|Riau
BP|Kepulauan Riau
BH|Jambi
BG|Sumatera South
BN|Kepulauan Bangka Belitung
BD|Bengkulu
BE|Lampung
KB|Kalimantan West
DA|Kalimantan South
KH|Kalimantan Middle
KT|Kalimantan East & Kalimantan North
DB|Sulawesi North (Manado, Minahasa)
DL|Kepulauan Sangihe & Talaud (Sulawesi North)
DM|Gorontalo
DN|Sulawesi Middle
DC|Sulawesi West
DD|Sulawesi South
DT|Sulawesi Tenggara
DE|Maluku
DG|Maluku North
PA|Papua
PB|Papua West`
  .split('\n')
  .map((l) => {
    const i = l.indexOf('|')
    return { kode: l.slice(0, i), wilayah: l.slice(i + 1) }
  })

module.exports = { PROVINSI, PLAT }
