// cr: Abdul MD
// Pengganti Package fork "vx" / "Abdul MD" / "engine" / "@itsliaaa/baileys" (nahi maujood hai mein npm).
// Sab Function jo istemal hota hai feature nateeja porting maujood hai mein Baileys normal. Agar @itsliaaa/baileys Installed
// (opsional), Function ekstra miliknya (AIRich, Toolkit, wagera.) shamil hon istemal hota hai ke taur par Reserve.
'use strict'
const base = require('@whiskeysockets/baileys')
let fork = {}
try { fork = require('@itsliaaa/baileys') } catch {}
const out = { ...fork, ...base }
if (!out.default) out.default = base.default || base
module.exports = out
