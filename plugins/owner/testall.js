// cr: Abdul MD
// testing/testall — ek file: metadata + code feature (gabungan se engine1/plugins/testing/testall.js)
const __hm = require("../../lib/adapter/e1.js")
const __meta = {
  "name": "testall",
  "command": [
    "testall",
    "testbuilder"
  ],
  "category": "owner",
  "desc": "🧪 Test tamam Feature MessageBuilder.js",
  "usage": ".testall <mode>",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "cooldown": 3,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/testing").split('\\').join('/')
module.exports = __hm.plugin("testing/testall", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/testall.js'
  const module = { exports: {} }; const exports = module.exports;
  const {
      Button,
      ButtonV2,
      Carousel,
      AIRich,
      Toolkit,
      VERSION
  } = require("../../lib/baileys-compat.js")
  
  const pluginConfig = {
      name: 'testall',
      alias: ['testbuilder'],
      category: 'owner',
      description: '🧪 Test sab feature MessageBuilder.js',
      usage: '.testall <mode>',
      cooldown: 3,
      isEnabled: true
  }
  
  async function handler(m, ctx) {
      const { sock } = ctx
  
      const raw = ctx.args ?? ctx.text ?? ctx.query ?? m.text ?? ''
      const argsArr = Array.isArray(raw)
          ? raw
          : String(raw).trim().split(/\s+/).filter(Boolean)
  
      const mode = (argsArr[0] || 'menu').toLowerCase()
      const jid = m.chat
  
      try {
          switch (mode) {
  
              // ===== MENU =====
              case 'menu': {
                  return m.reply(
                      `╭━〔 🧪 𝗧𝗘𝗦𝗧 𝗕𝗨𝗜𝗟𝗗𝗘𝗥 𝘃${VERSION} 〕━⬣\n` +
                      `┃\n` +
                      `┃ 📌 *BUTTON (v1 — interactiveMessage)*\n` +
                      `┃ ✦ .testall bReply\n` +
                      `┃ ✦ .testall bUrl\n` +
                      `┃ ✦ .testall bCopy\n` +
                      `┃ ✦ .testall bCall\n` +
                      `┃ ✦ .testall bSelection\n` +
                      `┃ ✦ .testall bMixed\n` +
                      `┃\n` +
                      `┃ 📌 *BUTTONV2 (buttonsMessage purana)*\n` +
                      `┃ ✦ .testall bv2\n` +
                      `┃ ✦ .testall bv2img\n` +
                      `┃\n` +
                      `┃ 📌 *CAROUSEL*\n` +
                      `┃ ✦ .testall carousel\n` +
                      `┃\n` +
                      `┃ 📌 *AIRICH*\n` +
                      `┃ ✦ .testall aiText\n` +
                      `┃ ✦ .testall aiTable\n` +
                      `┃ ✦ .testall aiCode\n` +
                      `┃ ✦ .testall aiTip\n` +
                      `┃ ✦ .testall aiSuggest\n` +
                      `┃ ✦ .testall aiFoa\n` +
                      `┃ ✦ .testall aiMetadata\n` +
                      `┃ ✦ .testall aiFull\n` +
                      `┃ ✦ .testall aiDynamic\n` +
                      `┃ ✦ .testall aiImage\n` +
                      `┃ ✦ .testall aiWidget\n` +
                      `┃\n` +
                      `┃ 📌 *TOOLKIT*\n` +
                      `┃ ✦ .testall toolkit\n` +
                      `┃\n` +
                      `╰━⬣`
                  )
              }
  
              // ===== BUTTON V1: REPLY =====
              case 'breply': {
                  const btn = new Button(sock)
                      .setBody('🧪 Test Button — *Quick Reply*')
                      .setFooter('© TestBuilder')
                      .addReply('Button A', 'btn_a')
                      .addReply('Button B', 'btn_b')
  
                  await btn.send(jid, { quoted: m.raw || m })
                  break
              }
  
              // ===== BUTTON V1: URL =====
              case 'burl': {
                  const btn = new Button(sock)
                      .setBody('🧪 Test Button — *CTA URL*')
                      .setFooter('© TestBuilder')
                      .addUrl('Open karein Google', 'https://google.com')
                      .addUrl('Open karein GitHub', 'https://github.com')
  
                  await btn.send(jid, { quoted: m.raw || m })
                  break
              }
  
              // ===== BUTTON V1: COPY =====
              case 'bcopy': {
                  const btn = new Button(sock)
                      .setBody('🧪 Test Button — *CTA Copy*')
                      .setFooter('© TestBuilder')
                      .addCopy('Copy Code', 'RAHASIA123')
                      .addCopy('Copy Link', 'https://example.com')
  
                  await btn.send(jid, { quoted: m.raw || m })
                  break
              }
  
              // ===== BUTTON V1: CALL =====
              case 'bcall': {
                  const btn = new Button(sock)
                      .setBody('🧪 Test Button — *CTA Call*')
                      .setFooter('© TestBuilder')
                      .addCall('Phone CS', '+6281234567890')
  
                  await btn.send(jid, { quoted: m.raw || m })
                  break
              }
  
              // ===== BUTTON V1: SELECTION (dropdown) =====
              case 'bselection': {
                  const btn = new Button(sock)
                      .setBody('🧪 Test Button — *Single Select*')
                      .setFooter('© TestBuilder')
                      .addSelection('Select karein Menu')
                      .makeSection('Food')
                      .makeRow('🍕 Pizza', 'Pizza Tasty', 'Topping Complete', 'menu_pizza')
                      .makeRow('🍔 Burger', 'Burger Jumbo', 'Meat mota', 'menu_burger')
                      .makeSection('Drink')
                      .makeRow('🥤 Cola', 'Coca Cola', 'Thanda', 'menu_cola')
                      .makeRow('☕ Coffee', 'Coffee Milk', 'Garam', 'menu_kopi')
  
                  await btn.send(jid, { quoted: m.raw || m })
                  break
              }
  
              // ===== BUTTON V1: MIXED =====
              case 'bmixed': {
                  const btn = new Button(sock)
                      .setBody('🧪 Test Button — *Mixed Buttons*')
                      .setFooter('© TestBuilder')
                      .addReply('Reply karein', 'reply_1')
                      .addUrl('Google', 'https://google.com')
                      .addCopy('Copy', 'KODE123')
                      .addCall('Call', '+6281234567890')
  
                  await btn.send(jid, { quoted: m.raw || m })
                  break
              }
  
              // ===== BUTTONV2 =====
              case 'bv2': {
                  const btn = new ButtonV2(sock)
                      .setBody('🧪 Test ButtonV2 — 3 Button klasik')
                      .setFooter('© TestBuilder')
                      .addButton('Button 1', 'btnv2_1')
                      .addButton('Button 2', 'btnv2_2')
                      .addButton('Button 3', 'btnv2_3')
  
                  await btn.send(jid, { quoted: m.raw || m })
                  break
              }
  
              // ===== BUTTONV2 + THUMBNAIL =====
              case 'bv2img': {
                  const btn = new ButtonV2(sock)
                      .setBody('🧪 Test ButtonV2 + Thumbnail')
                      .setFooter('© TestBuilder')
                      .setThumbnail('https://picsum.photos/300')
                      .addButton('OK', 'btnv2_ok')
                      .addButton('Cancel', 'btnv2_cancel')
  
                  await btn.send(jid, { quoted: m.raw || m })
                  break
              }
  
              // ===== CAROUSEL =====
              case 'carousel': {
                  const { prepareWAMessageMedia } = require('@whiskeysockets/baileys')
  
                  const card1 = {
                      header: {
                          title: 'Product 1',
                          subtitle: 'Description Product 1',
                          hasMediaAttachment: true,
                          ...(await prepareWAMessageMedia(
                              { image: { url: 'https://picsum.photos/300/300?random=1' } },
                              { upload: sock.waUploadToServer }
                          ))
                      },
                      body: { text: 'Ye body card 1' },
                      footer: { text: 'Footer 1' },
                      nativeFlowMessage: {
                          buttons: [
                              {
                                  name: 'quick_reply',
                                  buttonParamsJson: JSON.stringify({
                                      display_text: 'Buy karein 1',
                                      id: 'beli_1'
                                  })
                              }
                          ]
                      }
                  }
  
                  const card2 = {
                      header: {
                          title: 'Product 2',
                          subtitle: 'Description Product 2',
                          hasMediaAttachment: true,
                          ...(await prepareWAMessageMedia(
                              { image: { url: 'https://picsum.photos/300/300?random=2' } },
                              { upload: sock.waUploadToServer }
                          ))
                      },
                      body: { text: 'Ye body card 2' },
                      footer: { text: 'Footer 2' },
                      nativeFlowMessage: {
                          buttons: [
                              {
                                  name: 'quick_reply',
                                  buttonParamsJson: JSON.stringify({
                                      display_text: 'Buy karein 2',
                                      id: 'beli_2'
                                  })
                              }
                          ]
                      }
                  }
  
                  const carousel = new Carousel(sock)
                      .setBody('🧪 Test Carousel — 2 Card')
                      .setFooter('© TestBuilder')
                      .addCard([card1, card2])
  
                  await carousel.send(jid, { quoted: m.raw || m })
                  break
              }
  
              // ===== AIRICH: TEXT =====
              case 'aitext': {
                  const ai = new AIRich(sock)
                      .setTitle('🧪 Test AIRich — Text')
                      .addText('Salam! Ye test *bold*, _italic_, ~strike~, aur `code`.')
                      .addText('Hyperlink: [Google](https://google.com)')
                      .addText('Citation: [](https://example.com)')
  
                  await ai.send(jid, { quoted: m.raw || m })
                  break
              }
  
              // ===== AIRICH: TABLE =====
              case 'aitable': {
                  const ai = new AIRich(sock)
                      .setTitle('🧪 Test AIRich — Table Native')
                      .addText('Ye table native (GenATableUXPrimitive):\n')
                      .addTable([
                          ['Nama', 'EXP', 'Level'],
                          ['Budi', '1000', '5'],
                          ['Sari', '900', '4'],
                          ['Dika', '750', '3']
                      ])
  
                  await ai.send(jid, { quoted: m.raw || m })
                  break
              }
  
              // ===== AIRICH: CODE =====
              case 'aicode': {
                  const ai = new AIRich(sock)
                      .setTitle('🧪 Test AIRich — Code')
                      .addText('Example syntax highlight JavaScript:')
                      .addCode('javascript', `const ai = new AIRich(sock)\n\nai.setTitle('Test')\nai.addText('Hello')\nai.addTable([\n  ['A', 'B'],\n  ['1', '2']\n])\n\nawait ai.send(jid)`)
  
                  await ai.send(jid, { quoted: m.raw || m })
                  break
              }
  
              // ===== AIRICH: TIP =====
              case 'aitip': {
                  const ai = new AIRich(sock)
                      .setTitle('🧪 Test AIRich — Tip')
                      .addText('Ye text normal')
                      .addTip('Ye tip — appeared ke sath icon ⓘ')
                      .addTip('Tip doosra — bhi appeared icon')
  
                  await ai.send(jid, { quoted: m.raw || m })
                  break
              }
  
              // ===== AIRICH: SUGGEST =====
              case 'aisuggest': {
                  const ai = new AIRich(sock)
                      .setTitle('🧪 Test AIRich — Suggest')
                      .addText('Try karein click karein galat ek suggestion neeche:')
                      .addSuggest(['Cek menu', 'Check karein Price', 'Hubungi CS'])
  
                  await ai.send(jid, { quoted: m.raw || m })
                  break
              }
  
              // ===== AIRICH: FOA TEXT =====
              case 'aifoa': {
                  const ai = new AIRich(sock)
                      .setTitle('🧪 Test AIRich — FOAText')
                      .addText('Ye text normal (addText)')
                      .addFOAText('Ye FOAText (addFOAText) — primitive farq!')
                      .addFOAText('FOAText doosra')
  
                  await ai.send(jid, { quoted: m.raw || m })
                  break
              }
  
              // ===== AIRICH: METADATA =====
              case 'aimetadata': {
                  const ai = new AIRich(sock)
                      .setTitle('🧪 Test AIRich — Metadata')
                      .addText('Ye text normal')
                      .addMetadata('Ye metadata text (GenAIMetadataTextPrimitive)')
  
                  await ai.send(jid, { quoted: m.raw || m })
                  break
              }
  
              // ===== AIRICH: FULL =====
              case 'aifull': {
                  const ai = new AIRich(sock)
                      .setTitle('🧪 Test AIRich — Full Combo')
                      .addText('Salam! Ye test *AIRich* full combo.\n')
                      .addTable([
                          ['Fitur', 'Status'],
                          ['addText', '✅'],
                          ['addTable', '✅'],
                          ['addCode', '✅'],
                          ['addTip', '✅'],
                          ['addSuggest', '✅']
                      ])
                      .addText('\n📝 *Example Code:*')
                      .addCode('javascript', `const ai = new AIRich(sock)\nai.addText('Hello')\nawait ai.send(jid)`)
                      .addTip('Ye tip — agar appeared, addTip works!')
                      .addSuggest(['Test lagi', 'Menu utama'])
                      .setFooter('Footer se setFooter()')
  
                  await ai.send(jid, { quoted: m.raw || m, forwarded: true })
                  break
              }
  
              // ===== AIRICH: DYNAMIC (ke sath edit) =====
              case 'aidynamic': {
                  const ai = new AIRich(sock, { dynamic: false })
                      .setTitle('🧪 Test AIRich — Dynamic Edit')
                      .addText('Ye Message start. Wait karein 3 second, bakal mein-edit...')
  
                  const msg = await ai.send(jid, { quoted: m.raw || m })
  
                  await new Promise(r => setTimeout(r, 3000))
  
                  // Edit paigham jo ho chuka bheja gaya
                  const ai2 = new AIRich(sock, { dynamic: false })
                      .setTitle('🧪 Test AIRich — Dynamic Edit (EDITED)')
                      .addText('✅ Message Success mein-edit!')
                      .addTip('Agar ye appeared baghair Message naya, berarti dynamic edit works!')
  
                  await ai2.sendEdit(jid, msg.key.id, {
                      msg: (await ai2.build(jid)).message
                  })
                  break
              }
              
              // ===== AIRICH: IMAGE =====
  case 'aiimage': {
      const ai = new AIRich(sock)
          .setTitle('🧪 Test AIRich — Image')
          .addImage('https://picsum.photos/400/300')
          .addText('Test addImage ke sath URL seedha')
  
      await ai.send(jid, { quoted: m.raw || m })
      break
  }
  
  // ===== AIRICH: WIDGET =====
  case 'aiwidget': {
      const p = m.prefix || '.'
      const ai = new AIRich(sock)
          .setTitle('🧪 Test AIRich — Widget')
          .addText('Test addWidget')
          .addWidget({
              title: '💫 Test Widget',
              actions: [
                  {
                      label: `${p}menu`,
                      id: `${p}menu`,
                      kind: 'OTHER',
                      state: 'PENDING',
                      toast: { label: 'Open kar raha hai menu~ ✨' }
                  }
              ]
          })
  
      await ai.send(jid, { quoted: m.raw || m })
      break
  }
  
              // ===== TOOLKIT =====
              case 'toolkit': {
                  let report = `🔧 *Toolkit Test Report*\n\n`
  
                  // Test extractIE
                  try {
                      const ie = Toolkit.extractIE('Test [Google](https://google.com) aur [](https://example.com)')
                      report += `✅ extractIE: OK (${ie.ie.length} entities)\n`
                  } catch (e) {
                      report += `❌ extractIE: ${e.message}\n`
                  }
  
                  // Test fetchBuffer
                  try {
                      const buf = await Toolkit.fetchBuffer('https://picsum.photos/50')
                      report += `✅ fetchBuffer: OK (${buf.length} bytes)\n`
                  } catch (e) {
                      report += `❌ fetchBuffer: ${e.message}\n`
                  }
  
                  // Test resize
                  try {
                      const buf = await Toolkit.fetchBuffer('https://picsum.photos/100')
                      const resized = await Toolkit.resize(buf, 50, 50)
                      report += `✅ resize: OK (${resized.length} bytes)\n`
                  } catch (e) {
                      report += `❌ resize: ${e.message}\n`
                  }
  
                  // Test stringifyEscaped
                  try {
                      const s = Toolkit.stringifyEscaped({ test: 'emoji 🎉' })
                      report += `✅ stringifyEscaped: OK\n`
                  } catch (e) {
                      report += `❌ stringifyEscaped: ${e.message}\n`
                  }
  
                  // Test getMp4Duration (dummy)
                  try {
                      const dur = Toolkit.getMp4Duration(Buffer.alloc(0), { silent: true })
                      report += `✅ getMp4Duration: OK (returned ${dur})\n`
                  } catch (e) {
                      report += `❌ getMp4Duration: ${e.message}\n`
                  }
  
                  await m.reply(report)
                  break
              }
  
              default: {
                  return m.reply(`❌ Mode *${mode}* nahi known.\n\nType karein *.testall menu* ke liye dekhein list command.`)
              }
          }
  
          console.log(`[TestAll] Mode: ${mode} — OK`)
  
      } catch (err) {
          console.log(`[TestAll] Error (${mode}):`, err)
          return m.reply(
              `╭━〔 ❌ 𝗧𝗘𝗦𝗧 𝗚𝗔𝗚𝗔𝗟 〕━⬣\n` +
              `┃\n` +
              `┃ Mode  : ${mode}\n` +
              `┃ Error : ${err.message}\n` +
              `┃\n` +
              `╰━⬣`
          )
      }
  }
  
  module.exports = {
      config: pluginConfig,
      handler
  }
  return module.exports
})
