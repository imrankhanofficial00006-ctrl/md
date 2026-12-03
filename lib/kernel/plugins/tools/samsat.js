// cr: Abdul MD
const PROJECT_ID = 'informasisamsat'
const FIRESTORE_REST_URL = `https://firestore.googleapis.com/v1/projects/${PROJECT_ID}/databases/(default)/documents`
const TIMEOUT = 30_000

const DEFAULT_HEADERS = {
    'Accept': 'application/json, text/plain, */*',
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/129.0.0.0 Safari/537.36'
}

// kuch Letter seri peeche menunjuk samsat jo sama
const same = (letters, info) => Object.fromEntries([...letters].map((l) => [l, info]))

const SUMEDANG = { daerah: 'Kab. Sumedang', samsat: 'Samsat Sumedang', alamat: 'Jl. Prabu Elephant Agung No. 19, Kab. Sumedang' }
const GARUT = { daerah: 'Kab. Garut', samsat: 'Samsat Garut', alamat: 'Jl. Suherman No. 64, Tarogong Kidul, Kab. Garut' }
const KOTA_TASIK = { daerah: 'City Tasikmalaya', samsat: 'Samsat City Tasikmalaya', alamat: 'Jl. Ir. H. Juanda (By Pass) City Tasikmalaya' }
const KAB_TASIK = { daerah: 'Kab. Tasikmalaya', samsat: 'Samsat District Tasikmalaya', alamat: 'Jl. Raya Singaparna, Cintaraja, Kab. Tasikmalaya' }
const CIAMIS = { daerah: 'Kab. Ciamis', samsat: 'Samsat Ciamis', alamat: 'Jl. Jenderal Sudirman No. 201, Kab. Ciamis' }
const BANJAR = { daerah: 'City Banjar', samsat: 'Samsat City Banjar', alamat: 'Jl. Brigjen M. Isa SH, Purwaharja, City Banjar' }

