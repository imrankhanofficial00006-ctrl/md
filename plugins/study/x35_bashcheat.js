// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "bashcheat",
  command: ["bashcheat"],
  category: "study",
  emoji: "💻",
  desc: "Bash Scripting Basics",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runGuideCard("💻 *BASH SCRIPTING BASICS*", ["#!/usr/bin/env bash | set -euo pipefail", "Variables: NAME='Abdul'; echo \"$NAME\"", "Loop: for f in *.js; do echo \"$f\"; done"], '📚 Abdul MD Study & Code'))
  }
}
