// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "mongocheat",
  command: ["mongocheat"],
  category: "study",
  emoji: "🍃",
  desc: "MongoDB CRUD Commands",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runGuideCard("🍃 *MONGODB CRUD COMMANDS*", ["db.users.insertOne({...}) | find({ active: true })", "updateOne({ _id }, { $set: { role: 'vip' } })", "deleteOne({ _id }) | createIndex({ email: 1 })"], '📚 Abdul MD Study & Code'))
  }
}
