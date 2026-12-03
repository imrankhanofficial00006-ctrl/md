// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "dsacheat",
  command: ["dsacheat"],
  category: "study",
  emoji: "🌳",
  desc: "Data Structures Cheat Sheet",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runGuideCard("🌳 *DATA STRUCTURES CHEAT SHEET*", ["Array, Linked List, Stack (LIFO), Queue (FIFO)", "HashMap O(1), BST/AVL, Heap (Priority Queue)", "Graph: BFS (Queue), DFS (Stack/Recursion), Dijkstra"], '📚 Abdul MD Study & Code'))
  }
}
