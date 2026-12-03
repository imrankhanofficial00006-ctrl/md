// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "dockercheat",
  command: ["dockercheat"],
  category: "study",
  emoji: "🐳",
  desc: "Docker Commands Cheat Sheet",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runGuideCard("🐳 *DOCKER COMMANDS CHEAT SHEET*", ["docker build -t app . | docker run -p 3000:3000 app", "docker ps -a | docker logs -f <id> | docker exec -it <id> sh", "docker compose up -d --build | docker system prune"], '📚 Abdul MD Study & Code'))
  }
}
