// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "cidrinfo",
  command: ["cidrinfo"],
  category: "tools",
  emoji: "🌐",
  desc: "CIDR Subnet IP Count Calculator",
  usage: "<ip/prefix>",
  run: async (ctx) => {
    return ctx.reply(P.runTool("cidr", ctx.args, ctx.text, ctx.prefix, ctx.command))
  }
}
