// cr: Abdul MD
// lib/haimiya2.js — adapter ke liye plugin nateeja port Abdul MD (gaya `conn`,
// handler(m, { conn, text, args, command })). Code asli save hota hai utuh mein engine/plugins/**,
// abhi bhi mein Shape `module.exports = async (__haimiya_imp, __haimiya_meta) => { ...kode asli... }`
// taake nahi zaroorat hai likha gaya repeat manual; __haimiya_imp yahan filled repeat taake resolve ke
// Node asli (built-in / npm) ya file mein local mein engine/lib/.
'use strict'

const fs = require('fs')
const path = require('path')
const haimiyaNimbus = require("./e3.js")
const haimiyaOwner = require("./owner.js")
const dbshim = require("./dbshim.js")

const ext = require('./extmap.js')
const reg = require('./modreg.js')
const gameState = {}
const GAME_KEYS = ['game', 'jbRooms', 'jbVotes', 'tebakbuah', 'tebakbenda', 'caklontong', 'skata', 'hangman', 'tebakKata', 'bomb', 'suit', 'tebaklagu', 'tictactoe', 'sambungkata']

async function __haimiya_imp(spec) {
  if (spec === 'baileys-mbuilder') return require('../MessageBuilder.js') // builder tunggal: lib/MessageBuilder.js
  if (spec.startsWith('./') || spec.startsWith('../')) {
    const rel = 'lib/' + spec.replace(/^\.\//, '')
    const file = ext.p('engine6', rel) || ext.p('engine6', rel + '.js') || ext.p('engine6', rel + '/index.js')
    if (!file) throw new Error(`Nahi kar sakte find module '${spec}'`)
    const mod = require(file)
    return typeof mod === 'function' ? await mod(__haimiya_imp, {}) : mod
  }
  // meniru `import x from 'module'` ESM: module CJS (fs, path, axios ...) zaroori hai ke paas hai `.default` — baghair ye `const fs = (await import('fs')).default` toh undefined
  const mod = require(spec)
  if (mod && (typeof mod === 'object' || typeof mod === 'function') && !('default' in mod)) {
    return typeof mod === 'function' ? Object.assign(mod, { default: mod }) : Object.assign(Object.create(null), mod, { default: mod })
  }
  return mod
}

function buildConn(sock) {
  if (sock.__haimiyaConn) return sock.__haimiyaConn
  haimiyaNimbus.extend(sock)
  const conn = Object.create(sock)
  conn.user = sock.user
  conn.getName = (jid) => { try { return sock.contacts?.[jid]?.name || sock.contacts?.[jid]?.notify || jid.split('@')[0] } catch { return jid } }
  conn.decodeJid = (jid) => String(jid || '')
  conn.getFile = async (pathOrBuf, saveToFile = false) => {
    let data
    if (Buffer.isBuffer(pathOrBuf)) data = pathOrBuf
    else if (/^https?:\/\//.test(pathOrBuf)) { const r = await fetch(pathOrBuf); data = Buffer.from(await r.arrayBuffer()) }
    else if (fs.existsSync(pathOrBuf)) data = fs.readFileSync(pathOrBuf)
    else data = Buffer.alloc(0)
    let mime = 'application/octet-stream', ext = 'bin'
    try { const { fileTypeFromBuffer } = await import('file-type'); const t = await fileTypeFromBuffer(data); if (t) { mime = t.mime; ext = t.ext } } catch {}
    let filename = pathOrBuf
    if (saveToFile && !fs.existsSync(String(pathOrBuf))) {
      filename = path.join(require('os').tmpdir(), Date.now() + '.' + ext)
      fs.writeFileSync(filename, data)
    }
    return { data, mime, ext, filename, res: { status: 200 } }
  }
  conn.reply = (jid, text = '', quoted, options = {}) => Buffer.isBuffer(text)
    ? conn.sendFile(jid, text, 'file', '', quoted, false, options)
    : sock.sendMessage(jid, { text, ...options }, { quoted })
  conn.sendFile = async (jid, filePath, filename = '', caption = '', quoted, ptt = false, options = {}) => {
    const { data, mime } = await conn.getFile(filePath, true)
    let mtype = 'document'
    if (/^image/.test(mime)) mtype = 'image'
    else if (/^video/.test(mime)) mtype = 'video'
    else if (/^audio/.test(mime)) mtype = 'audio'
    return sock.sendMessage(jid, { [mtype]: data, caption, ptt, mimetype: options.mimetype || mime, fileName: filename || undefined, ...options }, { quoted })
  }
  conn.sendSticker = async (jid, filePath, m, options = {}) => {
    const { data } = await conn.getFile(filePath)
    return sock.sendMessage(jid, { sticker: data }, { quoted: m })
  }
  for (const k of GAME_KEYS) { gameState[k] = gameState[k] || {}; Object.defineProperty(conn, k, { get: () => gameState[k], set: (v) => { gameState[k] = v } }) }
  sock.__haimiyaConn = conn
  return conn
}

function plugin(rel, meta, thunk) {
  reg.register('engine6', rel, thunk)
  const cmds = [...new Set(meta.command.map((c) => String(c).toLowerCase()))]
  global.uiPlain = [...new Set([...(global.uiPlain || []), ...cmds])]
  return {
    name: meta.name || cmds[0],
    command: cmds,
    category: meta.category || 'tools',
    desc: meta.desc || `Command ${cmds[0]}`,
    usage: meta.usage || '',
    owner: !!meta.owner,
    group: !!meta.group,
    admin: !!meta.admin,
    botAdmin: !!meta.botAdmin,
    selfReact: true,
    run: async (ctx) => {
      const { sock, msg, from, sender, isOwner } = ctx
      const conn = buildConn(sock)
      const reply = (text, chatId, options = {}) => sock.sendMessage(chatId || from, { text }, { quoted: msg, ...options })

      if (meta.premium && !isOwner && !haimiyaOwner.isPremium(sender)) return reply('Feature ye sirf user premium.')
      if (meta.group && !ctx.isGroup) return reply('Feature ye sirf sakta hai istemal hota hai di mein group.')

      let wrapped
      try {
        wrapped = await reg.get('engine6', rel)
      } catch (err) {
        console.log('[HAIMIYA2] nakaam loading', rel, err.message)
        return reply(`Feature nakaam loaded: ${err.message}`)
      }
      let mod
      try {
        mod = await wrapped(__haimiya_imp, {})
      } catch (err) {
        console.log(`[HAIMIYA2:${meta.name}] init error:`, err.message)
        const pkg = /Cannot find module '([^']+)'/.exec(err.message)
        return reply(pkg ? `Dependensi *${pkg[1]}* abhi nahi Installed. Owner: run karein \`npm install ${pkg[1]}\` phir restart bot.` : `Feature nakaam loaded: ${err.message}`)
      }
      const handler = mod.default || mod.handler
      if (typeof handler !== 'function') return reply('Feature ye nahi ke paas hai handler.')

      const m = haimiyaNimbus.buildM(sock, ctx, reply)
      m.isOwner = !!isOwner
      m.isPremium = !!isOwner || !!haimiyaOwner.isPremium(sender)
      m.isAdmin = !!ctx.isAdmin
      m.isBotAdmin = !!ctx.isBotAdmin
      m.isGroup = !!ctx.isGroup
      m.mentionedJid = m.mentions || []
      dbshim.ensureUser(sender)
      dbshim.ensureChat(from)

      try {
        await handler(m, { conn, sock, text: ctx.text, args: ctx.args, command: ctx.command, usedPrefix: m.prefix, isOwner, isAdmin: ctx.isAdmin, isBotAdmin: ctx.isBotAdmin, isGroup: ctx.isGroup, groupMetadata: ctx.groupMetadata })
      } catch (err) {
        console.log(`[HAIMIYA2:${meta.name}]`, err.message)
        if (isOwner) await reply(`🔧 *Detail error (sirf owner)*\n\nFeature: ${meta.name}\nPenyebab: ${err.message}`).catch(() => {})
      }
    }
  }
}

const tag = require("./rank.js")
module.exports = { plugin: tag(7, plugin), buildConn }
