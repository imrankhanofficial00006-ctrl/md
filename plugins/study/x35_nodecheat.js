// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "nodecheat",
  command: ["nodecheat"],
  category: "study",
  emoji: "🟢",
  desc: "Node.js Core Modules Guide",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runGuideCard("🟢 *NODE.JS CORE MODULES GUIDE*", ["fs (files), path (paths), http/https (servers)", "crypto (hash/UUID), os (CPU/RAM), child_process (spawn)", "process.env, EventEmitter, Streams & Buffers"], '📚 Abdul MD Study & Code'))
  }
}
