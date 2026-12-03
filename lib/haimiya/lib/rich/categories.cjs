// cr: Abdul MD
/**
 * © Kureza MD — Hitoshi MD V1
 * Created by Kureza
 */

// lib/categories.js — akela Source naam category feature (menu mode button & rich, folder plugins/<category>/, .addfitur).
// Data maujood hai mein lib/categories.json: order show, ikon, label, tafseel, aur alias (mis. "download" -> "downloader").

'use strict'
const data = require('./categories.json')

const ORDER = data.order
const META = data.meta
const ALIAS = data.alias

// naam category kya pun -> naam baku. Category jo abhi nahi known dibiarkan kya maujoodgi (Letter chota) taake feature custom Fixed show.
function canon(cat) {
  const c = String(cat || '').trim().toLowerCase()
  if (!c) return 'tools'
  return ALIAS[c] || c
}
const known = (cat) => !!META[canon(cat)]
const iconOf = (cat) => (META[canon(cat)] || {}).icon || '📂'
const labelOf = (cat) => (META[canon(cat)] || {}).label || String(cat).toUpperCase()
const descOf = (cat) => (META[canon(cat)] || {}).desc || `Collection command ${String(cat).toLowerCase()}`
// order show: category baku pehle (ke mutabiq ORDER), sisanya (custom) alfabetis peeche
const sortCats = (list) => [...list].sort((a, b) => {
  const ia = ORDER.indexOf(a), ib = ORDER.indexOf(b)
  return (ia < 0 ? 999 : ia) - (ib < 0 ? 999 : ib) || a.localeCompare(b)
})

module.exports = { ORDER, META, ALIAS, canon, known, iconOf, labelOf, descOf, sortCats }
