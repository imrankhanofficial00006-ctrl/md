// cr: Abdul MD
// Abdul MD: save karein score global ka bot bunyadi pehle config runtime ye walking
const __orig = {}
for (const k of ["owners","ownername","nomorbot","namebot","nameSaluran","idSaluran","creator","Version","paircode","platforms","botMode","grupbot","buttonMode","public","publicTelegram","autoLidToJid","hanyaTerdaftar","wajibDaftar","bebasDaftar","replyCardOn","dbEngine","pconly","gconly","anticall","autoblockpm","autoblockwhitelist","autoblockmsg","autoreactsw","autoreactemoji","autoreadsw","autoreadgc","autoreadpc","autotyping","autorecordvn","multiplier","prefix","mess","Feature","extra","extraFitur","audioMenu","stickerPack","APIs","APIKeys","termai","autoai","premku","tokengh","belipanel","vercel","telegram","optimizer","antiban","qrisStatic","merchantGw","sociabuzz","sewamode","sewaAutoLeave","sewaPlans","storeProducts","storeFetch","thumb"]) if (globalThis[k] !== undefined) __orig[k] = globalThis[k]
import chalk from 'chalk'

// Save karein file ye → bot reload automatic.

// ═══════════════ IDENTITY ═══════════════
global.owners = []
global.ownername = 'Abdul MD'
global.nomorbot = ''
global.namebot = "Abdul MD"
global.nameSaluran = "Abdul MD"
global.idSaluran = ""
global.creator = "Abdul MD"
global.versi = "8.0.0"
global.paircode = "ABDULMD1"

// ═══════════════ BOT ═══════════════
global.platforms = { whatsapp: true, telegram: true }   // telegram dilewati agar token khali

// Mode feature: 'all' = sab category on (default). Fill karein naam folder plugin
// (dekhein folder mein mein plugins/, mis. 'store', 'rpg') ke liye membatasi bot
// sirf melayani 1 category wo banayein sab shakhs (owner hamesha lolos).
// Sakta hai bhi change kiya ja sakta hai ke zariye command .botmode baghair edit file ye.
global.botMode = 'all'

global.grupbot = false           // sirf melayani group di list .grupbot
global.buttonMode = true        // true = mode istemal karein button (menu, store, wagera) | false = mode baghair button, sab toh text normal
global.public = true           // WhatsApp: true = sab shakhs | false = owner sirf
global.publicTelegram = true    // Telegram: true = sab shakhs | false = owner sirf
global.autoLidToJid = true      // auto convert LID → JID

global.hanyaTerdaftar = true    // sirf user Registered jo save hota hai database mein
global.wajibDaftar = true       // sab feature plugin mandatory .list pehle
global.bebasDaftar = ['daftar', 'xp-register', 'unreg', 'xp-unregister', 'unregister']   // ijazat istemal hota hai baghair list

global.replyCardOn = true       // m.reply show ke taur par reply card
global.dbEngine = 'sqlite'      // 'sqlite' (automatic JSON agar nakaam) | 'json'
global.pconly = false           // sirf private chat
global.gconly = false           // sirf group
global.anticall = "off"         // off | reject karein | block
global.autoblockpm = false        // auto block kaun pun (is ke ilawa owner) jo chat Private ke bot
global.autoblockwhitelist = []   // number jo ijazat PM bot baghair blocked, misaal: ['6281234567890']
global.autoblockmsg = ''         // paigham pehle blocked (khali = nahi bhejein paigham)

global.autoreactsw = false       // auto react story/status WhatsApp
global.autoreactemoji = '🥰'    // emoji ke liye auto react story
global.autoreadsw = false        // auto dekhein story/status WhatsApp
global.autoreadgc = false        // auto read karein paigham group (centang Blue)
global.autoreadpc = false        // auto read karein paigham private chat (centang Blue)
global.autotyping = false         // auto "ho raha typing kar rahe hain..." waqt maujood hai paigham dakhil hon
global.autorecordvn = true      // auto "ho raha merekam awaz..." waqt maujood hai paigham dakhil hon (agar autotyping bhi true, selected Random)

