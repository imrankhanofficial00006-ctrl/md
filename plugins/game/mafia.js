// cr: Abdul MD
// game/mafia — ek file: metadata + code feature (gabungan se engine8/plugins/game/mafia.js)
const __hm = require("../../lib/adapter/e8.js")
const __meta = {
  "name": "mafia",
  "command": [
    "mafia",
    "mafiagame",
    "mafgame"
  ],
  "category": "premium",
  "desc": "Game Mafia mazedar! Solo vs bot ya multiplayer Group mein (min 4 log)",
  "usage": ".mafia [join|start|stop|solo|vote|kill|save|check|status]",
  "owner": false,
  "group": false,
  "private": false,
  "premium": true,
  "admin": false,
  "botAdmin": false,
  "cooldown": 3,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/game").split('\\').join('/')
module.exports = __hm.plugin("game/mafia", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/mafia.js'
  const __hmExports = {};
  /**
 * ╔══════════════════════════════════════╗
 * ║ PLUGIN GAME MAFIA - WA BOT ║
 * ║ Solo (vs Bot) & Multiplayer (Group) ║
 * ╚══════════════════════════════════════╝
 *
 * COMMAND:
 * .mafia → Ke liye lobby / dekhein status game
 * .mafia join → Join karein ke lobby (multiplayer)
 * .mafia start → Start karein game (host/owner)
 * .mafia stop → Stop karein game paksa
 * .mafia solo → Seedha main solo vs bot
 * .mafia vote @x → Vote eliminasi Player (afternoon)
 * .mafia kill @x → Mafia select kar raha hai Victim (night, via DM)
 * .mafia save @x → Doctor menyelamatkan (night, via DM)
 * .mafia check @x → Detektif investigasi (night, via DM)
 * .mafia status → Dekhein status Player is waqt
 */
  
  const GAMES = new Map();
  
  const MIN_PLAYERS = 4;
  const MAX_PLAYERS = 10;
  const LOBBY_TIMEOUT = 3 * 60 * 1000;   
  const NIGHT_TIMEOUT = 90 * 1000;        
  const DAY_TIMEOUT   = 120 * 1000;
  
  const ROLE_TABLE = {
    4:  { mafia: 1, detective: 1, doctor: 1, citizen: 1 },
    5:  { mafia: 1, detective: 1, doctor: 1, citizen: 2 },
    6:  { mafia: 2, detective: 1, doctor: 1, citizen: 2 },
    7:  { mafia: 2, detective: 1, doctor: 1, citizen: 3 },
    8:  { mafia: 2, detective: 1, doctor: 1, citizen: 4 },
    9:  { mafia: 3, detective: 1, doctor: 1, citizen: 4 },
    10: { mafia: 3, detective: 1, doctor: 1, citizen: 5 },
  };
  
  const ROLE_EMOJI = {
    mafia:    "🔪",
    detective:"🔍",
    doctor:   "💉",
    citizen:  "👤",
  };
  
  const ROLE_DESC = {
    mafia:    "Aap hai *Mafia* 🔪\nAaj raat Aap kar sakte hain killing ek warga.\nUse karein: `.mafia kill @naam`",
    detective:"Aap hai *Detektif* 🔍\nAaj raat Aap kar sakte hain investigasi ek Player.\nUse karein: `.mafia check @naam`",
    doctor:   "Aap hai *Doctor* 💉\nAaj raat Aap kar sakte hain menyelamatkan ek Player.\nUse karein: `.mafia save @naam`",
    citizen:  "Aap hai *Warga* 👤\nBertahan Alive aur help karein find karein Mafia!\nWaqt afternoon: `.mafia vote @naam`",
  };
  
  const BOT_NAMES = ["Andi", "Budi", "Cici", "Dedi"];
  const BOT_JID_PREFIX = "bot_";
  
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  
  function shuffle(arr) {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }
  
  function getName(jid, game) {
    if (jid.startsWith(BOT_JID_PREFIX)) {
      return game.players[jid]?.name || jid;
    }
    return game.players[jid]?.name || jid.split("@")[0];
  }
  
  function isBot(jid) {
    return jid.startsWith(BOT_JID_PREFIX);
  }
  
  function getAlivePlayers(game) {
    return Object.entries(game.players)
      .filter(([, p]) => p.alive)
      .map(([jid]) => jid);
  }
  
  function getAliveByRole(game, role) {
    return Object.entries(game.players)
      .filter(([, p]) => p.alive && p.role === role)
      .map(([jid]) => jid);
  }
  
  function buildPlayerList(game) {
    const alive = [];
    const dead  = [];
    for (const [jid, p] of Object.entries(game.players)) {
      const isB = isBot(jid);
      const name = getName(jid, game);
      const tag  = isB ? `🤖 ${name}` : `👤 ${name}`;
      if (p.alive) alive.push(`┃  ✅ ${tag}`);
      else         dead.push(`┃  💀 ${tag} ─ ${ROLE_EMOJI[p.role]} ${p.role}`);
    }
    return { alive, dead };
  }
  
  function checkWinCondition(game) {
    const aliveMafia   = getAliveByRole(game, "mafia").length;
    const aliveGood    = getAlivePlayers(game).filter(j => game.players[j].role !== "mafia").length;
  
    if (aliveMafia === 0) return "citizen";
    if (aliveMafia >= aliveGood) return "mafia";
    return null;
  }
  
  async function sendDM(sock, jid, text) {
    if (isBot(jid)) return; 
    try {
      await sock.sendMessage(jid, { text });
    } catch (_) {}
  }
  
  function createGame(chatId, hostJid, hostName, isSolo = false) {
    return {
      chatId,
      hostJid,
      isSolo,
      phase: "lobby",       
      round: 0,
      players: {
        [hostJid]: { name: hostName, role: null, alive: true, voted: null }
      },
      nightActions: {},     
      votes: {},            
      lobbyTimer: null,
      phaseTimer: null,
      lastResult: null,
    };
  }
  
  function assignRoles(game) {
    const jids = Object.keys(game.players);
    const n = jids.length;
    const table = ROLE_TABLE[Math.min(n, 10)] || ROLE_TABLE[10];
  
    const roleList = [];
    for (const [role, count] of Object.entries(table)) {
      for (let i = 0; i < count; i++) roleList.push(role);
    }
  
    const shuffled = shuffle(roleList);
    const shuffledJids = shuffle(jids);
  
    shuffledJids.forEach((jid, i) => {
      game.players[jid].role = shuffled[i] || "citizen";
    });
  }
  
  function botNightAction(game) {
    const alivePlayers = getAlivePlayers(game);
  
    const botMafia = getAliveByRole(game, "mafia").filter(isBot);
    if (botMafia.length > 0 && !game.nightActions.mafia) {
      const targets = alivePlayers.filter(j => game.players[j].role !== "mafia");
      if (targets.length > 0) {
        game.nightActions.mafia = targets[Math.floor(Math.random() * targets.length)];
      }
    }
  
    const botDoctor = getAliveByRole(game, "doctor").filter(isBot);
    if (botDoctor.length > 0 && !game.nightActions.doctor) {
      const target = alivePlayers[Math.floor(Math.random() * alivePlayers.length)];
      game.nightActions.doctor = target;
    }
  
    const botDetective = getAliveByRole(game, "detective").filter(isBot);
    if (botDetective.length > 0 && !game.nightActions.detective) {
      const nonDetective = alivePlayers.filter(j => game.players[j].role !== "detective");
      if (nonDetective.length > 0) {
        game.nightActions.detective = nonDetective[Math.floor(Math.random() * nonDetective.length)];
      }
    }
  }
  
  function botDayVote(game) {
    const alivePlayers = getAlivePlayers(game);
    for (const jid of alivePlayers) {
      if (!isBot(jid)) continue;
      if (game.votes[jid]) continue;
      const targets = alivePlayers.filter(j => j !== jid);
      if (targets.length > 0) {
        game.votes[jid] = targets[Math.floor(Math.random() * targets.length)];
      }
    }
  }
  
  function resolveNight(game) {
    const killed   = game.nightActions.mafia   || null;
    const saved    = game.nightActions.doctor  || null;
    const checked  = game.nightActions.detective || null;
    const checkedRole = checked ? game.players[checked]?.role : null;
  
    let result = { killed: null, saved: false, checked, checkedRole };
  
    if (killed && killed !== saved) {
      game.players[killed].alive = false;
      result.killed = killed;
    } else if (killed && killed === saved) {
      result.saved = true;
    }
  
    game.nightActions = {};
    return result;
  }
  
  function resolveVote(game) {
    const tally = {};
    for (const target of Object.values(game.votes)) {
      tally[target] = (tally[target] || 0) + 1;
    }
  
    let maxVote = 0;
    let eliminated = null;
  
    for (const [jid, count] of Object.entries(tally)) {
      if (count > maxVote) { maxVote = count; eliminated = jid; }
    }
  
    const topCount = Object.values(tally).filter(c => c === maxVote).length;
    if (topCount > 1) eliminated = null;
  
    if (eliminated) game.players[eliminated].alive = false;
  
    game.votes = {};
    return { eliminated, tally };
  }
  
  const pluginConfig = {
    name: "mafia",
    alias: ["mafiaGame", "mafgame"],
    category: "game",
    description: "Game Mafia mazedar! Solo vs bot ya multiplayer Group mein (min 4 shakhs)",
    usage: ".mafia [join|start|stop|solo|vote|kill|save|check|status]",
    example: ".mafia solo | .mafia join | .mafia vote @Player",
    isOwner: false,
    isPremium: true,
    isGroup: false,
    isPrivate: false,
    cooldown: 3,
    energi: 0,
    isEnabled: true,
    skipRegistration: false,
  };
  
  async function handler(m, { sock, args }) {
    const sub     = (args[0] || "").toLowerCase().trim();
    const chatId  = m.chat;
    const senderJid = m.sender;
    const senderName = m.pushName || senderJid.split("@")[0];
  
    const game = GAMES.get(chatId);
  
    if (sub === "solo") {
      if (game && game.phase !== "ended") {
        return m.reply(`⚠️ Ho chuka maujood hai game on chat mein ye!\nUse karein \`.mafia stop\` ke liye menghentikannya.`);
      }
  
      const newGame = createGame(chatId, senderJid, senderName, true);
      GAMES.set(chatId, newGame);
  
      BOT_NAMES.forEach((name, i) => {
        const botJid = `${BOT_JID_PREFIX}${i}`;
        newGame.players[botJid] = { name, role: null, alive: true, voted: null };
      });
  
      await m.reply(
        `🎮 *ɢᴀᴍᴇ ᴍᴀꜰɪᴀ - sᴏʟᴏ ᴍᴏᴅᴇ*\n\n` +
        `╭┈┈⬡「 👥 *ᴘᴇᴍᴀɪɴ* 」\n` +
        `┃  🧑 ${senderName} (Aap)\n` +
        BOT_NAMES.map(n => `┃  🤖 ${n} (Bot)`).join("\n") + "\n" +
        `╰┈┈┈┈┈┈┈┈⬡\n\n` +
        `> Start kar raha hai game mein 3 second...`
      );
  
      await sleep(3000);
      await startGame(newGame, sock, m);
      return;
    }
  
    if (!sub || sub === "buat" || sub === "create" || sub === "new") {
      if (game && game.phase !== "ended") {
        return m.reply(
          `⚠️ Ho chuka maujood hai game on!\n\n` +
          `Istemal karein \`.mafia join\` ke liye join ho gaya\n` +
          `ya \`.mafia status\` ke liye dekhein Condition game.`
        );
      }
  
      const newGame = createGame(chatId, senderJid, senderName, false);
      GAMES.set(chatId, newGame);
  
      newGame.lobbyTimer = setTimeout(async () => {
        const g = GAMES.get(chatId);
        if (!g || g.phase !== "lobby") return;
        const count = Object.keys(g.players).length;
        if (count < MIN_PLAYERS) {
          GAMES.delete(chatId);
          await sock.sendMessage(chatId, {
            text: `⏰ *Lobby closed automatic*\n\nKaafi nahi hai Player (${count}/${MIN_PLAYERS}).\nGame cancelled.`
          });
        } else {
          await startGame(g, sock, m);
        }
      }, LOBBY_TIMEOUT);
  
      await m.reply(
        `🃏 *ʟᴏʙʙʏ ɢᴀᴍᴇ ᴍᴀꜰɪᴀ*\n\n` +
        `╭┈┈⬡「 📋 *ɪɴꜰᴏ* 」\n` +
        `┃ 🎯 Host   : *${senderName}*\n` +
        `┃ 👥 Player : *1/${MAX_PLAYERS}*\n` +
        `┃ ⏳ Timeout: *3 minute*\n` +
        `╰┈┈┈┈┈┈┈┈⬡\n\n` +
        `╭┈┈⬡「 📌 *ᴘᴇʀɪɴᴛᴀʜ* 」\n` +
        `┃ Join karein : \`.mafia join\`\n` +
        `┃ Shuru karein   : \`.mafia start\` (host)\n` +
        `┃ Cancel   : \`.mafia stop\` (host)\n` +
        `╰┈┈┈┈┈┈┈┈⬡\n\n` +
        `> Min ${MIN_PLAYERS} Player ke liye start kar raha hai!`
      );
      return;
    }
  
    if (sub === "join" || sub === "gabung") {
      if (!game || game.phase === "ended") {
        return m.reply(`❌ Nahi maujood hai lobby on!\nKe liye lobby naya: \`.mafia\``);
      }
      if (game.phase !== "lobby") {
        return m.reply(`❌ Game ho chuka walking! Intezar karein Round agla / Next.`);
      }
      if (game.players[senderJid]) {
        return m.reply(`⚠️ Aap ho chuka maujood hai di lobby!`);
      }
      if (Object.keys(game.players).length >= MAX_PLAYERS) {
        return m.reply(`❌ Lobby bhara hua! (${MAX_PLAYERS}/${MAX_PLAYERS})`);
      }
  
      game.players[senderJid] = { name: senderName, role: null, alive: true, voted: null };
      const count = Object.keys(game.players).length;
  
      await m.reply(
        `✅ *${senderName}* join ho gaya ke lobby!\n\n` +
        `👥 Player: *${count}/${MAX_PLAYERS}*\n` +
        (count >= MIN_PLAYERS
          ? `> Host sakta hai type karein \`.mafia start\` ke liye start kar raha hai!`
          : `> Zaroorat hai ${MIN_PLAYERS - count} Player dobara`)
      );
      return;
    }
  
    if (sub === "start" || sub === "mulai") {
      if (!game || game.phase === "ended") {
        return m.reply(`❌ Nahi maujood hai lobby on! Banayein pehle: \`.mafia\``);
      }
      if (game.phase !== "lobby") {
        return m.reply(`⚠️ Game ho chuka walking!`);
      }
      if (senderJid !== game.hostJid) {
        return m.reply(`❌ Sirf *host* jo sakta hai start kar raha hai game!`);
      }
  
      const count = Object.keys(game.players).length;
      if (count < MIN_PLAYERS) {
        return m.reply(`❌ Player kam! Zaroorat hai min *${MIN_PLAYERS}* shakhs. (Abhi: ${count})`);
      }
  
      clearTimeout(game.lobbyTimer);
      await startGame(game, sock, m);
      return;
    }
  
    if (sub === "stop" || sub === "batal" || sub === "end") {
      if (!game || game.phase === "ended") {
        return m.reply(`❌ Nahi maujood hai game on!`);
      }
      if (senderJid !== game.hostJid) {
        return m.reply(`❌ Sirf *host* jo sakta hai stop kar raha hai game!`);
      }
  
      clearTimeout(game.lobbyTimer);
      clearTimeout(game.phaseTimer);
      game.phase = "ended";
      GAMES.delete(chatId);
  
      await m.reply(
        `🛑 *Game Mafia stopped!*\n\n` +
        `> Stopped ki taraf se host: *${senderName}*`
      );
      return;
    }
  
    if (sub === "status" || sub === "info") {
      if (!game || game.phase === "ended") {
        return m.reply(`❌ Nahi maujood hai game on chat mein ye.\nStart karein ke sath: \`.mafia\` ya \`.mafia solo\``);
      }
  
      const { alive, dead } = buildPlayerList(game);
      const phaseText = game.phase === "lobby" ? "⏳ Lobby" :
                        game.phase === "night"  ? "🌙 Night" :
                        game.phase === "day"    ? "☀️ Afternoon" : "-";
  
      await m.reply(
        `🃏 *sTᴀᴛᴜs ɢᴀᴍᴇ ᴍᴀꜰɪᴀ*\n\n` +
        `╭┈┈⬡「 📊 *ɪɴꜰᴏ* 」\n` +
        `┃ 🎯 Fase   : *${phaseText}*\n` +
        `┃ 🔄 Round : *${game.round}*\n` +
        `┃ 👥 Alive : *${alive.length}*\n` +
        `┃ 💀 Dead : *${dead.length}*\n` +
        `╰┈┈┈┈┈┈┈┈⬡\n\n` +
        `╭┈┈⬡「 ✅ *ᴍᴀsɪʜ ʜɪᴅᴜᴘ* 」\n` +
        (alive.length ? alive.join("\n") : "┃ (empty)") + "\n" +
        `╰┈┈┈┈┈┈┈┈⬡` +
        (dead.length
          ? `\n\n╭┈┈⬡「 💀 *sᴜᴅᴀʜ ᴍᴀᴛɪ* 」\n` + dead.join("\n") + "\n╰┈┈┈┈┈┈┈┈⬡"
          : "")
      );
      return;
    }
  
    if (sub === "vote" || sub === "pilih") {
      if (!game || game.phase !== "day") {
        return m.reply(`❌ Voting sirf sakta hai kiya jata hai waqt *fase afternoon*!`);
      }
      if (!game.players[senderJid] || !game.players[senderJid].alive) {
        return m.reply(`❌ Aap nahi sakta hai vote (ho chuka Dead ya nahi hai Player).`);
      }
      if (game.votes[senderJid]) {
        return m.reply(`⚠️ Aap ho chuka vote *${getName(game.votes[senderJid], game)}*!`);
      }
  
      const mentioned = m.mentionedJid?.[0] || args[1]?.replace(/[^0-9]/g, "") + "@s.whatsapp.net";
      const targetJid = mentioned;
  
      if (!targetJid || !game.players[targetJid]) {
        return m.reply(`❌ Player nahi mila! Tag Player jo valid.\nMisaal: \`.mafia vote @Player\``);
      }
      if (!game.players[targetJid].alive) {
        return m.reply(`❌ *${getName(targetJid, game)}* ho chuka Dead!`);
      }
      if (targetJid === senderJid) {
        return m.reply(`❌ Nahi sakta hai vote diri khud!`);
      }
  
      game.votes[senderJid] = targetJid;
  
      const totalAlive = getAlivePlayers(game).length;
      const totalVoted = Object.keys(game.votes).length;
  
      await m.reply(
        `🗳️ *${senderName}* vote ke liye *${getName(targetJid, game)}*!\n\n` +
        `┃ Vote dakhil hon: *${totalVoted}/${totalAlive}*`
      );
  
      botDayVote(game);
  
      const allVoted = getAlivePlayers(game).every(j => game.votes[j]);
      if (allVoted) {
        clearTimeout(game.phaseTimer);
        await resolveDayPhase(game, sock, chatId);
      }
      return;
    }
  
    if (sub === "kill" || sub === "bunuh") {
      if (!game || game.phase !== "night") {
        return m.reply(`❌ Action ye sirf sakta hai kiya jata hai waqt *night din*!`);
      }
      const player = game.players[senderJid];
      if (!player || !player.alive) return m.reply(`❌ Aap nahi hai Player on!`);
      if (player.role !== "mafia")  return m.reply(`❌ Sirf *Mafia* jo sakta hai kar raha hai ye!`);
      if (game.nightActions.mafia)  return m.reply(`⚠️ Mafia ho chuka select kar raha hai target night ye!`);
  
      const mentioned = m.mentionedJid?.[0] || args[1]?.replace(/[^0-9]/g, "") + "@s.whatsapp.net";
      const targetJid = mentioned;
  
      if (!targetJid || !game.players[targetJid]) {
        return m.reply(`❌ Target nahi mila! Istemal karein: \`.mafia kill @naam\``);
      }
      if (!game.players[targetJid].alive)  return m.reply(`❌ Target ho chuka Dead!`);
      if (targetJid === senderJid)         return m.reply(`❌ Nahi sakta hai killing diri khud!`);
      if (game.players[targetJid].role === "mafia") return m.reply(`❌ Nahi sakta hai killing sesama Mafia!`);
  
      game.nightActions.mafia = targetJid;
      await sendDM(sock, senderJid, `🔪 Aap select kar raha hai *${getName(targetJid, game)}* ke taur par target night ye!`);
      await m.reply(`✅ Target selected! Intezar karein Fajr...`);
  
      await checkNightComplete(game, sock, chatId);
      return;
    }
  
    if (sub === "save" || sub === "selamatkan") {
      if (!game || game.phase !== "night") {
        return m.reply(`❌ Action ye sirf sakta hai kiya jata hai waqt *night din*!`);
      }
      const player = game.players[senderJid];
      if (!player || !player.alive)  return m.reply(`❌ Aap nahi hai Player on!`);
      if (player.role !== "doctor")  return m.reply(`❌ Sirf *Doctor* jo sakta hai kar raha hai ye!`);
      if (game.nightActions.doctor)  return m.reply(`⚠️ Doctor ho chuka select kar raha hai target night ye!`);
  
      const mentioned = m.mentionedJid?.[0] || args[1]?.replace(/[^0-9]/g, "") + "@s.whatsapp.net";
      const targetJid = mentioned;
  
      if (!targetJid || !game.players[targetJid]) {
        return m.reply(`❌ Target nahi mila! Istemal karein: \`.mafia save @naam\``);
      }
      if (!game.players[targetJid].alive) return m.reply(`❌ Target ho chuka Dead!`);
  
      game.nightActions.doctor = targetJid;
      await sendDM(sock, senderJid, `💉 Aap select kar raha hai menyelamatkan *${getName(targetJid, game)}* night ye!`);
      await m.reply(`✅ Options Saved! Intezar karein Fajr...`);
  
      await checkNightComplete(game, sock, chatId);
      return;
    }
  
    if (sub === "check" || sub === "selidiki") {
      if (!game || game.phase !== "night") {
        return m.reply(`❌ Action ye sirf sakta hai kiya jata hai waqt *night din*!`);
      }
      const player = game.players[senderJid];
      if (!player || !player.alive)      return m.reply(`❌ Aap nahi hai Player on!`);
      if (player.role !== "detective")   return m.reply(`❌ Sirf *Detektif* jo sakta hai kar raha hai ye!`);
      if (game.nightActions.detective)   return m.reply(`⚠️ Detektif ho chuka kar raha hai investigasi night ye!`);
  
      const mentioned = m.mentionedJid?.[0] || args[1]?.replace(/[^0-9]/g, "") + "@s.whatsapp.net";
      const targetJid = mentioned;
  
      if (!targetJid || !game.players[targetJid]) {
        return m.reply(`❌ Target nahi mila! Istemal karein: \`.mafia check @naam\``);
      }
      if (!game.players[targetJid].alive) return m.reply(`❌ Target ho chuka Dead!`);
      if (targetJid === senderJid)        return m.reply(`❌ Nahi sakta hai menyelidiki diri khud!`);
  
      game.nightActions.detective = targetJid;
      const targetRole = game.players[targetJid].role;
      const isMafia    = targetRole === "mafia";
  
      await sendDM(sock, senderJid,
        `🔍 *Nateeja Investigasi*\n\n` +
        `Player: *${getName(targetJid, game)}*\n` +
        `Status: ${isMafia ? "🔴 *MAFIA!* Wo hai Member Mafia!" : "🟢 *NAHI Mafia.* Wo warga normal."}`
      );
      await m.reply(`✅ Investigasi khatam! Check karein DM/PM aap ke liye hasilnya.`);
  
      await checkNightComplete(game, sock, chatId);
      return;
    }
  
    await m.reply(
      `🃏 *ɢᴀᴍᴇ ᴍᴀꜰɪᴀ*\n\n` +
      `╭┈┈⬡「 📌 *ᴘᴇʀɪɴᴛᴀʜ* 」\n` +
      `┃ 🎮 Solo      : \`.mafia solo\`\n` +
      `┃ 🏠 Banayein Lobby: \`.mafia\`\n` +
      `┃ 🚪 Join karein : \`.mafia join\`\n` +
      `┃ ▶️ Shuru karein     : \`.mafia start\`\n` +
      `┃ 🛑 Stop      : \`.mafia stop\`\n` +
      `┃ 📊 Status    : \`.mafia status\`\n` +
      `┃ 🗳️ Vote      : \`.mafia vote @x\`\n` +
      `┃ 🔪 Kill      : \`.mafia kill @x\` (Mafia)\n` +
      `┃ 💉 Save      : \`.mafia save @x\` (Doctor)\n` +
      `┃ 🔍 Check     : \`.mafia check @x\` (Detektif)\n` +
      `╰┈┈┈┈┈┈┈┈⬡\n\n` +
      `╭┈┈⬡「 👥 *ᴘᴇʀᴀɴ* 」\n` +
      `┃ 🔪 Mafia : Kill warga har night\n` +
      `┃ 🔍 Detektif : Selidiki 1 Player per night\n` +
      `┃ 💉 Doctor : Selamatkan 1 Player per night\n` +
      `┃ 👤 Warga : Find karein & eliminasi Mafia!\n` +
      `╰┈┈┈┈┈┈┈┈⬡\n\n` +
      `> Min *${MIN_PLAYERS}* Player · Max *${MAX_PLAYERS}* Player`
    );
  }
  
  async function startGame(game, sock, m) {
    assignRoles(game);
    game.phase = "night";
    game.round = 1;
  
    const chatId = game.chatId;
  
    await sock.sendMessage(chatId, {
      text:
        `🎉 *ɢᴀᴍᴇ ᴍᴀꜰɪᴀ ᴅɪᴍᴜʟᴀɪ!*\n\n` +
        `╭┈┈⬡「 👥 *ᴘᴇᴍᴀɪɴ (${Object.keys(game.players).length})* 」\n` +
        Object.values(game.players).map(p =>
          `┃  ${isBot(Object.entries(game.players).find(([,v])=>v===p)?.[0] || "") ? "🤖" : "👤"} ${p.name}`
        ).join("\n") + "\n" +
        `╰┈┈┈┈┈┈┈┈⬡\n\n` +
        `> Role ho chuka shared ke zariye DM/PM!\n> Night pehla started... 🌙`
    });
  
    await sleep(1500);
  
    for (const [jid, p] of Object.entries(game.players)) {
      if (isBot(jid)) continue;
      await sendDM(sock, jid,
        `🃏 *ᴘᴇʀᴀɴᴍᴜ ᴅɪ ɢᴀᴍᴇ ᴍᴀꜰɪᴀ*\n\n` +
        `${ROLE_EMOJI[p.role]} ${ROLE_DESC[p.role]}\n\n` +
        `> Mat beritahu peranmu ke koi bhi! 🤫`
      );
    }
  
    await startNightPhase(game, sock, chatId);
  }
  
  async function startNightPhase(game, sock, chatId) {
    game.phase = "night";
    game.nightActions = {};
  
    await sock.sendMessage(chatId, {
      text:
        `🌙 *ᴍᴀʟᴀᴍ ʜᴀʀɪ - ʀᴏɴᴅᴇ ${game.round}*\n\n` +
        `╭┈┈⬡「 🌑 *ᴀᴋsɪ ᴍᴀʟᴀᴍ* 」\n` +
        `┃ 🔪 Mafia    → \`.mafia kill @x\`\n` +
        `┃ 💉 Doctor → \`.mafia save @x\`\n` +
        `┃ 🔍 Detektif → \`.mafia check @x\`\n` +
        `╰┈┈┈┈┈┈┈┈⬡\n\n` +
        `⏳ Waqt: *${NIGHT_TIMEOUT / 1000} second*\n` +
        `> Sab Action bheja gaya ke zariye chat ye ya DM!`
    });
  
    botNightAction(game);
  
    clearTimeout(game.phaseTimer);
    game.phaseTimer = setTimeout(async () => {
      const g = GAMES.get(chatId);
      if (!g || g.phase !== "night") return;
      
      botNightAction(g);
      await resolveDayPhase(g, sock, chatId, true);
    }, NIGHT_TIMEOUT);
  
    await checkNightComplete(game, sock, chatId);
  }
  
  async function checkNightComplete(game, sock, chatId) {
    const aliveMafia    = getAliveByRole(game, "mafia");
    const aliveDoctor   = getAliveByRole(game, "doctor");
    const aliveDetective = getAliveByRole(game, "detective");
  
    const mafiaReal    = aliveMafia.filter(j => !isBot(j));
    const doctorReal   = aliveDoctor.filter(j => !isBot(j));
    const detectiveReal = aliveDetective.filter(j => !isBot(j));
  
    const mafiaOk    = game.nightActions.mafia    || aliveMafia.length === 0;
    const doctorOk   = game.nightActions.doctor   || aliveDoctor.length === 0;
    const detectiveOk = game.nightActions.detective || aliveDetective.length === 0;
  
    const needMafia    = !game.nightActions.mafia    && mafiaReal.length > 0;
    const needDoctor   = !game.nightActions.doctor   && doctorReal.length > 0;
    const needDetective = !game.nightActions.detective && detectiveReal.length > 0;
  
    if (!needMafia && !needDoctor && !needDetective) {
      clearTimeout(game.phaseTimer);
      await sleep(1000);
      await resolveNightAndStartDay(game, sock, chatId);
    }
  }
  
  async function resolveNightAndStartDay(game, sock, chatId) {
    
    botNightAction(game);
  
    const result = resolveNight(game);
  
    let nightReport = `🌅 *sᴜʙᴜʜ ᴛɪʙᴀ - ʀᴏɴᴅᴇ ${game.round}*\n\n`;
    nightReport += `╭┈┈⬡「 🌙 *ʜᴀsɪʟ ᴍᴀʟᴀᴍ* 」\n`;
  
    if (result.killed) {
      const killedName = getName(result.killed, game);
      const killedRole = game.players[result.killed]?.role;
      nightReport += `┃ 💀 *${killedName}* killed Mafia!\n`;
      nightReport += `┃ 🔖 Perannya: ${ROLE_EMOJI[killedRole]} *${killedRole}*\n`;
    } else if (result.saved) {
      nightReport += `┃ 💉 Koi shakhs diselamatkan Doctor!\n`;
      nightReport += `┃ 🌙 Nahi maujood hai Victim night ye!\n`;
    } else {
      nightReport += `┃ 🌙 Nahi maujood hai Victim night ye!\n`;
    }
    nightReport += `╰┈┈┈┈┈┈┈┈⬡`;
  
    await sock.sendMessage(chatId, { text: nightReport });
  
    const winner = checkWinCondition(game);
    if (winner) {
      await endGame(game, sock, chatId, winner);
      return;
    }
  
    await sleep(2000);
    await startDayPhase(game, sock, chatId);
  }
  
  async function startDayPhase(game, sock, chatId) {
    game.phase = "day";
    game.votes  = {};
  
    const { alive } = buildPlayerList(game);
    const alivePlayers = getAlivePlayers(game);
  
    let playerList = alivePlayers.map((jid, i) => {
      const name = getName(jid, game);
      const tag  = isBot(jid) ? `🤖 ${name}` : `👤 ${name}`;
      return `┃ ${i + 1}. ${tag}`;
    }).join("\n");
  
    await sock.sendMessage(chatId, {
      text:
        `☀️ *ꜰᴀsᴇ sɪᴀɴɢ - ʀᴏɴᴅᴇ ${game.round}*\n\n` +
        `Diskusikan kaun jo mencurigakan!\n` +
        `Phir vote ke liye eliminasi.\n\n` +
        `╭┈┈⬡「 👥 *ᴘᴇᴍᴀɪɴ ʜɪᴅᴜᴘ* 」\n` +
        playerList + "\n" +
        `╰┈┈┈┈┈┈┈┈⬡\n\n` +
        `🗳️ Vote: \`.mafia vote @naam\`\n` +
        `⏳ Waqt: *${DAY_TIMEOUT / 1000} second*`
    });
  
    await sleep(3000);
    botDayVote(game);
  
    clearTimeout(game.phaseTimer);
    game.phaseTimer = setTimeout(async () => {
      const g = GAMES.get(chatId);
      if (!g || g.phase !== "day") return;
      botDayVote(g); 
      await resolveDayPhase(g, sock, chatId, true);
    }, DAY_TIMEOUT);
  
    await checkDayComplete(game, sock, chatId);
  }
  
  async function checkDayComplete(game, sock, chatId) {
    const alivePlayers = getAlivePlayers(game);
    const allVoted     = alivePlayers.every(j => game.votes[j]);
    if (allVoted) {
      clearTimeout(game.phaseTimer);
      await resolveDayPhase(game, sock, chatId);
    }
  }
  
  async function resolveDayPhase(game, sock, chatId, timeout = false) {
    botDayVote(game); 
    const { eliminated, tally } = resolveVote(game);
  
    let tallyText = Object.entries(tally)
      .sort(([,a],[,b]) => b - a)
      .map(([jid, count]) => `┃ ${getName(jid, game)}: ${count} vote`)
      .join("\n");
  
    let dayReport = `🗳️ *ʜᴀsɪʟ ᴠᴏᴛɪɴɢ - ʀᴏɴᴅᴇ ${game.round}*\n\n`;
    dayReport += `╭┈┈⬡「 📊 *ʀᴇᴋᴀᴘ ᴠᴏᴛᴇ* 」\n`;
    dayReport += tallyText + "\n";
    dayReport += `╰┈┈┈┈┈┈┈┈⬡\n\n`;
  
    if (eliminated) {
      const elimName = getName(eliminated, game);
      const elimRole = game.players[eliminated]?.role;
      dayReport += `╭┈┈⬡「 💀 *ᴇʟɪᴍɪɴᴀsɪ* 」\n`;
      dayReport += `┃ *${elimName}* dieliminasi warga!\n`;
      dayReport += `┃ Perannya: ${ROLE_EMOJI[elimRole]} *${elimRole}*\n`;
      dayReport += `╰┈┈┈┈┈┈┈┈⬡`;
      if (timeout) dayReport += "\n\n> ⏰ Time khatam ho gaya! Player ke sath vote Most dieliminasi.";
    } else {
      dayReport += `╭┈┈⬡「 🤝 *sᴇʀɪ* 」\n`;
      dayReport += `┃ Vote seri! Nahi maujood hai jo dieliminasi.\n`;
      dayReport += `╰┈┈┈┈┈┈┈┈⬡`;
    }
  
    await sock.sendMessage(chatId, { text: dayReport });
  
    const winner = checkWinCondition(game);
    if (winner) {
      await sleep(1500);
      await endGame(game, sock, chatId, winner);
      return;
    }
  
    game.round++;
    await sleep(3000);
    await startNightPhase(game, sock, chatId);
  }
  
  async function endGame(game, sock, chatId, winner) {
    game.phase = "ended";
    clearTimeout(game.phaseTimer);
  
    const { alive, dead } = buildPlayerList(game);
  
    const winnerText = winner === "mafia"
      ? "🔪 *ᴍᴀꜰɪᴀ ᴍᴇɴᴀɴɢ!*\n\nMafia Success menguasai City!"
      : "🏙️ *ᴡᴀʀɢᴀ ᴍᴇɴᴀɴɢ!*\n\nTamam Mafia Success found & dieliminasi!";
  
    const reveal = Object.entries(game.players)
      .map(([jid, p]) => `┃ ${ROLE_EMOJI[p.role]} ${getName(jid, game)} → *${p.role}*`)
      .join("\n");
  
    await sock.sendMessage(chatId, {
      text:
        `🎊 *ɢᴀᴍᴇ sᴇʟᴇsᴀɪ!*\n\n` +
        winnerText + "\n\n" +
        `╭┈┈⬡「 📋 *ʀᴇᴠᴇᴀʟ sᴇᴍᴜᴀ ᴘᴇʀᴀɴ* 」\n` +
        reveal + "\n" +
        `╰┈┈┈┈┈┈┈┈⬡\n\n` +
        `╭┈┈⬡「 📊 *sᴛᴀᴛɪsᴛɪᴋ* 」\n` +
        `┃ 🔄 Total Round : *${game.round}*\n` +
        `┃ ✅ Mubarak : *${alive.length} pemain*\n` +
        `┃ 💀 Gugur       : *${dead.length} pemain*\n` +
        `╰┈┈┈┈┈┈┈┈⬡\n\n` +
        `> Mainkan dobara: \`.mafia\` ya \`.mafia solo\``
    });
  
    GAMES.delete(chatId);
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
