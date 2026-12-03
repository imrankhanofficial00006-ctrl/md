// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "javaguide",
  command: ["javaguide"],
  category: "study",
  emoji: "☕",
  desc: "Java Core Cheat Sheet",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runGuideCard("☕ *JAVA CORE CHEAT SHEET*", ["ArrayList, HashMap, HashSet, StringBuilder", "Streams: list.stream().filter(...).map(...).toList()", "JVM -> Bytecode -> Platform independent OOP"], '📚 Abdul MD Study & Code'))
  }
}
