// Load karein .env automatic, Baghair zaroorat hai install package izafi (nahi zaroorat hai npm install dotenv)
try {
  const __fs = require('fs');
  const __path = require('path');
  const __envPath = __path.join(__dirname, '.env');
  if (__fs.existsSync(__envPath)) {
    __fs.readFileSync(__envPath, 'utf8').split(/\r?\n/).forEach((line) => {
      const t = line.trim();
      if (!t || t.startsWith('#')) return;
      const i = t.indexOf('=');
      if (i === -1) return;
      const k = t.slice(0, i).trim();
      let v = t.slice(i + 1).trim();
      if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) v = v.slice(1, -1);
      if (!(k in process.env)) process.env[k] = v;
    });
  }
} catch (e) {}

// cr: Abdul MD
/*
 ┌──────────────────────────────────────────────────────────────────┐
 │ SETTINGS — akela file Bot Settings (gaya global.*) │
 │ Change karein → save karein → restart bot. │
 │ ⚠️ Send mat karein/screenshot is File: contains Secret Key. │
 └──────────────────────────────────────────────────────────────────┘

 TABLE OF CONTENTS
 1. Identity & Sticker
 2. Menu & Display (thumbnail, Animation, audio)
 3. Mode rich / Display Card
 4. Contact & Channel
 5. Group
 6. Downloader
 7. API key (tamam key ek jagah par)
 8. Base URL API
 9. Extra Features (GitHub, Telegram, API main plugins.zip)
 10. Payment gateway (AutoOrder QRIS)
 11. Panel Pterodactyl, VPS, SMM
 12. AI
 13. Wagera & Bot Messages
*/


// ════════════════════════════════════════════════════════════════
// 1. IDENTITY & STICKER
// ════════════════════════════════════════════════════════════════
global.botname       = 'Abdul MD'      // naam bot
global.ownername     = 'Abdul MD'      // naam owner
// Strict Number Roles (override via Railway environment variables)
global.OWNER_NUMBER         = String(process.env.OWNER_NUMBER || '923554604588').replace(/\D/g, '')
global.ownernumber          = global.OWNER_NUMBER // Alias for legacy plugins (always synced with OWNER_NUMBER)
global.DATA_DIR             = String(process.env.DATA_DIR || '').trim() // Optional Railway Volume root (e.g. /app/data)
global.owner         = []                     // owner Izafi, mis. ['62812xxxxxxx'] (ya istemal karein .addowner / .claimowner)
global.prefix        = '.'
global.lang = 'ur'                   // Language Reply bot: 'en' = English (automatic tarjuma karein) | 'id' = Indonesia asli
global.sessionName   = 'session'              // naam folder Session login (mat tabdeel kiya gaya agar bot ho chuka login)
global.pairingNumber = ''                     // number WA bot ke liye pairing code, mis. '628123456789' (khali = poocha jayega console mein, sirf agar abhi nahi login)
global.pairingCode = 'ABDULMD1'                  // custom 8-char pairing code (A-Z / 0-9). 'random' = official random code. .env PAIRING_CODE overrides
global.packname      = 'Abdul MD'      // naam pack Sticker
global.author        = 'Abdul MD'      // author Sticker
global.stickerPack   = { packname: 'Abdul MD', author: 'Abdul' }   // istemal hota hai feature Sticker izafi
global.footer        = 'By Abdul MD'
global.credit        = 'Abdul MD'        // kredit Creator script (show Menu mein)


// ════════════════════════════════════════════════════════════════
// 2. MENU & DISPLAY
// ════════════════════════════════════════════════════════════════
// ---- Thumbnail ----
global.thumbnail    = './media/thumbnail.jpg'   // Photo thumbnail bot: link https://... Ya path local './media/thumbnail.jpg' (khali = tasveer default)
global.thumbnailGif = false                   // true = menu use karta hai GIF/video neeche | false = sirf Photo
global.thumbnailvid = ''                      // Source GIF: link .mp4 Ya path local './media/thumbnail.mp4' (link Dead → automatic Photo)
global.fotoreply    = 'https://img3.pixhost.to/images/6927/798844258_media_1793795404996.jpg'   // Photo reply Fake (khali = istemal karein global.thumbnail). Badlein ke zariye .tabdeel karein reply
global.music        = 'https://cdn.nekohime.site/file/j8n4a9q4.mp4'   // awaz note baad menu ('' = off)

