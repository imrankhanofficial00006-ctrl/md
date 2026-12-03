// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "cppguide",
  command: ["cppguide"],
  category: "study",
  emoji: "⚙️",
  desc: "C++ STL Quick Reference",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runGuideCard("⚙️ *C++ STL QUICK REFERENCE*", ["vector<int>, map<string,int>, unordered_set<int>, priority_queue", "sort(v.begin(), v.end()); binary_search(...)", "Fast I/O: ios::sync_with_stdio(false); cin.tie(nullptr);"], '📚 Abdul MD Study & Code'))
  }
}
