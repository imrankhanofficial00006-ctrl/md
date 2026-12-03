// cr: Abdul MD
// lib/engine/rank.js — menandai plugin nateeja adapter engine ke sath rank load karein (number chota = jeet gaye agar naam command bentrok).
// Plugin asli Abdul MD nahi ke paas hai penanda ye is liye hamesha loaded zyada pehle aur nahi kabhi tertimpa.
'use strict'
module.exports = (rank, fn) => (...args) => {
  const p = fn(...args)
  if (p && typeof p === 'object') Object.defineProperty(p, '__ported', { value: rank, enumerable: false, configurable: true, writable: true })
  return p
}