const SAMSAT_DATABASE = {
    A: {
        provinsi: 'Province Banten',
        default: { daerah: 'City Attack / Kab. Attack', samsat: 'Samsat City Attack', alamat: 'Jl. Jenderal Sudirman No. 1, City Attack' },
        sub: {
            A: { daerah: 'City Attack', samsat: 'Samsat City Attack', alamat: 'Jl. Jenderal Sudirman No. 1, City Attack' },
            E: { daerah: 'Kab. Attack', samsat: 'Samsat Cikande', alamat: 'Jl. Raya Attack - Jakarta KM 27, Cikande' },
            J: { daerah: 'Kab. Pandeglang', samsat: 'Samsat Pandeglang', alamat: 'Jl. Raya Labuan KM 2, Kab. Pandeglang' },
            N: { daerah: 'Kab. Lebak', samsat: 'Samsat Rangkasbitung', alamat: 'Jl. Jenderal Sudirman KM 3, Rangkasbitung' },
            O: { daerah: 'City Cilegon', samsat: 'Samsat City Cilegon', alamat: 'Jl. Raya Merak, City Cilegon' },
            V: { daerah: 'City Tangerang / Kab. Tangerang', samsat: 'Samsat Balaraja / Cikokol', alamat: 'Jl. Perintis Kemerdekaan, City Tangerang' }
        }
    },
    AA: {
        provinsi: 'Province Jawa Middle',
        default: { daerah: 'City Magelang / Kedu', samsat: 'Samsat City Magelang', alamat: 'Jl. Jenderal Sudirman No. 45, City Magelang' },
        sub: {
            A: { daerah: 'City Magelang', samsat: 'Samsat City Magelang', alamat: 'Jl. Jenderal Sudirman No. 45, City Magelang' },
            B: { daerah: 'Kab. Magelang', samsat: 'Samsat Mungkid', alamat: 'Jl. Mayor Kusen, Mungkid, Kab. Magelang' },
            C: { daerah: 'Kab. Purworejo', samsat: 'Samsat Purworejo', alamat: 'Jl. Mayjen Sutoyo No. 27, Purworejo' },
            D: { daerah: 'Kab. Kebumen', samsat: 'Samsat Kebumen', alamat: 'Jl. Soldier Pelajar No. 39, Kebumen' },
            E: { daerah: 'Kab. Temanggung', samsat: 'Samsat Temanggung', alamat: 'Jl. S. Kadar Maron, Temanggung' },
            F: { daerah: 'Kab. Wonosobo', samsat: 'Samsat Wonosobo', alamat: 'Jl. Mayjen Bambang Sugeng KM 3, Wonosobo' }
        }
    },
    AB: {
        provinsi: 'Province MEIN Yogyakarta',
        default: { daerah: 'City Yogyakarta', samsat: 'Samsat City Yogyakarta', alamat: 'Jl. Soldier Pelajar No. 15, City Yogyakarta' },
        sub: {
            A: { daerah: 'City Yogyakarta', samsat: 'Samsat City Yogyakarta', alamat: 'Jl. Soldier Pelajar No. 15, City Yogyakarta' },
            B: { daerah: 'Kab. Bantul', samsat: 'Samsat Bantul', alamat: 'Jl. Urip Sumoharjo No. 8, Bantul' },
            C: { daerah: 'Kab. Kulon Progo', samsat: 'Samsat Kulon Progo', alamat: 'Jl. KH. Ahmad Dahlan, Wates' },
            D: { daerah: 'Kab. Gunungkidul', samsat: 'Samsat Gunungkidul', alamat: 'Jl. Brigjen Katamso No. 10, Wonosari' },
            E: { daerah: 'Kab. Sleman', samsat: 'Samsat Sleman', alamat: 'Jl. Magelang KM 12.5, Sleman' }
        }
    },
    AD: { provinsi: 'Province Jawa Middle', default: { daerah: 'City Surakarta (Solo)', samsat: 'Samsat City Surakarta', alamat: 'Jl. Prof. DR. Soeharso No. 17, City Surakarta' } },
    AE: { provinsi: 'Province Jawa East', default: { daerah: 'City Madiun', samsat: 'Samsat City Madiun', alamat: 'Jl. Hero No. 40, City Madiun' } },
    AG: { provinsi: 'Province Jawa East', default: { daerah: 'City Kediri', samsat: 'Samsat City Kediri', alamat: 'Jl. Supersemar No. 82, City Kediri' } },
    B: {
        provinsi: 'Province DKI Jakarta / Jabar / Banten',
        default: { daerah: 'DKI Jakarta (Jadetabek)', samsat: 'Samsat Polda Metro Jaya', alamat: 'Jl. Jenderal Sudirman Kav. 55, Jakarta South' },
        sub: {
            B: { daerah: 'Jakarta West', samsat: 'Samsat Jakarta West', alamat: 'Jl. Daan Mogot KM 13, Cengkareng, Jakarta West' },
            P: { daerah: 'Jakarta Pusat', samsat: 'Samsat Jakarta Pusat', alamat: 'Jl. Mountain Sahari No. 13, Jakarta Pusat' },
            S: { daerah: 'Jakarta South', samsat: 'Samsat Jakarta South', alamat: 'Jl. Jenderal Sudirman Kav. 55, Jakarta South' },
            T: { daerah: 'Jakarta East', samsat: 'Samsat Jakarta East', alamat: 'Jl. D.I. Panjaitan Kav. 55, Jakarta East' },
            U: { daerah: 'Jakarta North', samsat: 'Samsat Jakarta North', alamat: 'Jl. Mountain Sahari No. 13, Pademangan, Jakarta North' },
            E: { daerah: 'City Depok', samsat: 'Samsat Depok', alamat: 'Jl. Merdeka No. 2, Sukmajaya, City Depok' },
            K: { daerah: 'City Bekasi', samsat: 'Samsat City Bekasi', alamat: 'Jl. Ir. H. Juanda No. 302, City Bekasi' },
            F: { daerah: 'Kab. Bekasi', samsat: 'Samsat Kab. Bekasi (Cikarang)', alamat: 'Jl. Industri Sand Gombong, Cikarang North' },
            C: { daerah: 'City Tangerang', samsat: 'Samsat Cikokol Tangerang', alamat: 'Jl. Perintis Kemerdekaan II, City Tangerang' },
            W: { daerah: 'City Tangerang South', samsat: 'Samsat Ciputat / BSD', alamat: 'Jl. R.E. Martadinata, Ciputat, Tangerang South' }
        }
    },
    BA: { provinsi: 'Province Sumatera West', default: { daerah: 'City Field', samsat: 'Samsat City Field', alamat: 'Jl. Khatib Sulaiman No. 43, City Field' } },
    BB: { provinsi: 'Province Sumatera North', default: { daerah: 'Tapanuli / City Sibolga', samsat: 'Samsat Sibolga', alamat: 'Jl. Dr. F.L. Tobing, City Sibolga' } },
    BD: { provinsi: 'Province Bengkulu', default: { daerah: 'City Bengkulu', samsat: 'Samsat City Bengkulu', alamat: 'Jl. Captain P. Tendean, City Bengkulu' } },
    BE: { provinsi: 'Province Lampung', default: { daerah: 'City Bandar Lampung', samsat: 'Samsat Rajabasa Bandar Lampung', alamat: 'Jl. Pramuka No. 88, Rajabasa, Bandar Lampung' } },
    BG: { provinsi: 'Province Sumatera South', default: { daerah: 'City Palembang', samsat: 'Samsat City Palembang', alamat: 'Jl. Captain A. Rivai, City Palembang' } },
    BH: { provinsi: 'Province Jambi', default: { daerah: 'City Jambi', samsat: 'Samsat City Jambi', alamat: 'Jl. Jenderal Basuki Rahmat, City Jambi' } },
    BK: { provinsi: 'Province Sumatera North', default: { daerah: 'City Medan', samsat: 'Samsat Medan North / South', alamat: 'Jl. Princess Green No. 14, City Medan' } },
    BL: { provinsi: 'Province Aceh', default: { daerah: 'City Banda Aceh', samsat: 'Samsat City Banda Aceh', alamat: 'Jl. T. Nyak Arief, City Banda Aceh' } },
    BM: { provinsi: 'Province Riau', default: { daerah: 'City Pekanbaru', samsat: 'Samsat City Pekanbaru', alamat: 'Jl. Elephant Mada No. 200, City Pekanbaru' } },
    BN: { provinsi: 'Province Kepulauan Bangka Belitung', default: { daerah: 'City Pangkalpinang', samsat: 'Samsat Pangkalpinang', alamat: 'Jl. Island Bangka, Komplek Perkantoran Gubernur, Pangkalpinang' } },
    BP: { provinsi: 'Province Kepulauan Riau', default: { daerah: 'City Batam / Tanjungpinang', samsat: 'Samsat Batam Centre', alamat: 'Jl. Engku Princess, Batam Centre, City Batam' } },
    D: {
        provinsi: 'Province Jawa West',
        default: { daerah: 'City Bandung', samsat: 'Samsat City Bandung (Soekarno-Hatta)', alamat: 'Jl. Soekarno-Hatta No. 528, City Bandung' },
        sub: {
            A: { daerah: 'City Bandung', samsat: 'Samsat City Bandung', alamat: 'Jl. Soekarno-Hatta No. 528, City Bandung' },
            S: { daerah: 'City Cimahi', samsat: 'Samsat City Cimahi', alamat: 'Jl. Jend. H. Amir Machmud, City Cimahi' },
            U: { daerah: 'Kab. Bandung West', samsat: 'Samsat Padalarang', alamat: 'Jl. Raya Padalarang, Kab. Bandung West' },
            V: { daerah: 'Kab. Bandung', samsat: 'Samsat Soreang / Rancaekek', alamat: 'Jl. Raya Tusk Tutuka, Soreang, Kab. Bandung' }
        }
    },
    DA: { provinsi: 'Province Kalimantan South', default: { daerah: 'City Banjarmasin', samsat: 'Samsat Banjarmasin', alamat: 'Jl. Jenderal Ahmad Yani KM 6, Banjarmasin' } },
    DB: { provinsi: 'Province Sulawesi North', default: { daerah: 'City Manado', samsat: 'Samsat City Manado', alamat: 'Jl. 17 August, City Manado' } },
    DC: { provinsi: 'Province Sulawesi West', default: { daerah: 'Kab. Mamuju', samsat: 'Samsat Mamuju', alamat: 'Jl. Jenderal Sudirman, Mamuju' } },
    DD: { provinsi: 'Province Sulawesi South', default: { daerah: 'City Makassar', samsat: 'Samsat City Makassar', alamat: 'Jl. Andi Mappanyuki No. 79, City Makassar' } },
    DE: { provinsi: 'Province Maluku', default: { daerah: 'City Ambon', samsat: 'Samsat City Ambon', alamat: 'Jl. Rijali, City Ambon' } },
    DG: { provinsi: 'Province Maluku North', default: { daerah: 'City Ternate', samsat: 'Samsat City Ternate', alamat: 'Jl. Sultan M. Djabir Sjah, City Ternate' } },
    DH: { provinsi: 'Province Nusa Tenggara East', default: { daerah: 'City Kupang', samsat: 'Samsat City Kupang', alamat: 'Jl. Police Militer No. 9, City Kupang' } },
    DK: { provinsi: 'Province Bali', default: { daerah: 'City Denpasar', samsat: 'Samsat City Denpasar', alamat: 'Jl. Cok Agung Tresna, Renon, City Denpasar' } },
    DL: { provinsi: 'Province Sulawesi North', default: { daerah: 'Kepulauan Sangihe / Talaud', samsat: 'Samsat Tahuna', alamat: 'Jl. Tatehe, Tahuna, Kep. Sangihe' } },
    DM: { provinsi: 'Province Gorontalo', default: { daerah: 'City Gorontalo', samsat: 'Samsat City Gorontalo', alamat: 'Jl. Jenderal Sudirman, City Gorontalo' } },
    DN: { provinsi: 'Province Sulawesi Middle', default: { daerah: 'City Hammer', samsat: 'Samsat City Hammer', alamat: 'Jl. RA. Kartini No. 102, City Hammer' } },
    DP: { provinsi: 'Province Sulawesi South', default: { daerah: 'City Parepare / Luwu / Palopo', samsat: 'Samsat City Parepare', alamat: 'Jl. Jenderal Sudirman, City Parepare' } },
    DR: { provinsi: 'Province Nusa Tenggara West', default: { daerah: 'City Mataram (Island Lombok)', samsat: 'Samsat City Mataram', alamat: 'Jl. Langko No. 32, City Mataram' } },
    DT: { provinsi: 'Province Sulawesi Tenggara', default: { daerah: 'City Kendari', samsat: 'Samsat City Kendari', alamat: 'Jl. Haluoleo, City Kendari' } },
    DW: { provinsi: 'Province Sulawesi South', default: { daerah: 'Kab. Bone / Wajo / Soppeng', samsat: 'Samsat Watampone', alamat: 'Jl. Jenderal Ahmad Yani, Watampone' } },
    E: {
        provinsi: 'Province Jawa West',
        default: { daerah: 'City Cirebon', samsat: 'Samsat City Cirebon', alamat: 'Jl. Pemuda No. 44, City Cirebon' },
        sub: {
            A: { daerah: 'City Cirebon', samsat: 'Samsat City Cirebon', alamat: 'Jl. Pemuda No. 44, City Cirebon' },
            H: { daerah: 'Kab. Cirebon', samsat: 'Samsat Source', alamat: 'Jl. Sunan Drajat No. 17, Source, Kab. Cirebon' },
            P: { daerah: 'Kab. Indramayu', samsat: 'Samsat Indramayu', alamat: 'Jl. Gatot Subroto, Kab. Indramayu' },
            U: { daerah: 'Kab. Majalengka', samsat: 'Samsat Majalengka', alamat: 'Jl. KH. Abdul Halim, Kab. Majalengka' },
            Y: { daerah: 'Kab. Kuningan', samsat: 'Samsat Kuningan', alamat: 'Jl. RE. Martadinata, Kab. Kuningan' }
        }
    },
    EA: { provinsi: 'Province Nusa Tenggara West', default: { daerah: 'Island Sumbawa / City Bima', samsat: 'Samsat Sumbawa Bada', alamat: 'Jl. Garuda No. 105, Sumbawa Bada' } },
    EB: { provinsi: 'Province Nusa Tenggara East', default: { daerah: 'Island Flores / Ende / Maumere', samsat: 'Samsat Ende', alamat: 'Jl. Eltari, Ende' } },
    ED: { provinsi: 'Province Nusa Tenggara East', default: { daerah: 'Island Sumba / Waingapu', samsat: 'Samsat Sumba East', alamat: 'Jl. Jenderal Soeharto, Waingapu' } },
    F: {
        provinsi: 'Province Jawa West',
        default: { daerah: 'City Bogor', samsat: 'Samsat City Bogor', alamat: 'Jl. Ir. H. Juanda No. 4, City Bogor' },
        sub: {
            A: { daerah: 'City Bogor', samsat: 'Samsat City Bogor', alamat: 'Jl. Ir. H. Juanda No. 4, City Bogor' },
            F: { daerah: 'Kab. Bogor', samsat: 'Samsat Cibinong', alamat: 'Jl. Raya Jakarta - Bogor KM 50, Cibinong' },
            Q: { daerah: 'City Sukabumi', samsat: 'Samsat City Sukabumi', alamat: 'Jl. Jenderal Sudirman, City Sukabumi' },
            U: { daerah: 'Kab. Sukabumi', samsat: 'Samsat Cibadak / Port Queen', alamat: 'Jl. Raya Karangtengah, Cibadak, Kab. Sukabumi' },
            W: { daerah: 'Kab. Cianjur', samsat: 'Samsat Cianjur', alamat: 'Jl. Dr. Muwardi (By Pass), Kab. Cianjur' }
        }
    },
    G: { provinsi: 'Province Jawa Middle', default: { daerah: 'City Pekalongan', samsat: 'Samsat City Pekalongan', alamat: 'Jl. Elephant Mada West No. 11A, City Pekalongan' } },
    H: { provinsi: 'Province Jawa Middle', default: { daerah: 'City Semarang', samsat: 'Samsat City Semarang', alamat: 'Jl. Brigjen Sudiarto No. 500, City Semarang' } },
    K: { provinsi: 'Province Jawa Middle', default: { daerah: 'Kab. Pati / Kudus / Jepara', samsat: 'Samsat Pati', alamat: 'Jl. P. Sudirman No. 65, Pati' } },
    KB: { provinsi: 'Province Kalimantan West', default: { daerah: 'City Pontianak', samsat: 'Samsat City Pontianak', alamat: 'Jl. Adisucipto KM 5.5, City Pontianak' } },
    KH: { provinsi: 'Province Kalimantan Middle', default: { daerah: 'City Palangka Raya', samsat: 'Samsat Palangka Raya', alamat: 'Jl. Tjilik Riwut KM 4.5, Palangka Raya' } },
    KT: { provinsi: 'Province Kalimantan East', default: { daerah: 'City Samarinda / Balikpapan', samsat: 'Samsat City Samarinda', alamat: 'Jl. M. Yamin, City Samarinda' } },
    KU: { provinsi: 'Province Kalimantan North', default: { daerah: 'City Tarakan / Tanjung Selor', samsat: 'Samsat Tarakan', alamat: 'Jl. Mulawarman, City Tarakan' } },
    L: { provinsi: 'Province Jawa East', default: { daerah: 'City Surabaya', samsat: 'Samsat Surabaya Manyar', alamat: 'Jl. Manyar Kertoarjo No. 1, City Surabaya' } },
    M: { provinsi: 'Province Jawa East', default: { daerah: 'Island Madura', samsat: 'Samsat Pamekasan', alamat: 'Jl. Raya Pamekasan - Sumenep, Pamekasan' } },
    N: { provinsi: 'Province Jawa East', default: { daerah: 'City Malang', samsat: 'Samsat City Malang', alamat: 'Jl. S. Supriadi No. 80, City Malang' } },
    P: { provinsi: 'Province Jawa East', default: { daerah: 'Kab. Jember / Banyuwangi', samsat: 'Samsat Jember', alamat: 'Jl. Elephant Mada No. 244, Jember' } },
    PA: { provinsi: 'Province Papua', default: { daerah: 'City Jayapura', samsat: 'Samsat City Jayapura', alamat: 'Jl. Raya Abepura, City Jayapura' } },
    PB: { provinsi: 'Province Papua West', default: { daerah: 'Kab. Manokwari', samsat: 'Samsat Manokwari', alamat: 'Jl. Drs. Esau Sesa, Manokwari' } },
    PG: { provinsi: 'Province Papua Pegunungan', default: { daerah: 'Kab. Jayawijaya (Wamena)', samsat: 'Samsat Wamena', alamat: 'Jl. Yos Sudarso, Wamena' } },
    PS: { provinsi: 'Province Papua South', default: { daerah: 'Kab. Merauke', samsat: 'Samsat Merauke', alamat: 'Jl. Raya Mandala, Merauke' } },
    PT: { provinsi: 'Province Papua Middle', default: { daerah: 'Kab. Nabire / Mimika', samsat: 'Samsat Nabire', alamat: 'Jl. Pepera, Nabire' } },
    PY: { provinsi: 'Province Papua West Power', default: { daerah: 'City Sorong', samsat: 'Samsat City Sorong', alamat: 'Jl. Jenderal Sudirman, City Sorong' } },
    R: { provinsi: 'Province Jawa Middle', default: { daerah: 'Kab. Banyumas (Purwokerto)', samsat: 'Samsat Purwokerto', alamat: 'Jl. Gerilya East, Purwokerto' } },
    S: { provinsi: 'Province Jawa East', default: { daerah: 'Kab. Bojonegoro / Mojokerto / Tuban', samsat: 'Samsat Bojonegoro', alamat: 'Jl. Teuku Umar No. 1, Bojonegoro' } },
    T: { provinsi: 'Province Jawa West', default: { daerah: 'Kab. Karawang / Purwakarta / Subang', samsat: 'Samsat Karawang', alamat: 'Jl. Jenderal Ahmad Yani (By Pass), Karawang' } },
    W: { provinsi: 'Province Jawa East', default: { daerah: 'Kab. Sidoarjo / Gresik', samsat: 'Samsat Sidoarjo', alamat: 'Jl. Cemengkalang No. 12, Sidoarjo' } },
    Z: {
        provinsi: 'Province Jawa West',
        default: { ...KOTA_TASIK },
        sub: {
            ...same('ABC', SUMEDANG),
            ...same('DEFG', GARUT),
            ...same('HIJK', KOTA_TASIK),
            ...same('LMNP', KAB_TASIK),
            ...same('TUV', CIAMIS),
            ...same('WX', BANJAR),
            Y: { daerah: 'Kab. Pangandaran', samsat: 'Samsat Pangandaran', alamat: 'Jl. Raya Parigi - Cigugur, Kab. Pangandaran' }
        }
    }
}