// ---- Alur .menu / .allmenu ----
// "Load ho raha hai ." → "Load ho raha hai .." → "Load ho raha hai ..." → "Load ho raha hai Complete ✓" (paigham di-EDIT) → menu asli → audio.
global.menuLoading      = false                // true = Animation load ho raha hai pehle menu | false = seedha menu
global.menuLoadingDelay = 120                 // pause har frame Animation (milidetik)
global.menuWithAudio    = true                // true = bhejein audio exact neeche menu | false = menu sirf
global.menuAudio        = './media/menu.mp3'  // path local Ya link https://... (file local nahi maujood hai → istemal karein global.music)
global.menuAudioPtt     = false               // true = audio ke taur par awaz note | false = audio normal
global.menuCommands     = ['menu', 'help', 'allmenu']   // command jo use karta hai alur ye
global.menuFlowMainOnly = true                // true = sirf .menu/.allmenu polos (chunein category ke zariye Button nahi repeat kar raha hai Animation & audio)
global.menuPromo        = '✦ Abdul MD • Roman Urdu Edition • .ref se Free Premium & 2-Din WhatsApp Connect paayein!'   // text sab se neeche mein sab menu ('' = Dead)


// ════════════════════════════════════════════════════════════════
// 3. MODE RICH / DISPLAY CARD
// ════════════════════════════════════════════════════════════════
global.richMode       = true                  // paigham bertombol/carousel | false = text normal
global.richHints      = true                  // Hint "reply karein paigham ye ke sath number" mein Card bertombol
global.richNative     = true                  // true = rich HTML ASLI (default) | false = band karein paksa (Reply toh text)
global.richAutoRender = true                  // true = Card rich seedha show baghair Button "Download karein" | false = perilaku purana

global.uiMode   = 'text'                      // 'rich' = Card RICH HTML | 'text' = text normal. Badlein ke zariye chat: .uimode rich / .uimode text
global.uiTheme  = 'koboy'                   // Theme Card rich: koboy (default) | obsidian | angker | Jahannam | Demon | aurora | sunset | ocean | emerald | sakura | gold | ruby | mono. Badlein ke zariye chat: .tema rich <naam>
global.uiCopy   = 'auto'                      // Button Copy karein mein mode rich: 'auto' (nateeja contains data) | 'all' (sab Reply) | 'off'
global.uiPlain  = []                          // command jo Fixed text normal, mis. ['ai', 'hash']
global.uiRestyle = true                      // true = bingkai ╭─「 」┃ default engine doosra tabdeel kiya gaya toh gaya Abdul MD (unwan mota + butir) | false = kya maujoodgi
global.uiBotJid = '867051314767696@bot'       // JID bot ke liye paigham rich (sama jaise mein ytPlayer)
global.uiMenuBanner = false                   // true = banner Photo upar Card menu rich (Theme koboy: assets/koboy-banner.jpg, Theme doosra: thumbnail)
global.uiBanner       = false                 // false = baghair Photo banner mein Card (Card zyada halka, nahi kepotong waqt bheja gaya)
global.uiNavButtons = false                   // true = dikhayein Button native "Tap Here!" neeche Card menu
global.uiTapLink    = false                   // true = tap command mein Card open kar raha hai chat bot ke sath command filled (wa.me)


// ════════════════════════════════════════════════════════════════
// 4. CONTACT & CHANNEL
// ════════════════════════════════════════════════════════════════
global.ig       = 'vnzgg85'
global.tele     = 'Abdul MD'
global.saluran  = 'https://whatsapp.com/channel/0029Vb7JOvhEwEjnQgO8Ui3d'
global.wagc     = 'https://chat.whatsapp.com/FMD3px1d5iQ9cxY18SEkZs'
global.channel  = '120363424132521336@newsletter'   // JID channel ke liye label "Diteruskan" ('' = off)
global.channeln = 'Abdul MD'                 // naam channel ke liye label tsb

// ════════════════════════════════════════════════════════════════
//  5. Group
// ════════════════════════════════════════════════════════════════
global.antilink  = { maxWarn: 3 }             // baad N warning pelanggar nikala gaya (0 = sirf delete karein + warning)
global.warnLimit = 3                          // limit .warn / antibadword pehle nikala gaya (bot zaroori hai admin)


