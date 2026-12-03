// cr: Abdul MD
// lib/portkit.js — adapter generik ke liye Package nateeja port jo formatnya SAMA ke sath Abdul MD
// (pluginConfig + handler(m, { sock, text, args, command, prefix })). Istemal hota hai ki taraf se lib/haimiya.js,
// lib/haimiya2.js, lib/haimiya2.js. Function sock izafi (sendMedia/sendButton/Sticker wagera.) aur
// pembentukan object m istemal hota hai saath se lib/haimiya.js (sock jo sama, toh Safe istemal hota hai lintas Package).
'use strict'

const fs = require('fs')
const path = require('path')
const { pathToFileURL } = require('url')
const haimiyaNimbus = require("./e3.js")
const haimiyaOwner = require("./owner.js")

function makeAdapter(packName, rank = 9) {
  const cache = new Map()
  function loadModule(file) {
    if (!cache.has(file)) {
      const p = Promise.resolve().then(() => require(file))
      p.catch(() => cache.delete(file))
      cache.set(file, p)
    }
    return cache.get(file)
  }
  const reg = require('./modreg.js')
  const loadPlugin = (rel) => reg.get(packName, rel)

  const cooldowns = new Map()
  function preflight(meta, ctx) {
    const { isOwner, isGroup, sender } = ctx
    if (meta.private && isGroup) return 'Ye Feature sirf use ho sakta hai chat mein Private bot.'
    if (meta.premium && !isOwner && !ctx.isPremium && !haimiyaOwner.isPremium(sender)) return 'Ye Feature sirf Premium users ke liye hai.'
    for (const k of (meta.needs && meta.needs.apikeys) || []) {
      if (!(global.apiKeys && global.apiKeys[k])) {
        return `Feature ye zaroorat hai apikey *${k}* jo abhi nahi filled.\nOwner: fill karein \`global.apiKeys.${k}\` settings.js mein phir restart bot.`
      }
    }
    if (meta.cooldown && !isOwner) {
      const k = `${packName}:${meta.name}:${sender}`
      const last = cooldowns.get(k) || 0
      const wait = meta.cooldown * 1000 - (Date.now() - last)
      if (wait > 0) return `Intezar karein ${Math.ceil(wait / 1000)} second dobara pehle use karta hai command ye.`
    }
    return null
  }

  function plugin(rel, meta) {
    const cmds = [...new Set(meta.command.map((c) => String(c).toLowerCase()))]
    global.uiPlain = [...new Set([...(global.uiPlain || []), ...cmds])]

    return {
      name: meta.name || cmds[0],
      command: cmds,
      category: meta.category,
      desc: meta.desc || `Command ${cmds[0]}`,
      usage: meta.usage || '',
      owner: !!meta.owner,
      premium: !!meta.premium,
      override: !!meta.override,
      group: !!meta.group,
      admin: !!meta.admin,
      botAdmin: !!meta.botAdmin,
      selfReact: true,
      run: async (ctx) => {
        const { sock, msg, from, sender, isOwner } = ctx
        haimiyaNimbus.extend(sock)
        const quotedOpt = { quoted: msg }
        const reply = (text, chatId, options = {}) => sock.sendMessage(chatId || from, { text: typeof text === 'string' ? text : String(text), ...options }, quotedOpt)

        const block = preflight(meta, ctx)
        if (block) return reply(block)

        let mod
        try {
          mod = await loadPlugin(rel)
        } catch (err) {
          console.log(`[${packName.toUpperCase()}] nakaam loading ${rel}:`, err.message)
          const pkg = /Cannot find (?:package|module) '([^']+)'/.exec(err.message)
          return reply(pkg ? `Dependensi *${pkg[1]}* abhi nahi Installed. Owner: run karein \`npm install\` phir restart bot.` : `Feature nakaam loaded: ${err.message}`)
        }
        if (typeof mod.handler !== 'function') return reply('Feature ye nahi ke paas hai handler.')

        if (meta.cooldown) cooldowns.set(`${packName}:${meta.name}:${sender}`, Date.now())

        const m = haimiyaNimbus.buildM(sock, ctx, reply)
        m.isOwner = !!isOwner
        m.isPremium = !!isOwner || !!haimiyaOwner.isPremium(sender)
        m.isAdmin = !!ctx.isAdmin
        m.isBotAdmin = !!ctx.isBotAdmin
        m.isGroup = !!ctx.isGroup
        m.isBanned = false
        m.hasQuotedMedia = !!(m.quoted && m.quoted.isMedia)

        // feature bergaya `conn` (Hoshino/VEMZO) & `db` (setting/getGroup/getUser) shamil hon dilayani — baghair ye handler { conn } / { db } error "undefined"
        let conn = sock
        try { conn = require('./e6.js').buildConn(sock) } catch {}
        let db = null
        try { db = await haimiyaNimbus.loadDb() } catch {}
        // `config` per Package (config.js / config.e7.js ...) — istemal hota hai feature gaya { config } jaise game sos/blockade/othello
        let pkgConfig = {}
        try {
          const cf = require('./extmap.js').p(packName, 'config.js')
          if (cf) { const cm = await loadModule(cf); pkgConfig = (cm && cm.default) || cm || {} }
        } catch {}
        const participants = (ctx.groupMetadata && ctx.groupMetadata.participants) || []
        const params = {
          sock, conn, db, config: pkgConfig, m, msg, text: ctx.text, args: ctx.args, command: ctx.command, usedPrefix: m.prefix, prefix: m.prefix, reply,
          isOwner, isROwner: !!isOwner, isMods: !!isOwner, isPrems: !!isOwner || !!haimiyaOwner.isPremium(sender),
          isGroup: ctx.isGroup, isAdmin: ctx.isAdmin, isBotAdmin: ctx.isBotAdmin, groupMetadata: ctx.groupMetadata, participants
        }
        try {
          await mod.handler(m, params)
        } catch (err) {
          console.log(`[${packName.toUpperCase()}:${meta.name}]`, err.message)
          if (isOwner) await reply(`🔧 *Detail error (sirf owner)*\n\nFeature: ${meta.name}\nPenyebab: ${err.message}`).catch(() => {})
        }
      }
    }
  }

  const tag = require("./rank.js")
  const plugin2 = (rel, meta, thunk) => { reg.register(packName, rel, thunk); return plugin(rel, meta) }
  return { plugin: tag(rank, plugin2), module: (rel, thunk) => reg.moduleOnly(packName, rel, thunk), loadPlugin }
}

module.exports = makeAdapter
