// cr: Abdul MD
// lib/ztsend.js — installing helper Sender Abdul MD ASLI (engine/lib/wraper-send/*) ke sock Abdul MD.
// sock.sendButtons / sendMessage({ buttons }) / sendProductList / sendLinkPreview / createAIRich wagera. = code Abdul MD kya maujoodgi.
'use strict'

const path = require('path')
const { pathToFileURL } = require('url')

const dir = path.join(__dirname, '..', 'ext', 'lib', 'wraper-send')
const load = (f) => Promise.resolve().then(() => require(path.join(dir, f)))

let mods = null
async function install(sock) {
  if (sock.__ztSend) return sock
  if (!mods) {
    const [b, a, r] = await Promise.all([load('buttons-send.js'), load('a2ui-send.js'), load('rich-send.js')])
    mods = { b, a, r }
  }
  if (!sock.db) {
    const polls = {}
    sock.db = { getPollCommands: () => polls, saveDatabase: () => {} }
  }
  mods.b.makeButtonsHelper(sock)
  mods.a.makeA2UIHelper(sock)
  mods.r.makeRichHelper(sock)
  // plugin Abdul MD use karta hai { interactiveButtons: [...] } (fork baileys doosra) -> diteruskan ke format Button Abdul MD
  const zt = sock.sendMessage.bind(sock)
  sock.sendMessage = (jid, content, options) => {
    if (content && Array.isArray(content.interactiveButtons) && !content.buttons) {
      const { interactiveButtons, caption, ...rest } = content
      content = { ...rest, ...(rest.text === undefined && caption !== undefined ? { text: caption } : {}), buttons: interactiveButtons }
    }
    // paigham list gaya fork doosra: { text, title, buttonText, sections } -> Button list Abdul MD
    if (content && Array.isArray(content.sections) && content.buttonText && !content.buttons && !content.listMessage) {
      const { sections, buttonText, ...rest } = content
      content = { ...rest, buttons: [{ title: buttonText, sections, icon: 'NONE' }] }
    }
    return zt(jid, content, options)
  }
  sock.__ztSend = true
  return sock
}

module.exports = { install }
