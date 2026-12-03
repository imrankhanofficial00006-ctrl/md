// cr: Abdul MD
/**
 * © Kureza MD — Hitoshi MD V1
 * Created by Kureza
 *
 * Pembungkus Card rich HTML ke liye game: frame (header + watermark KUREZA MD + footer),
 * sendCard, esc, logHtml. Class CSS Ready use karein: .box .pl .p .p.me .nm .tg .pill .dot .felt .info
 * .hint (+code) .muted .log .row .win. Extra CSS game khud ke zariye opts.css.
 *
 * Use karein:
 * const GC = require('../../lib/gamecard.cjs')
 * const ok = await GC.sendCard(sock, jid, GC.frame('sub Title', bodyHtml, { title: 'OTHELLO', icon: '⚫', css: '...' }), 'Othello')
 * if (!ok) await sock.sendMessage(jid, { text: '...cadangan text...' })
 */
'use strict'
const UC = require('./unocard.cjs')
module.exports = { sendCard: UC.sendCard, frame: UC.frame, esc: UC.esc, logHtml: UC.logHtml }
