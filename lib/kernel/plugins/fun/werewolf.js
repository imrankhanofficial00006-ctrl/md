// cr: Abdul MD
import { dioRegister, dioRun, dioWib, persist, rpgUser } from '../../lib/engine/plugins.js'
import { oneCommand } from '../../lib/engine/plugins.js'

// ───────── logika feature (pehle wala mein lib/) ─────────
const feature = (module, exports, require) => {
        // WEREWOLF — game sosial 5-20 Player Group mein. Action night ke zariye CHAT PRIVATE ke bot, voting afternoon Group mein.
        //   Group   : .wwcreate • .wwjoin • .wwleave • .wwstart (host) • .wwplayers • .wwvote <no|0> • .wwlanjut (host) • .wwstop • .wwroles • .wwhelp
        // PRIVATE: .wwkill <no> (werewolf) • .wwcek <no> (seer) • .wwjaga <no> (guardian) • .wwheal / .wwracun <no> / .wwskip (witch) • .wwshoot <no> (hunter)
        // Role: Werewolf, Warga, Seer, Guardian, Hunter (>=6 Player), Witch (>=7 Player). Winner mila Paise & EXP (Max 6 game/din).
        // Note: game save hota hai mein Memory — agar bot restart, game jo ho raha walking missing.
        const R = require('../../lib/rpg')

        const MIN = 5, MAX = 20
        const T = { lobby: 300000, night: 60000, witch: 25000, hunter: 30000, talk: 60000, vote: 45000 }   // ms (sakta hai tabdeel kiya gaya waqt testing)
        const DAILY_REWARD_CAP = 6

        const ROLE = {
          werewolf: { n: 'Werewolf', e: '🐺', team: 'wolf', d: 'Har night, saath sesama werewolf select karein ek warga ke liye dimangsa (.wwkill <no> chat mein Private).' },
          villager: { n: 'Warga', e: '🧑‍🌾', team: 'vil', d: 'Nahi ke paas hai Power sirf. Search karein werewolf ke zariye diskusi aur voting afternoon Day.' },
          seer: { n: 'Seer (Peramal)', e: '🔮', team: 'vil', d: 'Har night check karein ek Player: werewolf ya nahi (.wwcek <no> chat mein Private).' },
          guardian: { n: 'Guardian', e: '🛡️', team: 'vil', d: 'Har night protect ek Player (ijazat diri khud) se attack werewolf. Ijazat nahi hai log wohi 2 night beruntun (.wwjaga <no>).' },
          hunter: { n: 'Hunter (Pemburu)', e: '🏹', team: 'vil', d: 'Waqt aap Dead, Aap kar sakte hain shooting ek Player pilihanmu (.wwshoot <no>).' },
          witch: { n: 'Witch (Penyihir)', e: '🧪', team: 'vil', d: 'Ke paas hai 1 Potion penyembuh (.wwheal) aur 1 Poison (.wwracun <no>), har ek bohot seumur game. Max 1 Action per night.' },
        }
        const games = new Map()    // chat -> game
        const inGame = new Map()   // jid -> chat
        const tag = (j) => '@' + j.split('@')[0]
        const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const k = Math.floor(Math.random() * (i + 1));[a[i], a[k]] = [a[k], a[i]] } return a }

        function makeRoles(n) {
          const wolves = n >= 16 ? 4 : n >= 12 ? 3 : n >= 8 ? 2 : 1
          const roles = Array(wolves).fill('werewolf'); roles.push('seer', 'guardian')
          if (n >= 6) roles.push('hunter'); if (n >= 7) roles.push('witch')
          while (roles.length < n) roles.push('villager')
          return shuffle(roles)
        }

        // ── util game ──
        const P = (g, jid) => g.players.find(p => p.jid === jid)
        const num = (g, p) => g.players.indexOf(p) + 1
        const alive = (g) => g.players.filter(p => p.alive)
        const byNum = (g, s) => { const n = parseInt(s); return n >= 1 && n <= g.players.length ? g.players[n - 1] : null }
        const roster = (g, onlyAlive) => g.players.filter(p => !onlyAlive || p.alive).map(p => `${p.alive ? '▫️' : '💀'} ${num(g, p)}. ${tag(p.jid)}${p.alive ? '' : ` _(${ROLE[p.role].n})_`}`).join('\n')
        const dmList = (g, ps) => ps.map(p => `${num(g, p)}. ${p.name}`).join('\n')

        async function say(g, text, mentions) { try { await g.sock.sendMessage(g.chat, { text, mentions: mentions || g.players.map(p => p.jid) }) } catch (e) { console.log('[ww] nakaam bhejein group', e.message) } }
        async function dm(g, jid, text) { try { await g.sock.sendMessage(jid, { text }); return true } catch (e) { console.log('[ww] nakaam DM', jid, e.message); return false } }
        function timer(g, ms, fn) {
          const gen = ++g.gen; clearTimeout(g.timer)
          g.timer = setTimeout(() => { if (g.gen === gen && games.get(g.chat) === g) Promise.resolve(fn()).catch(e => console.log('[ww] timer', e.message)) }, ms)
        }
        const kill = (g, p) => { p.alive = false }

        function winner(g) {
          const al = alive(g), w = al.filter(p => p.role === 'werewolf').length, o = al.length - w
          return w === 0 ? 'vil' : w >= o ? 'wolf' : null
        }

        // ── siklus game ──
        async function startGame(g) {
          g.state = 'starting'
          const roles = makeRoles(g.players.length)
          g.players.forEach((p, i) => { p.role = roles[i]; p.alive = true })
          g.witch = { heal: true, poison: true }; g.lastGuard = null; g.day = 0
          const wolves = g.players.filter(p => p.role === 'werewolf'), failed = []
          for (const p of g.players) {
            const r = ROLE[p.role]
            let msg = `${r.e} *PERANMU: ${r.n.toUpperCase()}*\n${r.d}\n\nGame Group mein *${g.title}* — total ${g.players.length} pemain.`
            if (p.role === 'werewolf') msg += `\n\n🐺 Rekan werewolf: ${wolves.filter(w => w !== p).map(w => `${num(g, w)}. ${w.name}`).join(', ') || '(aap akela)'}`
            if (!(await dm(g, p.jid, msg))) failed.push(p)
          }
          const cnt = {}; g.players.forEach(p => cnt[p.role] = (cnt[p.role] || 0) + 1)
          await say(g, `🐺 *WEREWOLF STARTED!*\n━━━━━━━━━━━━━━━━━━━━\n${roster(g)}\n\n*Komposisi:* ${Object.entries(cnt).map(([k, v]) => `${ROLE[k].e} ${ROLE[k].n} x${v}`).join(' • ')}\nRole bheja gaya ke zariye *chat Private* ke bot.${failed.length ? `\n\n⚠️ Failed DM: ${failed.map(p => tag(p.jid)).join(' ')} — chat Private bot pehle, phir Ask peranmu ke sath *.wwrole*.` : ''}`)
          return startNight(g)
        }

        async function startNight(g) {
          g.state = 'night'; g.day++
          g.night = { wolfVotes: {}, seer: null, guard: null, done: new Set() }
          g.victim = null
          const al = alive(g), wolves = al.filter(p => p.role === 'werewolf')
          await say(g, `🌙 *NIGHT KE-${g.day}*\nVillage terlelap... Werewolf, Seer, aur Guardian: check karein *chat Private* bot abhi (${Math.round(T.night / 1000)} second).\n\n*Alive (${al.length}):*\n${roster(g, true)}`)
          g.need = new Set()
          const others = al.filter(p => p.role !== 'werewolf')
          for (const w of wolves) { g.need.add(w.jid); await dm(g, w.jid, `🐺 *NIGHT ${g.day} — chunein mangsa*\n${dmList(g, others)}\n\nReply karein: *.wwkill <no>*${wolves.length > 1 ? '\n(Voice Most se para werewolf jo menentukan)' : ''}`) }
          const seer = al.find(p => p.role === 'seer'); if (seer) { g.need.add(seer.jid); await dm(g, seer.jid, `🔮 *NIGHT ${g.day} — check karein kaun?*\n${dmList(g, al.filter(p => p !== seer))}\n\nReply karein: *.wwcek <no>*`) }
          const gd = al.find(p => p.role === 'guardian'); if (gd) { g.need.add(gd.jid); await dm(g, gd.jid, `🛡️ *NIGHT ${g.day} — protect kaun?*\n${dmList(g, al.filter(p => p.jid !== g.lastGuard))}\n\nReply karein: *.wwjaga <no>*${g.lastGuard ? '\n(ijazat nahi hai log wohi jaise semalam)' : ''}`) }
          timer(g, T.night, () => endStage1(g))
        }
        const checkStage1 = (g) => { if (g.state === 'night' && g.need.size === 0) endStage1(g) }

        async function endStage1(g) {
          if (g.state !== 'night') return
          g.state = 'witch'
          // tentukan Victim: awaz Most, seri → Random
          const tally = {}; for (const v of Object.values(g.night.wolfVotes)) tally[v] = (tally[v] || 0) + 1
          const top = Math.max(0, ...Object.values(tally)), cands = Object.keys(tally).filter(k => tally[k] === top)
          g.victim = cands.length ? cands[Math.floor(Math.random() * cands.length)] : null
          g.night.heal = false; g.night.poison = null
          const w = alive(g).find(p => p.role === 'witch')
          if (w && (g.witch.heal || g.witch.poison)) {
            const v = g.victim && P(g, g.victim), opts = []
            if (g.witch.heal && v) opts.push('*.wwheal* — selamatkan Victim')
            if (g.witch.poison) opts.push('*.wwracun <no>* — racuni Player')
            opts.push('*.wwskip* — nahi kar raha hai kuch bhi')
            await dm(g, w.jid, `🧪 *NIGHT ${g.day} — Turn Witch*\n${v ? `Werewolf attacking *${num(g, v)}. ${v.name}* aaj raat.` : 'Werewolf nahi attacking kaun pun night ye.'}\n\nPilihanmu (1 Action sirf):\n${opts.join('\n')}${g.witch.poison ? `\n\n${dmList(g, alive(g).filter(p => p !== w))}` : ''}`)
            g.need = new Set([w.jid])
            return timer(g, T.witch, () => resolveNight(g))
          }
          return resolveNight(g)
        }

        async function resolveNight(g) {
          if (!['witch', 'night'].includes(g.state)) return
          g.state = 'dawn'; clearTimeout(g.timer); g.gen++
          const deaths = []
          const v = g.victim && P(g, g.victim)
          if (v && v.alive && g.night.guard !== v.jid && !g.night.heal) { kill(g, v); deaths.push({ p: v, by: 'diterkam werewolf' }) }
          if (g.night.poison) { const t = P(g, g.night.poison); if (t && t.alive) { kill(g, t); deaths.push({ p: t, by: 'keracunan' }) } }
          g.lastGuard = g.night.guard
          let msg = `☀️ *MORNING Din KE-${g.day}*\n`
          msg += deaths.length ? deaths.map(d => `💀 ${tag(d.p.jid)} mila killed (${d.by}). Perannya: ${ROLE[d.p.role].e} *${ROLE[d.p.role].n}*`).join('\n') : '🕊️ Aaj raat sukoon — *maujood nahi hai Victim*.'
          await say(g, msg)
          return afterDeaths(g, deaths.map(d => d.p), () => startDay(g))
        }

        // hunter jo Dead shooting; check karein Winner; aage barhein
        async function afterDeaths(g, dead, cont) {
          let w = winner(g); if (w) return endGame(g, w)
          const hunter = dead.find(p => p.role === 'hunter')
          if (hunter) {
            g.state = 'hunter'; g.pendingHunter = hunter
            const targets = alive(g)
            await dm(g, hunter.jid, `🏹 *Aap DEAD — tembakan aakhri!*\n${dmList(g, targets)}\n\nReply karein *.wwshoot <no>* mein ${Math.round(T.hunter / 1000)} second.`)
            await say(g, `🏹 ${tag(hunter.jid)} hai *Hunter*! Ia mengangkat busurnya ke liye tembakan aakhri...`)
            g.afterHunter = cont
            return timer(g, T.hunter, () => hunterDone(g, null))
          }
          return cont()
        }
        async function hunterDone(g, target) {
          if (g.state !== 'hunter') return
          const h = g.pendingHunter; g.pendingHunter = null; clearTimeout(g.timer); g.gen++
          const cont = g.afterHunter; g.afterHunter = null
          if (target && target.alive) {
            kill(g, target)
            await say(g, `🏹 Bacha Bow ${tag(h.jid)} menembus ${tag(target.jid)}! Perannya: ${ROLE[target.role].e} *${ROLE[target.role].n}*`)
            const w = winner(g); if (w) return endGame(g, w)
          } else await say(g, `🏹 ${tag(h.jid)} nakaam membidik — Bow nahi terlepas.`)
          return cont()
        }

        async function startDay(g) {
          g.state = 'talk'
          await say(g, `🗣️ *DISKUSI* (${Math.round(T.talk / 1000)} second)\nDebatlah! Kaun jo mencurigakan?\n\n*Alive (${alive(g).length}):*\n${roster(g, true)}\n\n_Host sakta hai percepat ke sath *.wwlanjut*_`)
          timer(g, T.talk, () => startVote(g))
        }
        async function startVote(g) {
          if (g.state !== 'talk') return
          g.state = 'vote'; g.votes = {}
          await say(g, `🗳️ *VOTING* (${Math.round(T.vote / 1000)} second)\nGantung ek Player: *.wwvote <no>* • nahi select kar raha hai: *.wwvote 0*\n\n${roster(g, true)}`)
          timer(g, T.vote, () => resolveVote(g))
        }
        async function resolveVote(g) {
          if (g.state !== 'vote') return
          g.state = 'tally'; clearTimeout(g.timer); g.gen++
          const tally = {}; for (const v of Object.values(g.votes)) if (v !== 0) tally[v] = (tally[v] || 0) + 1
          const top = Math.max(0, ...Object.values(tally)), cands = Object.keys(tally).filter(k => tally[k] === top)
          const lines = Object.entries(tally).sort((a, b) => b[1] - a[1]).map(([j, n]) => `• ${tag(j)} — ${n} Voice`)
          let dead = []
          if (!cands.length || cands.length > 1) {
            await say(g, `🗳️ *Nateeja VOTING*\n${lines.join('\n') || '_tidak maujood hai suara_'}\n\n${cands.length > 1 ? '⚖️ Voice seri — nahi maujood hai jo digantung.' : '🤷 Nahi maujood hai jo select kiya gaya — nahi maujood hai jo digantung.'}`)
          } else {
            const t = P(g, cands[0]); kill(g, t); dead = [t]
            await say(g, `🗳️ *Nateeja VOTING*\n${lines.join('\n')}\n\n⚖️ ${tag(t.jid)} digantung warga! Perannya: ${ROLE[t.role].e} *${ROLE[t.role].n}*`)
          }
          return afterDeaths(g, dead, () => startNight(g))
        }

        async function endGame(g, side) {
          g.state = 'end'; clearTimeout(g.timer); g.gen++
          const wolfWin = side === 'wolf', winners = g.players.filter(p => (ROLE[p.role].team === 'wolf') === wolfWin)
          const n = g.players.length, rewards = []
          for (const p of winners) {
            const u = R.get(p.jid); if (!u) continue
            const d = R.today(); u.ww = u.ww && u.ww.d === d ? u.ww : { d, n: 0 }
            if (u.ww.n >= DAILY_REWARD_CAP) { rewards.push(`${p.name}: (limit Daily Reward Achieved)`); continue }
            u.ww.n++
            const surv = p.alive ? 1.2 : 1, gold = Math.floor((250 + 40 * n) * surv), ex = R.addExp(u, Math.floor((80 + 15 * n) * surv), { raw: true }); R.addGold(u, gold)
            rewards.push(`${p.name}: +${R.fmt(gold)} Paise, +${R.fmt(ex.amt)} EXP${ex.up ? ` ⬆Lv.${ex.lvl}` : ''}`)
          }
          R.save()
          await say(g, `🏆 *${wolfWin ? '🐺 PARA WEREWOLF WIN!' : '🏘️ VILLAGE WIN! Tamam werewolf musnah.'}*\n━━━━━━━━━━━━━━━━━━━━\n*Role sab Player:*\n${g.players.map(p => `${p.alive ? '▫️' : '💀'} ${num(g, p)}. ${tag(p.jid)} — ${ROLE[p.role].e} ${ROLE[p.role].n}`).join('\n')}${rewards.length ? `\n\n🎁 *Reward Winner (Player RPG):*\n${rewards.join('\n')}` : ''}\n\n_Main dobara: .wwcreate_`)
          cleanup(g)
        }
        function cleanup(g) { clearTimeout(g.timer); g.gen++; for (const p of g.players) if (inGame.get(p.jid) === g.chat) inGame.delete(p.jid); if (games.get(g.chat) === g) games.delete(g.chat) }

        const HELP = (p) => `🐺 *WEREWOLF*\n━━━━━━━━━━━━━━━━━━━━\n*Khelne ka tareeqa*\n1. Group mein: ${p}wwcreate → sab ${p}wwjoin (min ${MIN}, Max ${MAX})\n2. Host: ${p}wwstart → Role bheja gaya ke zariye *chat Private* bot\n3. *Night*: werewolf memangsa, seer checking, guardian protecting (Action ke zariye chat Private bot)\n4. *Afternoon*: diskusi phir ${p}wwvote <no> Group mein ke liye menggantung Suspect\n5. Village jeet gaye agar sab werewolf Dead; werewolf jeet gaye agar jumlahnya ≥ Remaining warga.\n\n*Command group:* ${p}wwcreate ${p}wwjoin ${p}wwleave ${p}wwstart ${p}wwplayers ${p}wwvote ${p}wwlanjut ${p}wwstop ${p}wwroles\n*Command Private:* ${p}wwkill ${p}wwcek ${p}wwjaga ${p}wwheal ${p}wwracun ${p}wwskip ${p}wwshoot ${p}wwrole`

        module.exports = {
          name: 'werewolf',
          alias: ['ww', 'wwcreate', 'wwjoin', 'wwleave', 'wwstart', 'wwstop', 'wwplayers', 'wwhelp', 'wwroles', 'wwlanjut', 'wwvote', 'wwkill', 'wwcek', 'wwjaga', 'wwheal', 'wwracun', 'wwskip', 'wwshoot', 'wwrole', 'werewolfhelp'],
          category: 'fun', noLimit: true, cmds: ['wwcreate', 'wwjoin', 'wwstart', 'wwplayers', 'wwvote', 'wwhelp'],
          menu: ['wwcreate', 'wwjoin', 'wwleave', 'wwstart', 'wwplayers', 'wwvote', 'wwlanjut', 'wwstop', 'wwroles', 'wwhelp'],
          desc: 'Werewolf 5-20 Player: .wwcreate, .wwjoin, .wwstart (Action night via chat Private)',
          T,   // diekspos ke liye testing
          _games: games,
          run: async ({ sock, m, command: c0, args, prefix, reply, pushname, isGroup, isAdmins, isCreator }) => {
            const c = c0 === 'ww' ? ((args.shift() || 'wwhelp').toLowerCase().replace(/^(?!ww)/, 'ww')) : c0
            const me = m.sender, name = (pushname && pushname !== 'no name') ? pushname : me.split('@')[0]

            if (['wwhelp', 'werewolfhelp'].includes(c)) return reply(HELP(prefix))
            if (c === 'wwroles') return reply('🐺 *ROLE WEREWOLF*\n\n' + Object.values(ROLE).map(r => `${r.e} *${r.n}*\n${r.d}`).join('\n\n') + `\n\n_Komposisi: werewolf ${[[5, 1], [8, 2], [12, 3], [16, 4]].map(([n, w]) => `${w} (≥${n} pemain)`).join(', ')}; Hunter shuru karein 6 Player, Witch shuru karein 7._`)

            // ── command Group ──
            if (['wwcreate', 'wwjoin', 'wwleave', 'wwstart', 'wwstop', 'wwplayers', 'wwvote', 'wwlanjut'].includes(c)) {
              if (!isGroup) return reply('Command ye istemal hota hai mein *group*. Action night (wwkill, wwcek, wagera.) istemal hota hai chat mein Private bot.')
              let g = games.get(m.chat)

              if (c === 'wwcreate') {
                if (g) return reply(`Ho chuka maujood hai game Group mein ye (${g.state === 'lobby' ? 'lobi Open — ' + prefix + 'wwjoin' : 'chal raha hai'}).`)
                if (inGame.has(me)) return reply('Aap abhi bhi maujood hai mein game doosra.')
                let title = 'is Group'; try { title = (await sock.groupMetadata(m.chat)).subject || title } catch {}
                g = { chat: m.chat, sock, host: me, title, state: 'lobby', players: [{ jid: me, name, alive: true }], gen: 0, timer: null }
                games.set(m.chat, g); inGame.set(me, m.chat)
                timer(g, T.lobby, async () => { if (g.state === 'lobby') { await say(g, '⌛ Lobi werewolf closed kyunki nahi started exact Time.'); cleanup(g) } })
                return sock.sendMessage(m.chat, { text: `🐺 *LOBI WEREWOLF OPENED* ki taraf se ${tag(me)}\nMinimal ${MIN}, Max ${MAX} Player.\n\nJoin karein: *${prefix}wwjoin*\nStart karein (host): *${prefix}wwstart*\n_Lobi closed automatic mein ${Math.round(T.lobby / 60000)} minute._\n\n${roster(g)}`, mentions: [me] }, { quoted: m })
              }
              if (!g) return reply(`Nahi maujood hai game Group mein ye. Banayein: ${prefix}wwcreate`)

              if (c === 'wwplayers') return sock.sendMessage(m.chat, { text: `🐺 *PLAYER (${g.players.length})* — ${g.state === 'lobby' ? 'lobi' : `Day ke-${g.day}`}\n${roster(g)}`, mentions: g.players.map(p => p.jid) }, { quoted: m })
              if (c === 'wwjoin') {
                if (g.state !== 'lobby') return reply('Game ho chuka walking, intezar karein Round agla / Next.')
                if (P(g, me)) return reply('Aap ho chuka join ho gaya.')
                if (inGame.has(me)) return reply('Aap abhi bhi maujood hai mein game group doosra.')
                if (g.players.length >= MAX) return reply(`Player bhara hua (${MAX}).`)
                g.players.push({ jid: me, name, alive: true }); inGame.set(me, m.chat)
                return sock.sendMessage(m.chat, { text: `✅ ${tag(me)} join ho gaya (${g.players.length}/${MAX}).${g.players.length >= MIN ? `\nHo chuka sirf! Host sakta *${prefix}wwstart*.` : `\nButuh ${MIN - g.players.length} lagi.`}`, mentions: [me] }, { quoted: m })
              }
              if (c === 'wwleave') {
                if (g.state !== 'lobby') return reply('Game ho chuka walking — nahi sakta hai bahir niklein. Host sakta hai stop kar raha hai ke sath .wwstop')
                if (!P(g, me)) return reply('Aap nahi maujood hai di lobi.')
                g.players = g.players.filter(p => p.jid !== me); inGame.delete(me)
                if (!g.players.length) { cleanup(g); return reply('Lobi khali — dibubarkan.') }
                if (g.host === me) g.host = g.players[0].jid
                return sock.sendMessage(m.chat, { text: `👋 ${tag(me)} bahir niklein. Host: ${tag(g.host)}`, mentions: [me, g.host] }, { quoted: m })
              }
              if (c === 'wwstop') {
                if (me !== g.host && !isAdmins && !isCreator) return reply('Sirf host / admin group jo sakta hai stop kar raha hai game.')
                await say(g, `🛑 Game werewolf stopped ki taraf se ${tag(me)}.${g.state !== 'lobby' ? `\n\n*Peran:*\n${g.players.map(p => `${num(g, p)}. ${tag(p.jid)} — ${ROLE[p.role] ? ROLE[p.role].n : '-'}`).join('\n')}` : ''}`, g.players.map(p => p.jid))
                return cleanup(g)
              }
              if (c === 'wwstart') {
                if (g.state !== 'lobby') return reply('Game ho chuka walking.')
                if (me !== g.host && !isAdmins && !isCreator) return reply(`Sirf host (${tag(g.host)}) jo sakta hai start kar raha hai.`)
                if (g.players.length < MIN) return reply(`Player kam (${g.players.length}/${MIN}).`)
                return startGame(g)
              }
              if (c === 'wwlanjut') {
                if (me !== g.host && !isAdmins && !isCreator) return reply('Sirf host / admin jo sakta hai mempercepat.')
                if (g.state !== 'talk') return reply('Sirf sakta hai waqt fase diskusi.')
                return startVote(g)
              }
              if (c === 'wwvote') {
                if (g.state !== 'vote') return reply('Abhi nahi hai waqt voting.')
                const p = P(g, me); if (!p || !p.alive) return reply('Sirf Player jo abhi bhi Alive jo sakta hai select kar raha hai.')
                const arg = (args[0] || '').trim()
                if (arg === '0' || /^skip$/i.test(arg)) { g.votes[me] = 0 }
                else { const t = byNum(g, arg); if (!t || !t.alive) return reply(`Chunein number Player jo Alive.\n${roster(g, true)}`); if (t === p) return reply('Nahi sakta hai select kar raha hai diri khud.'); g.votes[me] = t.jid }
                const done = Object.keys(g.votes).length, total = alive(g).length
                await sock.sendMessage(m.chat, { text: `🗳️ ${tag(me)} ho chuka select kar raha hai (${done}/${total}).`, mentions: [me] }, { quoted: m })
                if (done >= total) return resolveVote(g)
                return
              }
            }

            // ── command PRIVATE (Action night) ──
            if (isGroup) return reply(`Command *${prefix}${c}* sirf mein *chat Private* bot (taake khufiya). Kholein chat Private ke sath bot phir bhejein repeat.`)
            const chat = inGame.get(me), g = chat && games.get(chat)
            if (!g) return reply('Aap nahi ho raha mein game werewolf.')
            const p = P(g, me)
            if (c === 'wwrole') return reply(`${ROLE[p.role].e} Peranmu: *${ROLE[p.role].n}*\n${ROLE[p.role].d}${p.alive ? '' : '\n\n💀 Aap pehle hi Dead.'}`)
            if (!p.alive && c !== 'wwshoot') return reply('💀 Aap ho chuka Dead — mat membocorkan maloomat ke Player Alive ya.')
            const tgt = byNum(g, args[0])

            if (c === 'wwkill') {
              if (p.role !== 'werewolf') return reply('Aap nahi hai werewolf.')
              if (g.state !== 'night') return reply('Nahi hai waqt Action night.')
              if (!tgt || !tgt.alive || tgt.role === 'werewolf') return reply('Chunein number warga (nahi hai werewolf) jo abhi bhi Alive.')
              g.night.wolfVotes[me] = tgt.jid; g.need.delete(me); await reply(`🐺 Aap select kar raha hai memangsa *${num(g, tgt)}. ${tgt.name}*.`)
              for (const w of g.players.filter(x => x.role === 'werewolf' && x.alive && x.jid !== me)) dm(g, w.jid, `🐺 ${p.name} select kar raha hai mangsa: *${num(g, tgt)}. ${tgt.name}*`)
              return checkStage1(g)
            }
            if (c === 'wwcek') {
              if (p.role !== 'seer') return reply('Aap nahi hai seer.')
              if (g.state !== 'night') return reply('Nahi hai waqt Action night.')
              if (g.night.seer) return reply('Aap ho chuka checking night ye.')
              if (!tgt || !tgt.alive || tgt === p) return reply('Chunein number Player Alive is ke ilawa khud.')
              g.night.seer = tgt.jid; g.need.delete(me)
              await reply(`🔮 Penglihatanmu ke bare mein *${num(g, tgt)}. ${tgt.name}*: ${tgt.role === 'werewolf' ? '🐺 *WEREWOLF!*' : '✅ *Nahi werewolf.*'}`)
              return checkStage1(g)
            }
            if (c === 'wwjaga') {
              if (p.role !== 'guardian') return reply('Aap nahi hai guardian.')
              if (g.state !== 'night') return reply('Nahi hai waqt Action night.')
              if (g.night.guard) return reply('Aap ho chuka select kar raha hai night ye.')
              if (!tgt || !tgt.alive) return reply('Chunein number Player jo Alive.')
              if (tgt.jid === g.lastGuard) return reply('Nahi ijazat protecting shakhs jo sama 2 night beruntun.')
              g.night.guard = tgt.jid; g.need.delete(me); await reply(`🛡️ Aap protecting *${num(g, tgt)}. ${tgt.name}* night ye.`)
              return checkStage1(g)
            }
            if (['wwheal', 'wwracun', 'wwskip'].includes(c)) {
              if (p.role !== 'witch') return reply('Aap nahi hai witch.')
              if (g.state !== 'witch') return reply('Abhi nahi giliranmu (intezar karein DM se bot baad werewolf select kar raha hai).')
              if (c === 'wwskip') { await reply('🧪 Aap select kar raha hai chup night ye.'); return resolveNight(g) }
              if (c === 'wwheal') {
                if (!g.witch.heal) return reply('Potion penyembuhmu ho chuka khatam.')
                if (!g.victim) return reply('Nahi maujood hai Victim jo sakta hai diselamatkan night ye.')
                g.witch.heal = false; g.night.heal = true; await reply('🧪 Aap menyelamatkan Victim night ye.'); return resolveNight(g)
              }
              if (!g.witch.poison) return reply('Racunmu ho chuka khatam.')
              if (!tgt || !tgt.alive || tgt === p) return reply('Chunein number Player Alive is ke ilawa khud: .wwracun <no>')
              g.witch.poison = false; g.night.poison = tgt.jid; await reply(`🧪 Aap meracuni *${num(g, tgt)}. ${tgt.name}*.`); return resolveNight(g)
            }
            if (c === 'wwshoot') {
              if (g.state !== 'hunter' || !g.pendingHunter || g.pendingHunter !== p) return reply('Nahi maujood hai tembakan Hunter untukmu abhi.')
              if (!tgt || !tgt.alive) return reply('Chunein number Player jo abhi bhi Alive.')
              await reply(`🏹 Aap shooting *${num(g, tgt)}. ${tgt.name}*.`); return hunterDone(g, tgt)
            }
            return reply(HELP(prefix))
          },
        }
    }