global.multiplier = 38          // RPG: makin bada, level makin mushkil
global.prefix = ["", ".", "!", ","]

// global.updateUrl = ""        // link zip ke liye .updatebot
// global.updateToken = ""      // token GitHub (repo private)

global.mess = {
    wait: "Thora intezar karein ya, dobara main urus pehle...",
    owner: "Ye Feature sirf sakta used ki taraf se owner.",
    admin: "Sirf admin. Baad mein main kena omel agar nekat!",
    premium: "Jo ye sirf premium. Interesting , lekin abhi nahi sakta~",
    group: "Ye Feature sirf Road andar Group ya!",
    private: "Ye Feature sirf use ho sakta hai mein private chat ya!"
}

// ═══════════════ Feature Izafi (.setfitur) ═══════════════
// ON/Dead har feature .setfitur sakta hai configured se sini bhi. Command .setfitur chat mein jeet gaye
// upar score yahan (pahunch gaya mein-reset). Option doosra (pajak, Fee, ghanta, wagera) bhi sakta hai filled yahan.

global.fitur = {
    marketplace: { on: false },        // .market .mjual .mbeli
    eventShop: { on: false },          // .eventshop .eventbuy
    reward: { streak: { on: false } }, // bonus streak .harian/.mingguan
    clan: { on: false },               // .clan
    lbMingguan: { on: false },         // leaderboard Weekly
    antidelete: { on: false },         // paigham delete kiya gaya -> owner/chat asal
    antiedit: { on: false },           // paigham diedit -> owner/chat asal
    antiviewonce: { on: false },       // bohot dekhein -> owner/chat asal
    logCommand: { on: false },         // catat command jo istemal hota hai
    laporanHarian: { on: false },      // summary Daily Owner ko
    blacklist: { on: false }           // fill karein ke zariye .setfitur blacklist add karein ...
}

global.extra = {
    jamBahagia: { on: false },  // Reward dikali pengali ghanta khaas
    misi: { on: false },        // Daily Quest (.misi)
    referral: { on: false }     // invite dost (.invite)
}

global.extraFitur = {
    turnamen: { on: false },  // Tournament Weekly deliver clan
    badge: { on: false },     // badge pencapaian user
    trial: { on: false }      // trial premium (.trial)
}

// ═══════════════ MEDIA ═══════════════
global.audioMenu = "https://cdn.zass.in/DtCQB2nUiE.mp3"
global.kthumb = {
    utama: "https://cdn.zass.in/tlQJc8Qp8I.jpg",
    menu: "https://cdn.zass.in/tlQJc8Qp8I.jpg",
    store: "https://cdn.zass.in/IZwNuHsCYw.jpg",
    videoMenu: "https://cdn.zass.in/8yaSI5BefZ.mp4",
    docMenu: "https://cdn.zass.in/ztGCbJeVZV.pdf"
}
global.stickerPack = {
    packname: global.namebot,
    author: `\nMade By Abdul MD\nBot: ${global.nomorbot}\n\n\n\n\n\n${global.namebot}`
}

// ═══════════════ API & TOKEN ═══════════════
global.APIs = { yann: '' }
global.APIKeys = { '': 'YOUR-APIKEY' }

// Termai API (plugins/ai/termai-*.js) — key taken se https://termai.cc, ya env TERMAI_KEY
global.termai = { url: 'https://api.termai.cc', key: process.env.TERMAI_KEY || '' }
global.autoai = { name: global.namebot, aliases: [], persona: '', voice: 'cute voice' }

// Premku (plugins/premku) — key lein mein https://premku.com, ya env PREMKU_API_KEY
global.premku = { apiKey: process.env.PREMKU_API_KEY || '' }

global.tokengh = ""   // GitHub (.setghtoken)

