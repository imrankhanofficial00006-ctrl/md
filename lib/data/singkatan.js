// cr: Abdul MD
// Singkatan General Language Indonesia: singkatan|kepanjangan
const SINGKATAN = `TNI|Soldier Nasional Indonesia
POLRI|Kepolisian Country Republik Indonesia
BUMN|Body Effort Ka Country
BUMD|Body Effort Ka Area
KTP|Card Sign Penduduk
SIM|Letter Permission Mengemudi
STNK|Letter Sign Number Vehicle
BPKB|Book Owner Vehicle Bermotor
NPWP|Number Pokok Mandatory Pajak
NIK|Number Induk Kependudukan
KK|Card Family
BPJS|Body Penyelenggara Jaminan Sosial
DPR|Dewan Perwakilan People
DPD|Dewan Perwakilan Area
DPRD|Dewan Perwakilan People Area
MPR|Majelis Permusyawaratan People
MK|Mahkamah Konstitusi
MA|Mahkamah Agung
KPK|Komisi Pemberantasan Corruption
KPU|Komisi Pemilihan General
OJK|Otoritas Jasa Keuangan
BI|Bank Indonesia
BNI|Bank Country Indonesia
BRI|Bank People Indonesia
BCA|Bank Central Asia
UMKM|Effort Mikro, Chota, aur Menengah
UMR|Upah Min Regional
UMP|Upah Min Province
UMK|Upah Min District/City
THR|Tunjangan Din Raya
PHK|Pemutusan Connection Work
PNS|Staff Negeri Sipil
ASN|Aparatur Sipil Country
CPNS|Calon Staff Negeri Sipil
PPPK|Staff Government ke sath Perjanjian Work
RT|Rukun Neighbor
RW|Rukun Warga
SD|School Basic
SMP|School Menengah Pehla
SMA|School Menengah Upar
SMK|School Menengah Kejuruan
PAUD|Education Bacha Age Dini
TK|Park Kanak-Kanak
UI|University Indonesia
UGM|University Gadjah Mada
ITB|Institut Teknologi Bandung
IPB|Institut Pertanian Bogor
ITS|Institut Teknologi Das Nopember
UTBK|Exam Likhein Berbasis Computer
SNBP|Seleksi Nasional Berbasis Achievement
SNBT|Seleksi Nasional Berbasis Tes
KKN|Kuliah Work Real
IPK|Indeks Achievement Kumulatif
SKS|Satuan Kredit Semester
RS|Hospital
Puskesmas|Pusat Health Awaam
Posyandu|Pos Pelayanan Terpadu
IGD|Instalasi Gawat Darurat
PMI|Palang Red Indonesia
BMKG|Body Meteorologi, Klimatologi, aur Geofisika
BNPB|Body Nasional Penanggulangan Disaster
Basarnas|Body Nasional Talash aur Pertolongan
BRIN|Body Riset aur Inovasi Nasional
PLN|Company Electricity Country
PDAM|Company Area Drinking Water
BBM|Material Grilled Minyak
SPBU|Station Pengisian Material Grilled General
KRL|Train Rel Electricity
MRT|Moda Raya Terpadu
LRT|Lintas Rel Terpadu
PT|Perseroan Limited
CV|Commanditaire Vennootschap (persekutuan komanditer)
UD|Effort Dagang
Tbk|Open (perseroan Open)
PPN|Pajak Pertambahan Score
PPh|Pajak Income
PBB|Pajak Earth aur Building
SPT|Letter Notice Yearly
APBN|Anggaran Pendapatan aur Belanja Country
APBD|Anggaran Pendapatan aur Belanja Area
PDB|Product Domestik Bruto
PDRB|Product Domestik Regional Bruto
BPS|Body Pusat Aadad-o-shumar
HUT|Din Repeat Saal
WNI|Warga Country Indonesia
WNA|Warga Country Asing
NKRI|Country Kesatuan Republik Indonesia
UUD|Invite-Invite Basic
UU|Invite-Invite
PP|Qawaneen Government
Perpres|Qawaneen President
Perda|Qawaneen Area
Kapolri|Head Kepolisian Republik Indonesia
WIB|Waqt Indonesia West
WITA|Waqt Indonesia Middle
WIT|Waqt Indonesia East
ATM|Anjungan Tunai Mandiri
QRIS|Quick Response Code Indonesian Standard
LPG|Liquefied Petroleum Gas (elpiji)
OTP|One-Time Password (Password bohot istemal karein)
PIN|Personal Identification Number (number identifikasi Private)`
  .split('\n')
  .map((l) => {
    const i = l.indexOf('|')
    return { s: l.slice(0, i), k: l.slice(i + 1) }
  })
module.exports = { SINGKATAN }
