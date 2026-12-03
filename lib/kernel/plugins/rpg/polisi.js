// cr: Abdul MD
import { adapt } from '../../lib/engine/plugins.js'
const STATES = {
  IDLE: 0,
  SEARCHING: 1,
  FIGHTING: 2,
};

function getRandomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

const handler = async (m, { conn, usedPrefix, command, args }) => {
  const sender = m.sender;
  const user = global.kdb.data.users[sender]
  conn.players = conn.players || {};
  const player = conn.players[sender] || { Uang: 0, Pencuri_Tertangkap: 0, Waktu_Tertangkap: 0, Kaca_Pembesar: 0, Level: 1, State: STATES.IDLE };

  if (command === "polisi") {
    if (args.length === 0) {
      conn.reply(m.chat, "*👮‍♂️ Khelne ka tareeqa Game Police aur Thief 👮‍♂️*\n\n" +
        "🔍 Use karein Command *Police search karein* search karne ke liye Thief randomly.\n" +
        "🚓 Aap hoga find kiya trail Thief aur zaroori kar raha hai tindakan khaas ke liye menangkapnya.\n" +
        "💰 Aap hoga hasil kar raha hai imbalan agar Success catching Thief.\n" +
        "🚨 Select karein tindakan se: kejar, shoot, lempar, ya catch.\n" +
        "🔍 Use karein Command *Police <tindakan>* ke liye melawan aur catching Thief.\n" +
        "🔎 Aap sakta buying Glass pembesar *Police item Glass-pembesar* ke liye upgrading chance catching Thief.\n" +
        "🏆 Check karein Rank Aap ke sath Command *Police leaderboard*.\n" +
        "ℹ️ Use karein Command *Police status* dekhne ke liye status Aap is waqt.", m);
      return;
    }

    const subCommand = args[0];
    if (subCommand === "cari") {
      if (player.State !== STATES.IDLE) {
        return conn.reply(m.chat, "*🔍 Ho raha mein pencarian...*", m);
      }

      if (Date.now() - player.Waktu_Tertangkap < 30000) {
        return conn.reply(m.chat, "*⏱️ Aapko zaroori hai waiting sebentar pehle sakta search kar raha hai wapas.*", m);
      }

      player.State = STATES.SEARCHING;
      player.Waktu_Tertangkap = Date.now();

      const level = player.Level;
      const thiefActions = {
        1: "kejar",
        2: "shoot",
        3: "lempar",
        4: "catch",
      };
      const thiefAction = thiefActions[level];

      conn.reply(m.chat, `*🔍 Aap find kiya trail Thief level ${level}!* Ke liye catching Thief, karein tindakan: *${thiefAction.toUpperCase()}*.`, m);

      player.ThiefAction = thiefAction;
    } else if (subCommand === "status") {
      conn.reply(m.chat, `*👮‍♂️ Status Police 👮‍♂️*\n\n🔍 Ho raha Talash kar raha Thief: ${player.State === STATES.SEARCHING ? "Ya" : "Nahi"}\n🚓 Thief Caught: ${player.Pencuri_Tertangkap}\n💰 Paise: Rp${player.Uang.toLocaleString()}\n🏆 Level Thief: ${player.Level}`, m);
    } else if (subCommand === "item") {
      if (args.length === 1) {
        conn.reply(m.chat, "*🛒 Item Shop 🛒*\n\nGlass Pembesar - 200 coins\n" +
          `Istemal karein *${usedPrefix}Police item Glass-pembesar* ke liye buying Glass pembesar.`, m);
      } else {
        const item = args[1]?.toLowerCase();
        if (item === "kaca-pembesar") {
          if (player.Kaca_Pembesar) {
            return conn.reply(m.chat, "*🛒 Aap pehle hi rakhta hai Glass pembesar.*", m);
          }

          if (player.Uang < 200) {
            return conn.reply(m.chat, "*🛒 Money Aap nahi sirf buy karne ke liye Glass pembesar.*", m);
          }

          player.Kaca_Pembesar = 1;
          player.Uang -= 200;
          conn.reply(m.chat, "*🛒 Aap Success buying Glass pembesar.* Use karein 'Police search karein' ke liye upgrading chance catching Thief.", m);
        } else {
          conn.reply(m.chat, "*🛒 Item jis ka matlab hai nahi mila.*", m);
        }
      }
    } else if (subCommand === "leaderboard") {
      // Sort players based on the number of thieves caught (descending order)
      const leaderboard = Object.entries(conn.players)
        .map(([playerId, playerData]) => ({ id: playerId, Pencuri_Tertangkap: playerData.Pencuri_Tertangkap }))
        .sort((a, b) => b.Pencuri_Tertangkap - a.Pencuri_Tertangkap)
        .slice(0, 5); // Show top 5 players

      let leaderboardMsg = "*🏆 Leaderboard 🏆*\n\n";
      for (let i = 0; i < leaderboard.length; i++) {
        leaderboardMsg += `${i + 1}. @${leaderboard[i].id.split("@")[0]} - ${leaderboard[i].Pencuri_Tertangkap} Thief Caught\n`;
      }

      conn.reply(m.chat, leaderboardMsg, m);
    } else if (subCommand === "stop") {
    user.money += player.Uang * player.Pencuri_Tertangkap;
      let skorMsg = `*🏆 Score End Aap 🏆*\n\n🚓 Thief Caught: ${player.Pencuri_Tertangkap}\n💰 Total Paise: Rp${player.Uang.toLocaleString()}\n🏆 Level Thief: ${player.Level}`;

      conn.reply(m.chat, `*👮‍♂️ Session Game Police aur Thief ho chuka stopped.*\n\n${skorMsg}`, m);
      player.State = STATES.IDLE;
      player.ThiefAction = undefined;
    } else {
      if (player.State !== STATES.SEARCHING) {
        return conn.reply(m.chat, "*🔍 Aapko zaroori hai search kar raha hai Thief pehle ke sath Command 'Police search karein'.*", m);
      }

      const polisiAction = subCommand.toLowerCase();
      const level = player.Level;
      const thiefActions = {
        1: ["kejar", "shoot", "lempar"],
        2: ["tembak", "tangkap"],
        3: ["tangkap"],
      };

      if (!thiefActions[level].includes(polisiAction)) {
        return conn.reply(m.chat, `*🚓 Options tindakan Aap (${polisiAction.toUpperCase()}) nahi ke mutabiq ke sath nateeja jo searched.*`, m);
      }

      if (thiefActions[level].includes(player.ThiefAction)) {
        let reward = 0;
        switch (polisiAction) {
          case "kejar":
            reward = 1000 * level;
            break;
          case "tembak":
            reward = 2000 * level;
            break;
          case "lempar":
            reward = 3000 * level;
            break;
          case "tangkap":
            reward = 5000 * level;
            break;
        }

        player.Pencuri_Tertangkap++;
        player.Uang += reward;
        user.money += reward;
        if (player.Uang < 5000) {
          player.Uang = 5000;
        }

        conn.reply(m.chat, `*🚓 Aap kamyab melawan aur catching Thief level ${level}!* Aap hasil kar raha hai imbalan Rp${reward.toLocaleString()}. Total Paise Aap: Rp${player.Uang.toLocaleString()}.`, m);
      } else {
        conn.reply(m.chat, "*🚓 Tindakan Aap nahi exact aur Thief Success lepas!*", m);
      }

      player.State = STATES.IDLE;
      player.ThiefAction = undefined;
    }

    conn.players[sender] = player;
  } else if (command === "info") {
    conn.reply(m.chat, "*ℹ️ Use karein Command 'Police' start karne ke liye game Police aur Thief.*", m);
  }
};

handler.help = ["polisi", "Police search karein", "Police status", "Police item <item>", "Police leaderboard", "polisi stop"];
handler.tags = ['rpg']
handler.command = ['polisi']

export default adapt(handler, { category: 'rpg' })
