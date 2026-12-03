// cr: Abdul MD
/**
 * © Kureza MD — Abdul MD V1
 * Header & list Category ke liye MENU TEXT (used agar uiMode = 'text' ya Card rich Failed).
 * Ek jagah ke liye tamam gaya menu Text (v1 / v2 / v3), toh sirf edit is File change karne ke liye tampilannya.
 */

const SC = { a: 'ᴀ', b: 'ʙ', c: 'ᴄ', d: 'ᴅ', e: 'ᴇ', f: 'ꜰ', g: 'ɢ', h: 'ʜ', i: 'ɪ', j: 'ᴊ', k: 'ᴋ', l: 'ʟ', m: 'ᴍ', n: 'ɴ', o: 'ᴏ', p: 'ᴘ', q: 'ǫ', r: 'ʀ', s: 'ꜱ', t: 'ᴛ', u: 'ᴜ', v: 'ᴠ', w: 'ᴡ', x: 'x', y: 'ʏ', z: 'ᴢ' }
const sc = (t) => String(t).toLowerCase().replace(/[a-z]/g, (c) => SC[c])

const LINE = '━━━━━━━━━━━━━━━━'

// o: { ucapan, name, botname, Version, status, mode, premium, list, limit, total, readmore, owner }
function header(o = {}) {
  const botname = o.botname || global.botname || 'Abdul MD V1'
  const rows = (arr) => arr.filter(Boolean).map(([k, v]) => `┃ ◈ ${k.padEnd(7, ' ')}: ${v}`).join('\n')
  return [
    `✦ ${sc(botname)} ✦`,
    `Salam *${o.name || 'User'}*, ${String(o.ucapan || 'Khush Aamdeed').toLowerCase()} 👋`,
    'Select karein menu neeche, ya type karein Command seedha ya.',
    '',
    `╭${LINE}⬣`,
    `┃ ✧ ${sc('Bot Info')}`,
    `┣${LINE}`,
    rows([
      ['Bot', botname],
      ['Versi', o.versi || global.versi || '1.0'],
      ['Mode', o.mode || 'Public'],
      o.total ? ['Fitur', `${o.total} Command`] : null,
      ['Owner', o.owner || global.namaOwner || 'Kureza']
    ]),
    `╰${LINE}⬣`,
    '',
    `╭${LINE}⬣`,
    `┃ ✧ ${sc('info aap')}`,
    `┣${LINE}`,
    rows([
      ['Nama', o.name || 'User'],
      ['Status', o.status || 'User'],
      ['Limit', o.limit || 'Free'],
      ['Daftar', o.daftar || 'Sudah']
    ]),
    `╰${LINE}⬣`,
    o.readmore || ''
  ].join('\n')
}

// [id command, ikon, naam, tafseel] — sab id ho chuka ke paas hai handler mein Abdul MD.js
const CATS = [
  ['allmenu', '📖', 'tamam Feature', 'Seluruh daftar perintah'],
  ['menu-ai', '🤖', 'ai', 'Chatbot & AI'],
  ['menu-download', '📥', 'download', 'Unduh video, musik & gambar'],
  ['menu-search', '🔎', 'search', 'Cari lagu, video & info'],
  ['menu-stiker', '🎨', 'Sticker', 'Brat, sticker & meme'],
  ['menu-maker', '🛠️', 'maker', 'Buat gambar & logo'],
  ['menu-tools', '🧰', 'tools', 'Alat bantu serbaguna'],
  ['menu-game', '🎮', 'game', 'Main game seru'],
  ['menu-fun', '🎉', 'fun', 'Hiburan & random'],
  ['menu-primbon', '🔮', 'primbon', 'Ramalan & primbon'],
  ['menu-stalk', '🕵️', 'stalk', 'Cek profil akun'],
  ['menu-islami', '🕌', 'islami', 'Doa, Al-Qur\'an & jadwal'],
  ['menu-group', '👥', 'Group', 'Kelola grup'],
  ['menu-store', '🛒', 'store', 'List produk & toko'],
  ['menu-prem', '💎', 'premium', 'Fitur premium'],
  ['menu-owner', '👑', 'owner', 'Khusus owner'],
  ['menu-jpm', '📣', 'jpm', 'Broadcast & push'],
  ['menu-join', '🔗', 'auto join', 'Join grup otomatis']
]

function categories(prefix = '.') {
  const lines = CATS.map(([c, e, n]) => `┃ ${e} ${prefix}${c}`)
  return [`╭─〔 ${sc('Category menu')} 〕─⬣`, ...lines, `╰${LINE}⬣`, '', `_${sc('type karein Command upar ya press karein Button menu')}_`].join('\n')
}

// Row list ke liye Button "single_select" (menu interaktif)
function sections() {
  const row = ([c, e, n, d]) => ({ title: `${e} ${sc(n)}`, description: d, id: c })
  return [
    { title: sc('menu main'), highlight_label: 'Rekomendasi', rows: CATS.slice(0, 8).map(row) },
    { title: sc('baqi'), rows: CATS.slice(8).map(row) }
  ]
}

function footer() {
  return `© ${global.botname || 'Abdul MD V1'} • by Kureza`
}

module.exports = { header, categories, sections, footer, sc, CATS }
