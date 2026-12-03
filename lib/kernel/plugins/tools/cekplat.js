// cr: Abdul MD
// Code Region plat number Vehicle Indonesia mein (ki bunyad par code Korlantas Polri).
// Data offline: nahi zaroorat hai internet.

const PLAT = {
    // Sumatera
    BL: 'Aceh',
    BB: 'Sumatera North (Tapanuli: Sibolga, Tarutung, Padangsidimpuan, wagera)',
    BK: 'Sumatera North (Medan, Deli Serdang, Binjai, wagera)',
    BA: 'Sumatera West',
    BM: 'Riau',
    BP: 'Kepulauan Riau',
    BH: 'Jambi',
    BG: 'Sumatera South',
    BD: 'Bengkulu',
    BE: 'Lampung',
    BN: 'Kepulauan Bangka Belitung',
    // Jawa
    A: 'Banten (Attack, Cilegon, Pandeglang, Lebak)',
    B: 'DKI Jakarta, Depok, Tangerang, Bekasi',
    D: 'Jawa West (Bandung aur sekitarnya)',
    E: 'Jawa West (Cirebon, Indramayu, Majalengka, Kuningan)',
    F: 'Jawa West (Bogor, Sukabumi, Cianjur)',
    T: 'Jawa West (Karawang, Purwakarta, Subang)',
    Z: 'Jawa West (Garut, Tasikmalaya, Sumedang, Ciamis, Banjar, Pangandaran)',
    G: 'Jawa Middle (Pekalongan, Tegal, Brebes, Batang, Pemalang)',
    H: 'Jawa Middle (Semarang, Kendal, Salatiga, Demak, Ungaran)',
    K: 'Jawa Middle (Pati, Kudus, Jepara, Rembang, Blora, Grobogan)',
    R: 'Jawa Middle (Banyumas, Cilacap, Purbalingga, Banjarnegara)',
    AA: 'Jawa Middle (Kedu: Magelang, Purworejo, Temanggung, Kebumen, Wonosobo)',
    AD: 'Jawa Middle (Surakarta, Sukoharjo, Boyolali, Klaten, Karanganyar)',
    AB: 'DI Yogyakarta',
    L: 'Jawa East (Surabaya)',
    M: 'Jawa East (Madura)',
    N: 'Jawa East (Malang, Pasuruan, Probolinggo, Stone, Lumajang)',
    P: 'Jawa East (Besuki: Jember, Banyuwangi, Bondowoso, Situbondo)',
    S: 'Jawa East (Bojonegoro, Tuban, Lamongan, Mojokerto, Jombang)',
    W: 'Jawa East (Sidoarjo, Gresik)',
    AE: 'Jawa East (Madiun, Ngawi, Magetan, Ponorogo, Pacitan)',
    AG: 'Jawa East (Kediri, Blitar, Tulungagung, Nganjuk, Trenggalek)',
    // Bali & Nusa Tenggara
    DK: 'Bali',
    DR: 'Nusa Tenggara West (Island Lombok)',
    EA: 'Nusa Tenggara West (Island Sumbawa)',
    DH: 'Nusa Tenggara East (Kupang aur Timor)',
    EB: 'Nusa Tenggara East (Flores)',
    ED: 'Nusa Tenggara East (Sumba)',
    // Kalimantan
    KB: 'Kalimantan West',
    KH: 'Kalimantan Middle',
    DA: 'Kalimantan South',
    KT: 'Kalimantan East',
    KU: 'Kalimantan North',
    // Sulawesi
    DB: 'Sulawesi North (Manado aur sekitarnya)',
    DL: 'Sulawesi North (Kepulauan Sangihe aur Talaud)',
    DM: 'Gorontalo',
    DN: 'Sulawesi Middle',
    DT: 'Sulawesi Tenggara',
    DD: 'Sulawesi South (Makassar aur sekitarnya)',
    DP: 'Sulawesi South (Makassar / End Dekhein)',
    DC: 'Sulawesi West',
    // Maluku & Papua
    DE: 'Maluku',
    DG: 'Maluku North',
    PA: 'Papua',
    DS: 'Papua',
    PB: 'Papua West'
}

const SPECIAL = {
    CD: 'Korps Diplomatik (kedutaan bada / perwakilan Country asing)',
    CC: 'Korps Konsuler (konsulat Country asing)'
}

const WARNA = [
    'Putih, tulisan hitam: kendaraan pribadi',
    'Yellow, Text Black: angkutan General',
    'Red, Text White: Vehicle dinas Government',
    'Green, Text Black: kawasan perdagangan freely',
    'Dasar hitam, tulisan putih: kendaraan sementara / uji coba (dahulu pribadi)'
]

let handler = async (m, { text, reply, example }) => {
    const input = String(text || '').trim().toUpperCase()
    if (!input) return example('BK 1234 ABC')

    // code Region = Letter mein start plat (Max 2 Letter)
    const letters = (input.match(/^[A-Z]{1,2}/) || [''])[0]
    if (!letters) return reply('Plat ghalat hai. Plat diawali 1-2 Letter code Region, misaal: BK 1234 ABC')

    const hit = SPECIAL[letters] ? { code: letters, info: SPECIAL[letters] }
        : PLAT[letters] ? { code: letters, info: PLAT[letters] }
        : null

    if (!hit) {
        return reply(`Code Region *${letters}* nahi maujood hai di data.\n\nCheck karein dobara hurufnya. Example plat: B 1234 XYZ, DK 5678 AB`)
    }

    const rest = input.slice(hit.code.length).trim()
    const suffix = (rest.match(/[A-Z]{1,3}$/) || [''])[0]

    return reply(
        `🚘 *Check karein PLAT Number*\n\n` +
        `Plat   : ${input}\n` +
        `Code : *${hit.code}*\n` +
        `Wilayah: ${hit.info}` +
        (suffix && !SPECIAL[hit.code] ? `\nLetter end: ${suffix} (code seri, nahi hai penentu Region zaroor)` : '') +
        `\n\n*Color plat*\n${WARNA.map(w => `- ${w}`).join('\n')}` +
        `\n\n_Kode Region showing jagah registrasi start Vehicle, nahi hai Location owner waqt ye._`
    )
}

handler.command = ['cekplat']
handler.help = ['cekplat']
handler.tags = ['tools']

export default handler
