// cr: Abdul MD
// Registri module feature gabungan: har file plugins/**.js mendaftarkan kodenya (thunk) yahan,
// adapter memuatnya lazy waqt pehla istemal hota hai (dependensi bhaari nahi loaded waqt bot start).
'use strict'
const mods = new Map() // `${pack}:${rel}` -> { thunk, p }
const key = (pack, rel) => `${pack}:${rel}`

function register(pack, rel, thunk) {
  if (typeof thunk === 'function') mods.set(key(pack, rel), { thunk, p: null })
}
function get(pack, rel) {
  const e = mods.get(key(pack, rel))
  if (!e) return Promise.reject(new Error(`module feature "${rel}" nahi Registered`))
  if (!e.p) {
    e.p = Promise.resolve().then(() => e.thunk()).catch((err) => { e.p = null; throw err })
  }
  return e.p
}
// module baghair command (sirf istemal hota hai hook): return karein plugin hook khali taake loader bot chahte hain menerimanya
function moduleOnly(pack, rel, thunk) {
  register(pack, rel, thunk)
  return { hook: true, name: 'mod:' + rel, init() {} }
}
const _keys = () => [...mods.keys()].map((k) => { const i = k.indexOf(':'); return [k.slice(0, i), k.slice(i + 1)] })
module.exports = { register, get, moduleOnly, _keys }