// Reseller Panel — key bhi sakta hai ke zariye env BELIPANEL_API_KEY
// lein key se penyedia reseller panel (menu developer)
global.belipanel = {
    url: "https://zanspiwptero.shoppanel.my.id",
    apiKey: process.env.BELIPANEL_API_KEY || process.env.KUREZAPANEL_API_KEY || "",
    panelUrl: ""                // panel default ke liye cekserver / renew (ijazat khali)
}

global.vercel = {
    token: process.env.VERCEL_TOKEN || "",
    teamId: ""                  // fill karein sirf agar deploy ke Team
}

global.telegram = {
    token: "",   // @BotFather ya env TELEGRAM_TOKEN
    owners: [],       // ID number (bhejein /myid ke bot)
    dropPending: true,          // abaikan paigham numpuk waqt bot Dead
    maxAgeSec: 0,               // abaikan paigham zyada boodha se N second (0 = off)
    registerCommands: true,     // register karein /menu, /myid, /ping
    hideCategories: ['rich', 'rpg', 'relationship', 'user', 'fun', 'clan', 'economy'],   // nahi show & nahi direspon mein Telegram

    // Promo ke sab user jo kabhi /start (stop ke zariye /stop)
    promo: {
        enabled: true,
        perDay: 2,              // kali bhejein per din
        minGapHours: 6,         // Distance Min deliver kiriman
        windowStart: 8,         // ghanta bhejein Random (WIB): se ...
        windowEnd: 22,          // ... pahunch gaya
        buttons: true           // Button "Khareedein Panel" & "Menu"
        // texts: ["text 1", "text 2"] // opsional: badlein text default
    }
}

// ═══════════════ PERFORMA ═══════════════
global.optimizer = {
    maxMsgAgeSec: 0,            // 0 = paigham purana nahi kabhi dilewati
    maxPendingPerChat: Infinity,
    memSoftRatio: 1,            // 1 = pembersihan Memory nahi kabhi Road
    memHardRatio: 1,
    rssHardRatio: 1,
    connectStuckMs: 86_400_000, // watchdog reconnect waqt "connecting"
    deadSocketMs: 86_400_000,   // watchdog reconnect waqt websocket Dead
    tmpMaxAgeMs: 86_400_000,    // file temp delete kiya gaya baad 1 din
    quiet: false
}

global.antiban = {
    minDelayMs: 1200,           // pause Min deliver paigham
    maxDelayMs: 3200,           // pause Max (Random)
    perMinute: 20,              // Max paigham bahir niklein / minute
    perChatPerMinute: 10        // Max per chat / minute
}

// ═══════════════ PAYMENT ═══════════════
global.qrisStatic = ""

// QRIS GoPay automatic (.order) — token = INTERNAL_TOKEN di Vercel
global.merchantGw = {
    url: "",
    token: "",
    storeName: "Abdul MD",
    ttlMin: 10,                 // order hangus agar abhi nahi paid (minute)
    graceMin: 45,               // Fixed checked baad hangus (minute)
    pollSec: 8,                 // pause check karein waqt maujood hai jo awaited (second)
    idlePollSec: 30,            // pause check karein waqt khamosh (second)
    notifyIncoming: true,       // notif Owner ko har paise dakhil hon
    donateMax: 10000000,        // Max Donate per Transaction
    donateChannel: ""           // ID Channel WhatsApp ke liye notif Donate dakhil hon, misaal: "120363xxxxxxxxxxxx@newsletter"
                                // khali = nahi bhejein ke Channel | bot zaroori hai admin/owner Channel, agar nahi hai nahi bheja gaya
}

global.sociabuzz = { username: '' }

// ═══════════════ RENT BOT ═══════════════
global.sewamode = false         // true = group mandatory Rent
global.sewaAutoLeave = false    // true = bahir niklein automatic waqt Rent khatam