// ════════════════════════════════════════════════════════════════
//  6. DOWNLOADER
// ════════════════════════════════════════════════════════════════
global.downloader = {
  maxMB: 500,                                 // limit Size file
  maxImages: 10,                              // limit Photo/slide per Request
  ytQuality: '720',                           // 360 / 480 / 720 / 1080
  cobalt: { url: '', apiKey: '' },            // opsional (instance cobalt milikmu)
  scriptmind: true,                           // YouTube ke zariye scriptmind.co
  ytultra: true,                              // YouTube ke zariye ytultra.com
  cobaltPool: true,                           // cobalt komunitas (instances.cobalt.best)
  scrapers: true,                             // TikTok (mobile API, snaptik) & Instagram (savefromins, instaloadr)
  ytdlp: {
    path: '',                                 // khali = automatic
    cookies: '',                              // path cookies.txt (ya bhejein ke zariye .ytcookies)
    proxy: '',                                // mis. 'http://user:pass@host:port' (ya .ytdlp proxy)
    autoInstall: true,
    maxMinutes: 30
  }
}


// ════════════════════════════════════════════════════════════════
// 7. API KEY — sab key feature dikumpulkan yahan
// Fill karein darmiyan Sign kutip → save karein → restart bot.
// Khali = feature Related reply kar raha hai "zaroorat hai apikey" (bot nahi crash).
// ════════════════════════════════════════════════════════════════
// ---- AI & talash ----
global.geminikey   = process.env.GEMINI_API_KEY || ''   // Google Gemini   → https://aistudio.google.com/apikey (Free). Istemal hota hai: vision/nanobanana, .aiagent, AI tasveer
global.groqkey     = process.env.GROQ_API_KEY || ''   // Groq            → https://console.groq.com/keys (Free). Istemal hota hai: .transkrip, .aiagent
global.aquakey     = process.env.AQUA_API_KEY || ''                                  // Free-RestAPI    → https://free-restapi.biz.id . Istemal hota hai: .ai-models .kimi-vision .talkingphoto .age-detection .gpt2image
global.fishkey     = ''                       // Fish Audio      → https://fish.audio (menu API Keys). Istemal hota hai: awaz AI
global.youtubekey  = ''                       // YouTube Data v3 → https://console.cloud.google.com . Istemal hota hai: talash YouTube Official

// ---- Downloader & media ----
global.loaderkey   = process.env.LOADER_API_KEY || ''   // loader.to/savenow → https://loader.to . Istemal hota hai: .ytmp3 .ytmp4
global.topmediakey = process.env.TOPMEDIA_API_KEY || ''     // TopMedia → scraper media. Badlein agar owner layanan de raha hai key naya
global.anabotkey   = 'freeApikey'             // Anabot       → https://anabot.my.id (key Public 'freeApikey'). Istemal hota hai: .ringtone .izen, downloader Reserve
global.miftahkey   = 'miftah'                 // Miftahganzz  → https://api.miftahganzz.my.id (key Public). Istemal hota hai: downloader Twitter Reserve
global.cukikey     = 'cuki-x'                 // Cuki API     → https://api.cuki.biz.id (key Public 'cuki-x'). Istemal hota hai: .pin .pap .lahelu .susutaro .hotline wagera

// ---- Maker, Sticker & hiburan ----
global.lolkey      = process.env.LOLHUMAN_API_KEY || ''   // LoLHuman → https://api.lolhuman.xyz (Dashboard). Istemal hota hai: .superhero .stikerwa .kannabrat .ohno .meme2 .meme3 .pacarsertifikat .facedetector
global.neoxrkey    = process.env.NEOXR_API_KEY || ''     // Neoxr    → https://api.neoxr.eu (dashboard). Istemal hota hai ±90 feature: .attp2 .emojimix .getmusik .carimusik .pixiv .bingimage .jadwalbola wagera
global.theresavkey = process.env.THERESAV_API_KEY || ''                  // Theresav → https://api.theresav.biz.id . Istemal hota hai: .bratcewek2 .animebrat2 .animebrat3
global.fgsikey     = ''                       // FGSI     → https://fgsi.dpdns.org (format fgsiapi-xxxx). Istemal hota hai: .sora2 wagera
global.fireflykey  = ''                       // Firefly  → https://firefly.maiku.my.id . Istemal hota hai: .pinvid .text2img .npmstalk .ytstalk
global.albykey     = ''                       // Alby     → https://albyoffc.my.id (format albymd-xxxx). Istemal hota hai: .suppbypass
global.xrinakey    = ''                       // Xrina    → https://apiii-xrina.vercel.app (request karein Owner ko API). Istemal hota hai: .rch (react channel)
global.btc         = ''                       // BetaBotz → https://api.betabotz.eu.org (format btz-xxxx). Istemal hota hai feature nateeja port jo memanggil api.betabotz
global.xyro        = ''                       // Xyroinee → https://api.xyroinee.xyz (menu Profile/Dashboard). Istemal hota hai feature nateeja port jo memanggil api.xyroinee
global.izzxdkey    = process.env.IZZXD_KEY || ''