function parsePlateInput(depanOrFull, angka = '', belakang = '') {
    if (!angka && !belakang) {
        const clean = String(depanOrFull).trim().toUpperCase().replace(/\s+/g, ' ')
        const match = clean.match(/^([A-Z]{1,2})\s*(\d{1,4})?\s*([A-Z]{1,3})?$/)
        if (match) {
            return {
                depan: match[1],
                angka: match[2] || '',
                belakang: match[3] || ''
            }
        }
    }

    return {
        depan: String(depanOrFull).trim().toUpperCase(),
        angka: String(angka || '').trim(),
        belakang: String(belakang || '').trim().toUpperCase()
    }
}

export async function getPlatInfo(depanOrFull, angka = '', belakang = '') {
    const { depan, angka: noAngka, belakang: seriBelakang } = parsePlateInput(depanOrFull, angka, belakang)

    if (!SAMSAT_DATABASE[depan]) {
        throw new Error(`Code samne "${depan}" nahi mila mein database Region!`)
    }

    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), TIMEOUT)
    let firestoreData = null

    try {
        const targetUrl = `${FIRESTORE_REST_URL}/plat_${depan.toLowerCase()}_${noAngka}`
        const res = await fetch(targetUrl, {
            method: 'GET',
            headers: DEFAULT_HEADERS,
            signal: controller.signal
        })

        if (res.ok) {
            const json = await res.json()
            firestoreData = json.fields || null
        }
    } catch (_) {
        // Fallback agar nahi mila di firestore
    } finally {
        clearTimeout(timer)
    }

    const regionInfo = SAMSAT_DATABASE[depan]
    let detailInfo = regionInfo.default

    if (regionInfo.sub && seriBelakang) {
        const firstChar = seriBelakang.charAt(0)
        if (regionInfo.sub[firstChar]) {
            detailInfo = regionInfo.sub[firstChar]
        }
    }

    return {
        status: true,
        plat_nomor: `${depan} ${noAngka} ${seriBelakang}`.trim(),
        provinsi: regionInfo.provinsi,
        daerah: detailInfo.daerah,
        samsat: detailInfo.samsat,
        alamat: detailInfo.alamat,
        firestore_data: firestoreData
    }
}

