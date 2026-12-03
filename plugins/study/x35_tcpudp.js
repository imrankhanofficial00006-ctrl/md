// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "tcpudp",
  command: ["tcpudp"],
  category: "study",
  emoji: "⚡",
  desc: "TCP vs UDP Comparison",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runGuideCard("⚡ *TCP VS UDP COMPARISON*", ["TCP: Connection-oriented, reliable, ordered (HTTP, SSH, Email)", "UDP: Connectionless, ultra-fast, low overhead (Gaming, Video, DNS)"], '📚 Abdul MD Study & Code'))
  }
}