// ---- Layanan doosra ----
global.jasaotpkey  = ''                       // JasaOTP  → https://jasaotp.id (menu API). Istemal hota hai: .nokos Version JasaOTP
global.pitucodekey = ''            // PituCode → https://api.pitucode.com . Istemal hota hai: .ceknamadana (check karein naam e-wallet)

// ---- Collection key (read kiya gaya plugin ke zariye global.apiKeys.<naam>) ----
global.apiKeys = {
  // key sirf feature khaas
  kyzz: 'kyzz87061175',                       // MANDATORY ke liye: .brat(black/green/pink/gojo/v2/vermeil/vid*) .qc .ssweb .twitstalk
  azbry: '',                                  // .spotifydl (agar API- requesting key)
  siputzx: '',
  covenant: '',                               // .melolo (agar penyedia API requesting key)
  obscura: '',                                // api.obscuraworks.org → .nikparser
  vercel: process.env.VERCEL_TOKEN || '', // token Vercel → .deploy (owner)
  shoppanel: process.env.SHOPPANEL_API_KEY || '',   // reseller API panel → .produkpanel .belipanel .cekpay wagera.
  vamx: process.env.VAMX_API_KEY || '',                      // .nftoken .netflixtoken .nftv (key default feature; badlein agar ke paas hai khud)
  rchv2: '',                                                              // .rchv2 (react channel v2, VamxAPI) -> score asli maujood hai mein .env (RCHV2_API_KEY)
  // se list upar
  lolhuman: global.lolkey,   betabotz: global.btc,        xyroinee: global.xyro,
  neoxr: global.neoxrkey,    cuki: global.cukikey,        anabot: global.anabotkey,   theresav: global.theresavkey,
  miftah: global.miftahkey,  fgsi: global.fgsikey,        alby: global.albykey,       xrina: global.xrinakey,
  firefly: global.fireflykey, aqua: global.aquakey,       gemini: global.geminikey,
  groq: global.groqkey,      jasaotp: global.jasaotpkey,  fishaudio: global.fishkey,  youtube: global.youtubekey,
  topmedia: global.topmediakey, loaderto: global.loaderkey, pitucode: global.pitucodekey
}


// ════════════════════════════════════════════════════════════════
// 8. BASE URL API (badlein agar Address penyedia changed)
// ════════════════════════════════════════════════════════════════
global.APIs = {
  kyzz: 'https://api.kyzzz.xyz',
  siputzx: 'https://api.siputzx.my.id',
  azbry: 'https://api.azbry.com',
  deline: 'https://api.deline.web.id',        // .bratcewek
  rchv2: ''                                   // .rchv2 -> score asli maujood hai mein .env (RCHV2_URL)
}


// ════════════════════════════════════════════════════════════════
//  9. Feature Izafi
// ════════════════════════════════════════════════════════════════
// ---- API bunyadi feature se plugins.zip (±200 feature ai/downloader/maker/game/wagera) ----
// Use karta hai ek penyedia REST API ke zariye global.web + global.apikey.vxapi.
// Key khali = feature Related reply kar raha hai error se server. Badlein global.web agar domain penyedia API aap farq.
global.web    = 'https://api.jerexd.my.id'
global.apikey = { vxapi: process.env.VXAPI_KEY || '' }

// ---- GitHub & Telegram ----
global.ghTokens = ''                          // token GitHub (classic, scope: gist + repo) → .gist .upgh/.url/.cdn .tabdeel karein
global.userGh   = ''                          // username owner token (repo CDN cdn1..cdn5 banaya gaya automatic)
global.tgToken  = process.env.TELEGRAM_BOT_TOKEN || ''   // token bot Telegram (se @BotFather) → .sticketele