const libs = {
    rpg: (module) => {
        const fmt = (n) => Math.floor(n).toLocaleString('id-ID')
        const user = (jid) => rpgUser(jid)
        module.exports = {
            fmt, today: dioWib, save: () => persist(),
            get: (jid) => (jid ? user(jid) : null),
            addGold: (u, n) => { const v = Math.floor(Number(n) || 0); u.money = (Number(u.money) || 0) + v; return v },
            addExp: (u, n) => { const v = Math.floor(Number(n) || 0); u.exp = (Number(u.exp) || 0) + v; return { amt: v, up: false, lvl: u.level || 1 } }
        }
    },
}

dioRegister("fun/werewolf", feature, libs)

let handler = (m, ctx) => dioRun("fun/werewolf", m, ctx)

handler.command = ['werewolf', 'werewolfhelp', 'ww', 'wwcek', 'wwcreate', 'wwheal', 'wwhelp', 'wwjaga', 'wwjoin', 'wwkill', 'wwlanjut', 'wwleave', 'wwplayers', 'wwracun', 'wwrole', 'wwroles', 'wwshoot', 'wwskip', 'wwstart', 'wwstop', 'wwvote']
handler.hide = ["werewolf", "ww", "wwleave", "wwstop", "wwroles", "wwlanjut", "wwkill", "wwcek", "wwjaga", "wwheal", "wwracun", "wwskip", "wwshoot", "wwrole", "werewolfhelp"]
handler.help = ["wwcreate", "wwjoin", "wwstart", "wwplayers", "wwvote", "wwhelp"]
handler.tags = ['fun']

const __plugin = handler

// ek command = naam file; command purana toh sub-command
export default oneCommand(__plugin, 'werewolf')