// din: null = permanen | istemal karein: .sewa Monthly
global.sewaPlans = [
    { id: "harian",   nama: "1 Day",   hari: 1,    harga: 2000 },
    { id: "mingguan", nama: "7 Day",   hari: 7,    harga: 5000 },
    { id: "bulanan",  nama: "30 Day",  hari: 30,   harga: 10000 },
    { id: "3bulan",   nama: "90 Day",  hari: 90,   harga: 20000 },
    { id: "permanen", nama: "Permanen", hari: null, harga: 50000 }
]

// ═══════════════ SHOP ═══════════════
// Key = code Product (.order <kode>) | cat: script / web / jasa / doosra
// Opsional: demo (link) | deliver (link/text bhejein automatic baad lunas) | file (naam file di lib/store/script/)
// url (link script, taken automatic phir bheja gaya bot ke taur par ZIP baad lunas)
// url sakta hai: GitHub (repo / tree), GitLab, Google Drive, Dropbox, MediaFire, Pixeldrain, ya link seedha file mein kya sirf.
// Agar file nahi hai ZIP, bot membungkusnya toh ZIP. Agar `file` bhi filled, wo toh naam ZIP (aur Reserve agar URL error).
//   Misaal: "sc-haimiya": { name: "...", qeemat: 25000, cat: "script", url: "https://github.com/user/repo" }
//   Tes baghair khareedein: .tesscript <kode>
// Score yahan jeet gaye upar data Saved. Stock (.addstok) nahi terpengaruh.
global.storeProducts = {
    "sc-abdul-update": {
        name: "Script Bot Abdul MD Free Update",
        price: 20000,
        cat: "script",
        url: "",
        file: "AbdulMD-FreeUpdate.zip",
        desc: "Script bot WhatsApp multi device, 2.000+ feature Complete (RPG, game, download, sticker, AI, group, store, wagera)."
    },
    "sc-abdul-noupdate": {
        name: "Script Bot Abdul MD Standard",
        price: 15000,
        cat: "script",
        url: "",
        file: "AbdulMD-Standard.zip",
        desc: "Script bot WhatsApp multi device, 2.000+ feature Complete (RPG, game, download, sticker, AI, group, store, wagera)."
    },
    "web-api": {
        name: "Source Website REST API",
        price: 20000,
        cat: "web",
        url: "",
        desc: "Source code website dokumentasi REST API (login, docs endpoint, Profile, changelog)."
    },
    "web-toko": {
        name: "Source Website Toko Digital",
        price: 85000,
        cat: "web",
        url: "",
        desc: "Source code website Shop Product digital ke sath katalog aur checkout."
    },
    "web-porto": {
        name: "Source Website Portofolio",
        price: 20000,
        cat: "web",
        url: "",
        desc: "Source code website portofolio ek Page, responsif."
    },
    "jasa-bot": {
        name: "Jasa Pembuatan Bot",
        price: 15000,
        cat: "jasa",
        desc: "Bot WhatsApp ke mutabiq kebutuhanmu. Detail dibahas ke zariye chat baad order."
    },
    "jasa-web": {
        name: "Jasa Pembuatan Website",
        price: 20000,
        cat: "jasa",
        desc: "Website ke mutabiq kebutuhanmu. Detail dibahas ke zariye chat baad order."
    },
    "jasa-recode": {
        name: "Jasa Recode & Fix Script",
        price: 10000,
        cat: "jasa",
        desc: "Fix error, penyesuaian feature, ya move base script."
    }
}

// Settings lein script se URL (sab opsional)
global.storeFetch = {
    cacheMin: 30,               // save karein nateeja unduhan (minute); Buyer agla / Next nahi waiting unduhan dobara
    maxMB: 100,                 // limit Size file
    timeoutSec: 120,
    githubToken: ""             // fill karein agar repo GitHub- private
}