// ════════════════════════════════════════════════════════════════
// 10. PAYMENT GATEWAY (AutoOrder QRIS)
//     Docs: https://auto-order.alxzyy.my.id/docs — QRIS automatic (order Shop, topup balance bot, premium)
// ════════════════════════════════════════════════════════════════
global.autoorder = { enabled: false, apiKey: '', premium: {} }

// ════════════════════════════════════════════════════════════════
// 10. REFERRAL SYSTEM & 2-DAY WHATSAPP CONNECT (ABDUL MD)
// ════════════════════════════════════════════════════════════════
global.referral = {
  enabled: true,
  premiumDaysPerRef: 2,      // Har 1 kamyab referral par 2 din ka Premium
  connectMaxDays: 2,         // WhatsApp Connect pass max 2 din (48 ghante)
  minRefsForConnect: 1,      // 2-din WhatsApp Connect ke liye 1 referral credit
  welcomeBonusHours: 6       // Naye user ko code lagane par 6 ghante ka Premium bonus
}


// ════════════════════════════════════════════════════════════════
// 11. PANEL PTERODACTYL, VPS, SMM
// ════════════════════════════════════════════════════════════════
// ---- Pterodactyl multi-server (v1–v5) ----
// Istemal hota hai: cadminv1..v5, listserverv1..v5, delserverv1..v5, serverinfov1..v5, listadminv1..v5, deladminv1..v5, gcseller, rolemanager
// Empty karein domain/apikey server jo nahi istemal hota hai. ownerPanels/sellers = number (baghair +) jo ijazat mengelola panel.
global.pterodactyl = {
  ownerPanels: [],
  sellers: [],
  server1: { domain: '', apikey: '', capikey: '', egg: 15, nestid: 5, location: 1 },
  server2: { domain: '', apikey: '', capikey: '', egg: 15, nestid: 5, location: 1 },
  server3: { domain: '', apikey: '', capikey: '', egg: 15, nestid: 5, location: 1 },
  server4: { domain: '', apikey: '', capikey: '', egg: 15, nestid: 5, location: 1 },
  server5: { domain: '', apikey: '', capikey: '', egg: 15, nestid: 5, location: 1 }
}

// ---- VPS DigitalOcean (.createvps .listvps .cekvps .delvps) ----
global.digitalocean = {
  token: '',                                  // API token DigitalOcean (khali = feature VPS off)
  region: 'sgp1',
  ownerPanels: [],
  sellers: []
}

// ---- SMM / suntik sosmed (.smmorder .smmservices .smmstatus) ----
global.alipshop = { baseUrl: '', apiKey: '' } // khali = feature SMM show kar raha hai warning abhi nahi configured


// ════════════════════════════════════════════════════════════════
// 12. AI (.ai)
// ════════════════════════════════════════════════════════════════
global.ai = {
  provider: 'openai',                         // 'openai' (kompatibel OpenAI/OpenRouter/Groq) | 'anthropic' (Claude Official)
  url: 'https://api.openai.com/v1/chat/completions',
  apiKey: '',                                 // FILL KAREIN YAHAN. Khali = istemal karein layanan Free (Pollinations)
  model: 'gpt-4o-mini',                       // ke liye anthropic mis. 'claude-sonnet-5-5'
  free: { url: 'https://gen.pollinations.ai/v1/chat/completions', model: 'openai' },
  system: 'Aap Abdul MD hain, ek dostana aur madadgar WhatsApp assistant. Mukhtasar aur saaf jawab dein. Hamesha Roman Urdu mein jawab dein.'
}


// ════════════════════════════════════════════════════════════════
// 13. WAGERA & Paigham BOT
// ════════════════════════════════════════════════════════════════
global.weather = { name: 'Lahore, Pakistan', lat: 31.5204, lon: 74.3587 }

global.mess = {
  error: {
    fitur: "❌ Is *Command* mein koi *Error* aa gaya hai! Meherbani kar ke dobara try karein ya *Owner* ko report karein."
  },
  only: {
    group: "Hmph! 😤 Ye feature sirf group ke andar istemal ho sakta hai! Private chat mein nahi chalega!",
    owner: "Ye feature sirf Abdul MD Owner ko ke liye hai.",
    admin: "Ruko zara! 😤 Ye feature sirf group admins ke liye hai. Aap is group Admin ko nahi hain!",
    badmin: "Main kaise kaam karun jab aap ne mujhe Admin hi nahi banaya? 💢 Pehle mujhe group ka Admin banayein, phir madad karunga!"
  }
}
