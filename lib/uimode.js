// cr: Abdul MD
// =====================================================================
// lib/uimode.js — Options DISPLAY bot (Saved, sakta hai change kiya ja sakta hai ke zariye chat baghair restart)
//
// rich : UI Card RICH HTML asli (richResponseMessage) — menu interaktif & sab Reply toh Card HTML.
// Show automatic (auto-render / auto-download, baghair Button "Download karein"), Nahi hai tasveer.
// text : Reply text normal (menu & Button use karta hai Sender default)
//
// Score start se settings.js (global.uiMode, default 'rich'). Baad owner use karta hai `.uimode`,
// pilihannya Saved database mein/uimode.json aur jeet gaye upar settings.js.
// =====================================================================
'use strict'

const { createStore } = require('./store')

const store = createStore('uimode', { mode: '' })

const ALIAS = {
  text: 'text', biasa: 'text', asli: 'text', classic: 'text', lama: 'text', polos: 'text', haimiya: 'text',
  rich: 'rich', ui: 'rich', html: 'rich', baru: 'rich', kartu: 'rich', card: 'rich'
}
const normalize = (v) => ALIAS[String(v || '').trim().toLowerCase()] || ''

// order prioritas: Options ke zariye .uimode (database) -> settings.js -> 'rich'
const get = () => normalize(store.data.mode) || normalize(global.uiMode) || 'rich'
const isRich = () => get() === 'rich'
// Rich HTML ASLI istemal hota hai kab pun mode = rich. Card Tasveer nahi istemal hota hai dobara.
// (global.richNative = false settings.js mein sirf ke liye OFF kar raha hai paksa rich HTML baghair change mode.)
const isNative = () => isRich() && global.richNative !== false

function set(v) {
  const m = normalize(v)
  if (!m) return null
  store.data.mode = m
  store.flush()
  return m
}

module.exports = { get, set, isRich, isNative, normalize }