// ═══════════════ VPS DIGITALOCEAN ═══════════════
// Token: cloud.digitalocean.com/account/api/tokens (Read & Write)
// Access: owner, Reseller Panel upar, ya number mein sellers / ownerPanels
global.kdigitalocean = {
    token: "",
    region: "sgp1",
    sellers: [],                // ["628xxx"]
    ownerPanels: [],            // ["628xxx"]
    // image: "ubuntu-22-04-x64",

    // Package = command (.vps1g1c <host>)
    plans: {
        vps1g1c: { size: "s-1vcpu-1gb", ram: "1GB", cpu: "1 vCPU" },
        vps2g1c: { size: "s-1vcpu-2gb", ram: "2GB", cpu: "1 vCPU" },
        vps2g2c: { size: "s-2vcpu-2gb", ram: "2GB", cpu: "2 vCPU" },
        vps4g2c: { size: "s-2vcpu-4gb", ram: "4GB", cpu: "2 vCPU" },
        vps8g4c: { size: "s-4vcpu-8gb", ram: "8GB", cpu: "4 vCPU" }
    }
}

// ═══════════════ PANEL PTERODACTYL ═══════════════
// plta = Application API (ptla_...) | pltc = Client API (ptlc_...)
global.kpanel = {
    // Server 1
    domain: "",                 // misaal: https://panel.domainmu.com
    plta: "",
    pltc: "",
    egg: 15,
    nest: 5,
    node: 1,
    location: 1,
    docker: "ghcr.io/parkervcp/yolks:nodejs_22",

    // Server 2 (opsional) → .srv21gb, .cadmin2
    domain2: "",
    plta2: "",
    pltc2: "",
    egg2: 15,
    nest2: 5,
    node2: 1,
    location2: 1,
    docker2: "ghcr.io/parkervcp/yolks:nodejs_22",

    // info Shop mein Card & Receipt
    store: {
        name: "Abdul MD Panel",
        web: "",
        contact: "",            // misaal: wa.me/628xxxxxxxxxx
        expired: "1 Month",
        garansi: "15 Day",
        email: "panel.local",   // email Account: username@<ye>
        terms: [
            "Dilarang memakai script DDoS",
            "Forbidden add kar raha hai egg baghair Permission Owner",
            "Forbidden menyalakan 2FA / create kar raha hai rusuh",
            "Forbidden delete kar raha hai Account admin",
            "Forbidden mengintip / stealing / change kar raha hai script",
            "Violation = blacklist aur Penalty baqi",
            "Simpan data ini sebaik mungkin"
        ]
    },

    // Package = command (.1gb, .2gb, ...) | ram & disk MB, cpu %, 0 = unlimited
    // opsional qeemat (rupiah) → Sale dakhil hon omset (.panelrekap) & ledger Shop
    plans: {
        "1gb":  { ram: 1050,  disk: 3050,  cpu: 30 },
        "2gb":  { ram: 2070,  disk: 2070,  cpu: 60 },
        "3gb":  { ram: 3090,  disk: 3090,  cpu: 90 },
        "4gb":  { ram: 4110,  disk: 4110,  cpu: 120 },
        "5gb":  { ram: 5130,  disk: 5130,  cpu: 150 },
        "6gb":  { ram: 6050,  disk: 6050,  cpu: 180 },
        "7gb":  { ram: 7050,  disk: 7050,  cpu: 210 },
        "8gb":  { ram: 8050,  disk: 8050,  cpu: 240 },
        "9gb":  { ram: 9050,  disk: 9050,  cpu: 270 },
        "10gb": { ram: 10050, disk: 10050, cpu: 300 },
        "unli": { ram: 0,     disk: 0,     cpu: 0 }
    },

    onlyGroup: false            // true = jualan sirf Group mein
}

// ═══════════════ AUTO RELOAD ═══════════════


