// cr: Abdul MD
// Data Country: naam (id) | naam (en) | ibukota | Eye paise | code Phone | benua
const NEGARA = `Indonesia|Indonesia|Jakarta|IDR (Rupiah)|62|Asia
Malaysia|Malaysia|Kuala Mud|MYR (Ringgit)|60|Asia
Singapura|Singapore|Singapura|SGD (Dolar Singapura)|65|Asia
Thailand|Thailand|Bangkok|THB (Baht)|66|Asia
Vietnam|Vietnam|Hanoi|VND ()|84|Asia
Filipina|Philippines|Manila|PHP (Peso)|63|Asia
Brunei|Brunei|Bandar Seri Begawan|BND (Dolar Brunei)|673|Asia
Kamboja|Cambodia|Phnom Penh|KHR (Riel)|855|Asia
Laos|Laos|Vientiane|LAK (Kip)|856|Asia
Myanmar|Myanmar|Naypyidaw|MMK (Kyat)|95|Asia
Timor Leste|Timor-Leste|Dili|USD (Dolar AS)|670|Asia
Japan|Japan|Tokyo|JPY (Yen)|81|Asia
Korea South|South Korea|Seoul|KRW (Won)|82|Asia
Korea North|North Korea|Pyongyang|KPW (Won Korea North)|850|Asia
China|China|Beijing|CNY (Yuan Renminbi)|86|Asia
Taiwan|Taiwan|Taipei|TWD (Dolar Taiwan Naya)|886|Asia
Mongolia|Mongolia|Ulaanbaatar|MNT (Tugrik)|976|Asia
India|India|New Delhi|INR (Rupee)|91|Asia
Pakistan|Pakistan|Islamabad|PKR (Rupee Pakistan)|92|Asia
Bangladesh|Bangladesh|Dhaka|BDT (Taka)|880|Asia
Sri Lanka|Sri Lanka|Sri Jayawardenepura Kotte|LKR (Rupee Sri Lanka)|94|Asia
Nepal|Nepal|Kathmandu|NPR (Rupee Nepal)|977|Asia
Afghanistan|Afghanistan|Kabul|AFN (Afghani)|93|Asia
Kazakhstan|Kazakhstan|Astana|KZT (Tenge)|7|Asia
Uzbekistan|Uzbekistan|Tashkent|UZS (Som)|998|Asia
Arab Saudi|Saudi Arabia|Riyadh|SAR (Riyal Saudi)|966|Asia
Uni Emirat Arab|United Arab Emirates|Gray Dhabi|AED (Dirham)|971|Asia
Qatar|Qatar|Doha|QAR (Riyal Qatar)|974|Asia
Kuwait|Kuwait|Kuwait City|KWD (Dinar Kuwait)|965|Asia
Bahrain|Bahrain|Manama|BHD (Dinar Bahrain)|973|Asia
Oman|Oman|Muscat|OMR (Riyal Oman)|968|Asia
Yaman|Yemen|Sanaa|YER (Riyal Yaman)|967|Asia
Irak|Iraq|Baghdad|IQD (Dinar Irak)|964|Asia
Iran|Iran|Teheran|IRR (Rial Iran)|98|Asia
Turkey|Turkey|Ankara|TRY (Lira Turkey)|90|Asia
Suriah|Syria|Damaskus|SYP (Pound Suriah)|963|Asia
Yordania|Jordan|Amman|JOD (Dinar Yordania)|962|Asia
Lebanon|Lebanon|Beirut|LBP (Pound Lebanon)|961|Asia
English|United Kingdom|London|GBP (Pound Sterling)|44|Europe
Irlandia|Ireland|Dublin|EUR (Euro)|353|Europe
Prancis|France|Paris|EUR (Euro)|33|Europe
Germany|Germany|Berlin|EUR (Euro)|49|Europe
Italy|Italy|Roma|EUR (Euro)|39|Europe
Spain|Spain|Madrid|EUR (Euro)|34|Europe
Portugal|Portugal|Lisboa|EUR (Euro)|351|Europe
Netherlands|Netherlands|Amsterdam|EUR (Euro)|31|Europe
Belgia|Belgium|Brussel|EUR (Euro)|32|Europe
Swiss|Switzerland|Bern|CHF (Franc Swiss)|41|Europe
Austria|Austria|Wina|EUR (Euro)|43|Europe
Swedia|Sweden|Stockholm|SEK (Krona Swedia)|46|Europe
Norwegia|Norway|Oslo|NOK (Krone Norwegia)|47|Europe
Denmark|Denmark|Kopenhagen|DKK (Krone Denmark)|45|Europe
Finlandia|Finland|Helsinki|EUR (Euro)|358|Europe
Polandia|Poland|Warsawa|PLN (Zloty)|48|Europe
Ceko|Czechia|Praha|CZK (Koruna Ceko)|420|Europe
Hungaria|Hungary|Budapest|HUF (Forint)|36|Europe
Yunani|Greece|Athena|EUR (Euro)|30|Europe
Russia|Russia|Moskow|RUB (Rubel)|7|Europe/Asia
Ukraina|Ukraine|Kyiv|UAH (Hryvnia)|380|Europe
Rumania|Romania|Bukares|RON (Leu)|40|Europe
Egypt|Egypt|Kairo|EGP (Pound Egypt)|20|Africa
Africa South|South Africa|Pretoria|ZAR (Rand)|27|Africa
Nigeria|Nigeria|Abuja|NGN (Naira)|234|Africa
Kenya|Kenya|Nairobi|KES (Syiling Kenya)|254|Africa
Ethiopia|Ethiopia|Addis Ababa|ETB (Birr)|251|Africa
Maroko|Morocco|Rabat|MAD (Dirham Maroko)|212|Africa
Aljazair|Algeria|Aljir|DZD (Dinar Aljazair)|213|Africa
Tunisia|Tunisia|Tunis|TND (Dinar Tunisia)|216|Africa
Ghana|Ghana|Accra|GHS (Cedi)|233|Africa
Tanzania|Tanzania|Dodoma|TZS (Syiling Tanzania)|255|Africa
America Serikat|United States|Washington, D.C.|USD (Dolar AS)|1|America North
Kanada|Canada|Ottawa|CAD (Dolar Kanada)|1|America North
Meksiko|Mexico|City Meksiko|MXN (Peso Meksiko)|52|America North
Kuba|Cuba|Havana|CUP (Peso Kuba)|53|America North
Brasil|Brazil|Brasilia|BRL (Real)|55|America South
Argentina|Argentina|Buenos Aires|ARS (Peso Argentina)|54|America South
Cile|Chile|Santiago|CLP (Peso Cile)|56|America South
Kolombia|Colombia|Bogota|COP (Peso Kolombia)|57|America South
Peru|Peru|Panch|PEN (Sol)|51|America South
Venezuela|Venezuela|Caracas|VES (Bolivar)|58|America South
Australia|Australia|Canberra|AUD (Dolar Australia)|61|Oseania
New Zealand Naya|New Zealand|Wellington|NZD (Dolar New Zealand Naya)|64|Oseania
Papua Nugini|Papua New Guinea|Port Moresby|PGK (Kina)|675|Oseania
Fiji|Fiji|Suva|FJD (Dolar Fiji)|679|Oseania`
  .split('\n')
  .map((l) => {
    const [id, en, ibukota, uang, kode, benua] = l.split('|')
    return { id, en, ibukota, uang, kode, benua }
  })

module.exports = { NEGARA }
