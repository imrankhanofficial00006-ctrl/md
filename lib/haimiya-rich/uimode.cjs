// cr: Abdul MD
/**
 * © Kureza MD — Hitoshi MD V1
 * Created by Kureza
 */

// =====================================================================
// lib/uimode.js — Options DISPLAY bot (Saved, sakta hai change kiya ja sakta hai ke zariye chat baghair restart)
//
// text : Reply text normal (menu & Button use karta hai Sender bot)
// rich : UI Card HTML (menu interaktif, sab Reply toh Card + Button Copy karein)
//
// Score start se settings.js (global.uiMode). Baad owner use karta hai `.uimode`, pilihannya Saved
// database mein/uimode.json aur jeet gaye upar settings.js.
// =====================================================================

'use strict'

const { createStore } = require('./store.cjs')

const store = createStore('uimode', { mode: '' })

const ALIAS = {
  text: 'text', biasa: 'text', asli: 'text', classic: 'text', lama: 'text', polos: 'text', zerotwo: 'text',
  rich: 'rich', ui: 'rich', html: 'rich', baru: 'rich', kartu: 'rich', card: 'rich'
}
const normalize = (v) => ALIAS[String(v || '').trim().toLowerCase()] || ''

const get = () => normalize(store.data.mode) || normalize(global.uiMode) || 'rich'
const isRich = () => get() === 'rich'

function set(v) {
  const m = normalize(v)
  if (!m) return null
  store.data.mode = m
  store.flush()
  return m
}

module.exports = { get, set, isRich, normalize }
