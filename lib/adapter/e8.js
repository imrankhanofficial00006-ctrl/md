// cr: Abdul MD
// Adapter engine 8 — feature izafi (inti di engine/engine8/plugins/<category>/<naam>.js), use karta hai adapter engine3
// (m bergaya Abdul MD, sock izafi, limit/taqat, cooldown, database) lekin loading code se folder engine8.
'use strict'
const path = require('path')
const e3 = require("./e3.js")
const tag = require("./rank.js")
const RANK = 10 // baad sab feature asli aur engine doosra: nahi kabhi menimpa command jo ho chuka maujood hai
module.exports = {
  plugin: tag(RANK, (rel, meta, thunk) => e3.plugin(rel, meta, thunk, 'engine8')),
  hook: tag(RANK, (items) => e3.hook(items, 'engine8')),
  module: (rel, thunk) => require('./modreg.js').moduleOnly('engine8', rel, thunk)
}
