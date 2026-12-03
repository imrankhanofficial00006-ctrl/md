// cr: Abdul MD
// ai/dolphin — ek file: metadata + code feature (gabungan se engine3/plugins/ai/dolphin.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "dolphin",
  "command": [
    "dolphin",
    "dolphinai",
    "dphn"
  ],
  "category": "ai",
  "desc": "Chat ke sath Dolphin AI (24B Model)",
  "usage": ".dolphin <pertanyaan> ya .dolphin --<template> <pertanyaan>",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 10,
  "energi": 1,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/ai").split('\\').join('/')
module.exports = __hm.plugin("ai/dolphin", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/dolphin.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const axios = __hmDef(require("axios"));
  const config = __hmDef(require("../../lib/ext/config.e3.js"));
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.js"));
  const pluginConfig = {
      name: 'dolphin',
      alias: ['dolphinai', 'dphn'],
      category: 'ai',
      description: 'Chat ke sath Dolphin AI (24B Model)',
      usage: '.dolphin <sawal> ya .dolphin --<template> <sawal>',
      example: '.dolphin explain karein ke bare mein AI',
      isOwner: false,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 10,
      energi: 1,
      isEnabled: true
  }
  
  const TEMPLATES = ['logical', 'creative', 'summarize', 'code-beginner', 'code-advanced']
  
  async function dolphinAI(question, template = 'logical') {
      const { data } = await axios.post('https://chat.dphn.ai/api/chat', {
          messages: [{
              role: 'user',
              content: question
          }],
          model: 'dolphinserver:24B',
          template: template
      }, {
          headers: {
              origin: 'https://chat.dphn.ai',
              referer: 'https://chat.dphn.ai/',
              'user-agent': 'Mozilla/5.0 (Linux; Android 15; SM-F958 Build/AP3A.240905.015) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.6723.86 Mobile Safari/537.36'
          }
      })
      
      const result = data.split('\n\n')
          .filter(line => line && line.startsWith('data: {'))
          .map(line => JSON.parse(line.substring(6)))
          .map(line => line.choices[0].delta.content)
          .join('')
      
      if (!result) throw new Error('Nahi maujood hai respon se AI')
      
      return result
  }
  
  async function handler(m, { sock }) {
      let text = m.text?.trim()
      
      if (!text) {
          return m.reply(
              `🐬 *ᴅᴏʟᴘʜɪɴ ᴀɪ*\n\n` +
              `> Chat ke sath Dolphin AI 24B Model\n\n` +
              `╭┈┈⬡「 📋 *ᴛᴇᴍᴘʟᴀᴛᴇs* 」\n` +
              `┃ • \`logical\` - Jawab logis\n` +
              `┃ • \`creative\` - Jawab kreatif\n` +
              `┃ • \`summarize\` - Summary\n` +
              `┃ • \`code-beginner\` - Code pemula\n` +
              `┃ • \`code-advanced\` - Code lanjutan\n` +
              `╰┈┈┈┈┈┈┈┈⬡\n\n` +
              `> *Misaal:*\n` +
              `> ${m.prefix}dolphin kya wo AI?\n` +
              `> ${m.prefix}dolphin --creative banayein Poetry`
          )
      }
      
      let template = 'logical'
      
      const templateMatch = text.match(/^--(\S+)\s+/)
      if (templateMatch) {
          const requestedTemplate = templateMatch[1].toLowerCase()
          if (TEMPLATES.includes(requestedTemplate)) {
              template = requestedTemplate
              text = text.replace(templateMatch[0], '').trim()
          }
      }
      
      if (!text) {
          return m.reply(`❌ Daalein sawal!`)
      }
      
      await m.react('🕕')
      
      try {
          const result = await dolphinAI(text, template)
          await m.reply(result)
          
          await m.react('✅')
          
      } catch (error) { globalThis.__haimiyaCatch?.(error);
          await m.react('☢')
          m.reply(te(m.prefix, m.command, m.pushName))
      }
  }
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