// ═══════════════ CONFIGURED KI TARAF SE Abdul MD (settings.js) — blok ye menimpa score upar ═══════════════
const __G = globalThis
const __pick = (...v) => v.find((x) => x !== undefined && x !== null && x !== '')
global.namebot = __pick(__G.botname, 'Abdul MD')
global.ownername = __pick(__G.ownername, 'Abdul MD')
global.creator = global.ownername
global.nameSaluran = global.namebot
global.idSaluran = __pick(__G.channel, '')
global.paircode = ''
global.platforms = { whatsapp: true, telegram: false }
global.public = true
global.wajibDaftar = false            // Abdul MD nahi mewajibkan list
global.hanyaTerdaftar = false
global.replyCardOn = false            // Display Reply diurus layer UI Abdul MD
global.dbEngine = 'json'
global.audioMenu = ''
global.sewamode = false
global.grupbot = false
global.botMode = 'all'
global.thumb = undefined
global.kthumb = new Proxy({}, { get: (t, k) => (k in t ? t[k] : __G.thumbnail || '') })
Object.defineProperty(global, 'owners', {
  configurable: true,
  get() {
    try {
      const a = [__G.ownernumber, ...[].concat(__G.owner || [])]
      const o = globalThis.__hmOwners ? globalThis.__hmOwners() : []
      return [...new Set([...a, ...o].map((x) => String(x || '').replace(/\D/g, '')).filter(Boolean))]
    } catch { return [] }
  }, set() {}
})
// mess banaya gaya superset agar nahi mematahkan feature Abdul MD doosra
global.mess = Object.assign({ wait: 'Thora intezar karein ya...', sewa: 'Ye Feature sirf Group mein chal sakta hai Rent.', vip: 'Ye Feature sirf VIP.', botAdmin: 'Jadikan bot admin pehle.', mainOwner: 'Sirf owner main.' }, __G.mess || {}, global.mess)
global.kdigitalocean = __G.digitalocean || global.kdigitalocean
if (__G.pterodactyl && typeof __G.pterodactyl === 'object') { try { global.kpanel = Object.assign({}, global.kpanel, __G.pterodactyl) } catch {} }
global.APIs = Object.assign({}, global.APIs || {}, __G.APIs || {})
global.APIKeys = Object.assign({}, global.APIKeys || {}, __G.APIKeys || {})
global.termai = { url: 'https://api.termai.cc', key: process.env.TERMAI_KEY || '' }
global.autoai = { name: global.namebot, aliases: [], persona: '', voice: 'cute voice' }
global.stickerPack = { packname: __pick(__G.packname, global.namebot), author: __pick(__G.author, global.namebot) }

// ── Payment: data ka developer purana DIKOSONGKAN. Fill karein ke zariye settings Abdul MD khud. ──
global.qrisStatic = __pick(__G.qrisStatic, '')
global.merchantGw = { url: '', token: '', storeName: global.namebot, ttlMin: 10, graceMin: 45, pollSec: 8, idlePollSec: 30, notifyIncoming: true, donateMax: 10000000, donateChannel: '' }
global.sociabuzz = { username: '' }
global.storeProducts = {}
global.telegram = Object.assign({}, global.telegram, { token: '', owners: [] })
global.belipanel = { url: 'https://zanspiwptero.shoppanel.my.id', apiKey: process.env.BELIPANEL_API_KEY || '', panelUrl: '' }

// return karein global ka bot bunyadi (config runtime ye nahi ijazat menimpa settings Abdul MD)
const __own = new Set(['owners','mess','APIs','APIKeys','kthumb'])
for (const k of Object.keys(__orig)) {
  if (__own.has(k)) continue
  try { global[k] = __orig[k] } catch {}
}
if (__orig.mess && typeof __orig.mess === 'object') global.mess = Object.assign({}, global.mess, __orig.mess)
if (__orig.APIs && typeof __orig.APIs === 'object') global.APIs = Object.assign({}, global.APIs, __orig.APIs)
if (__orig.APIKeys && typeof __orig.APIKeys === 'object') global.APIKeys = Object.assign({}, global.APIKeys, __orig.APIKeys)
global.kPrefixes = () => [String(globalThis.prefix || '.')]

import { fileURLToPath as __fu } from 'url'
global.kRichDir = __fu(new URL('./plugins/rich/', import.meta.url))
