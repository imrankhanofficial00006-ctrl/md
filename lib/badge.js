// cr: Abdul MD
// lib/badge.js — settings Badge Realtime (Sticker badge bheja gaya ke taur par reaction ke har paigham dakhil hon)
// Data: on hai, list [{ b64, isAnimated, n }], count (Amount default ke liye Sticker jo abhi nahi ke paas hai Amount khud)
// Nahi maujood hai limit Amount Sticker ya Amount bhejein; har Sticker ke paas hai Amount khud (n).
'use strict'
const st = require('./jstore').open('badge', { enabled: false, list: [], count: 1, buffer: '', isAnimated: false, updatedAt: 0 })

// migrasi data purana (ek Sticker mein `buffer`)
if (!Array.isArray(st.data.list)) st.data.list = []
if (st.data.buffer && !st.data.list.length) st.data.list.push({ b64: st.data.buffer, isAnimated: !!st.data.isAnimated })
if (!st.data.count || st.data.count < 1) st.data.count = 1

// Amount efektif ek Sticker: miliknya khud, ya default global
st.countOf = (item) => {
  const n = Math.floor(Number(item && item.n))
  return n >= 1 ? n : Math.max(1, Math.floor(Number(st.data.count)) || 1)
}
st.total = () => st.data.list.reduce((a, it) => a + st.countOf(it), 0)

// number positif round baghair limit upar (null agar ghalat hai)
st.parseN = (raw) => {
  const s = String(raw ?? '').trim()
  if (!/^\d+$/.test(s)) return null
  const n = parseInt(s, 10)
  return n >= 1 && Number.isSafeInteger(n) ? n : null
}
module.exports = st