// Firestore REST: {field: {stringValue|integerValue|...}} -> text normal
function flattenFirestore(fields) {
    if (!fields || typeof fields !== 'object') return []
    const unwrap = (v) => {
        if (v == null || typeof v !== 'object') return v
        if ('stringValue' in v) return v.stringValue
        if ('integerValue' in v) return v.integerValue
        if ('doubleValue' in v) return v.doubleValue
        if ('booleanValue' in v) return v.booleanValue ? 'Ya' : 'Nahi'
        if ('timestampValue' in v) return v.timestampValue
        if ('nullValue' in v) return '-'
        if (v.arrayValue) return (v.arrayValue.values || []).map(unwrap).join(', ')
        if (v.mapValue) return Object.entries(v.mapValue.fields || {}).map(([k, x]) => `${k}: ${unwrap(x)}`).join(', ')
        return JSON.stringify(v)
    }
    return Object.entries(fields).map(([k, v]) => `• ${k}: ${unwrap(v)}`)
}

let handler = async (m, { text, prefix, command, reply }) => {
    const input = String(text || m.quoted?.text || '').trim()
    if (!input) return reply(`*Misaal:*\n${prefix || '.'}${command} B 1234 XYZ\n${prefix || '.'}${command} D 5678 AB`)

    try {
        await m.react?.('⏳')
        const r = await getPlatInfo(input)
        await m.react?.('✅')

        const extra = flattenFirestore(r.firestore_data)
        return reply(
            `🚘 *INFO PLAT & SAMSAT*\n\n` +
            `• Plat     : ${r.plat_nomor}\n` +
            `• Province : ${r.provinsi}\n` +
            `• Area : ${r.daerah}\n` +
            `• Samsat   : ${r.samsat}\n` +
            `• Address : ${r.alamat}` +
            (extra.length ? `\n\n*Data izafi*\n${extra.join('\n')}` : '') +
            `\n\n_Info Region ki bunyad par code plat, nahi hai Location owner waqt ye._`
        )
    } catch (e) {
        console.error('[SAMSAT]', e)
        await m.react?.('❌')
        return reply(`❌ ${e?.message || e}`)
    }
}

handler.command = ['samsat', 'infoplat', 'platsamsat']
handler.help = ['samsat <plat nomor>']
handler.tags = ['tools']

export default handler
