// cr: Abdul MD
'use strict'
Object.defineProperty(exports, "__esModule", { value: true });
const __hmDef = (m) => (m && m.__esModule ? m.default : m);
const __hmExports = {};
const { getDatabase } = require("../../../src/lib/haimiya-database.js");
/**
 * 🐺 WEREWOLF GAME
 * Social deduction game for WhatsApp
 *
 * Based on Abdul MD reference
 * Enhanced for Abdul MD
 */
const config = __hmDef(require("../../../config.e3.js"));
const fs = __hmDef(require("fs"));
const path = __hmDef(require("path"));
const te = __hmDef(require("../../../src/lib/haimiya-error.js"));
const pluginConfig = {
  name: "werewolf",
  alias: ["ww", "wwgc"],
  category: "game",
  description: "Main Werewolf Game saath player doosra",
  usage: ".ww <create|join|start|vote|player|exit|delete>",
  example: ".ww create",
  isOwner: false,
  isPremium: false,
  isGroup: true,
  isPrivate: false,
  cooldown: 5,
  energi: 0,
  isEnabled: true,
};

if (!global.werewolfGames) global.werewolfGames = {};

let thumbWW = null;
let thumbNight = null;
let thumbDay = null;
let thumbWin = null;

try {
  const assetsPath = path.join(process.cwd(), "assets", "images");
  if (fs.existsSync(path.join(assetsPath, "haimiya-games.jpg"))) {
    thumbWW = fs.readFileSync(path.join(assetsPath, "haimiya-games.jpg"));
  }
  if (fs.existsSync(path.join(assetsPath, "Abdul MD.jpg"))) {
    thumbNight = fs.readFileSync(path.join(assetsPath, "Abdul MD.jpg"));
    thumbDay = fs.readFileSync(path.join(assetsPath, "Abdul MD.jpg"));
  }
  if (fs.existsSync(path.join(assetsPath, "haimiya-winner.jpg"))) {
    thumbWin = fs.readFileSync(path.join(assetsPath, "haimiya-winner.jpg"));
  }
} catch (e) {
  console.log("[WW] Nakaam to load thumbnails:", e.message);
}

const ROLES = {
  werewolf: {
    emoji: "🐺",
    name: "Werewolf",
    team: "wolf",
    desc: "Kill warga har night",
  },
  seer: {
    emoji: "🔮",
    name: "Seer",
    team: "village",
    desc: "Dekhein role player har night",
  },
  guardian: {
    emoji: "🛡️",
    name: "Guardian",
    team: "village",
    desc: "Protect player har night",
  },
  sorcerer: {
    emoji: "🧙",
    name: "Sorcerer",
    team: "wolf",
    desc: "Talash karein pata hai kaun Seer",
  },
  villager: {
    emoji: "👨‍🌾",
    name: "Villager",
    team: "village",
    desc: "Diskusi aur vote werewolf",
  },
};

const WIN_REWARD = { koin: 5000, exp: 1000 };
const MIN_PLAYERS = 4;
const MAX_PLAYERS = 15;
const PHASE_DURATION = {
  night: 60000, // 60 seconds
  day: 90000, // 90 seconds
};

function wwCtx(mentions) {
  const saluranId = config.saluran?.id || "120363424132521336@newsletter";
  const saluranName = config.saluran?.name || config.bot?.name || "Abdul MD";
  return {
    forwardingScore: 9999,
    isForwarded: true,
    mentionedJid: mentions,
    forwardedNewsletterMessageInfo: {
      newsletterJid: saluranId,
      newsletterName: saluranName,
      serverMessageId: 127,
    },
  };
}

async function sendWW(sock, jid, text, title, body, thumbBuffer, mentions) {
  const msgId = await sock.sendPreview(
    jid,
    {
      caption: `${config.info.website} ${text}`,
      url: `${config.info.website}`,
      title: title || "🐺 WEREWOLF",
      description: body || "Social deduction game!",
      jpegThumbnail: thumbBuffer || thumbWW,
      previewType: 0,
    },
    { contextInfo: wwCtx(mentions) },
  );
  return { key: { id: msgId, remoteJid: jid, fromMe: true } };
}

// Generate roles based on player count
function generateRoles(playerCount) {
  const roles = [];

  // Role distribution based on player count (from reference)
  if (playerCount === 4) {
    roles.push("werewolf", "seer", "guardian", "villager");
  } else if (playerCount === 5) {
    roles.push("werewolf", "seer", "guardian", "villager", "villager");
  } else if (playerCount === 6) {
    roles.push(
      "werewolf",
      "werewolf",
      "seer",
      "guardian",
      "villager",
      "villager",
    );
  } else if (playerCount === 7) {
    roles.push(
      "werewolf",
      "werewolf",
      "seer",
      "guardian",
      "villager",
      "villager",
      "villager",
    );
  } else if (playerCount === 8) {
    roles.push(
      "werewolf",
      "werewolf",
      "seer",
      "guardian",
      "villager",
      "villager",
      "villager",
      "villager",
    );
  } else if (playerCount === 9) {
    roles.push(
      "werewolf",
      "werewolf",
      "seer",
      "guardian",
      "sorcerer",
      "villager",
      "villager",
      "villager",
      "villager",
    );
  } else if (playerCount === 10) {
    roles.push(
      "werewolf",
      "werewolf",
      "seer",
      "guardian",
      "sorcerer",
      "villager",
      "villager",
      "villager",
      "villager",
      "villager",
    );
  } else if (playerCount === 11) {
    roles.push(
      "werewolf",
      "werewolf",
      "seer",
      "guardian",
      "guardian",
      "sorcerer",
      "villager",
      "villager",
      "villager",
      "villager",
      "villager",
    );
  } else if (playerCount >= 12) {
    roles.push(
      "werewolf",
      "werewolf",
      "seer",
      "guardian",
      "guardian",
      "sorcerer",
    );
    while (roles.length < playerCount) roles.push("villager");
  }

  // Shuffle roles
  for (let i = roles.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [roles[i], roles[j]] = [roles[j], roles[i]];
  }

  return roles;
}

// Get role description for PM
function getRoleDescription(role, prefix = ".") {
  const descriptions = {
    werewolf:
      `🐺 *WEREWOLF*\n\n` +
      `Aap hai predator night!\n\n` +
      `╭┈┈⬡「 📋 *INFO* 」\n` +
      `┃ 🎯 Destination: Kill sab Villager\n` +
      `┃ ⚔️ Skill: Kill 1 player har night\n` +
      `┃ 🕐 Action: Night din\n` +
      `╰┈┈┈┈┈┈┈┈⬡\n\n` +
      `> Mein night din, type karein:\n` +
      `> \`${prefix}wwkill <number>\` di PM bot`,
    seer:
      `🔮 *SEER*\n\n` +
      `Aap sakta hai dekh raha hai Identity player!\n\n` +
      `╭┈┈⬡「 📋 *INFO* 」\n` +
      `┃ 🎯 Destination: Help karein Villager\n` +
      `┃ 🔮 Skill: Dekhein role 1 player\n` +
      `┃ 🕐 Action: Night din\n` +
      `╰┈┈┈┈┈┈┈┈⬡\n\n` +
      `> Mein night din, type karein:\n` +
      `> \`${prefix}wwsee <number>\` di PM bot`,
    guardian:
      `🛡️ *GUARDIAN*\n\n` +
      `Aap sakta hai protecting player!\n\n` +
      `╭┈┈⬡「 📋 *INFO* 」\n` +
      `┃ 🎯 Destination: Protect Villager\n` +
      `┃ 🛡️ Skill: Protect 1 player\n` +
      `┃ 🕐 Action: Night din\n` +
      `╰┈┈┈┈┈┈┈┈⬡\n\n` +
      `> Mein night din, type karein:\n` +
      `> \`${prefix}wwprotect <number>\` di PM bot`,
    sorcerer:
      `🧙 *SORCERER*\n\n` +
      `Aap Ally Werewolf!\n\n` +
      `╭┈┈⬡「 📋 *INFO* 」\n` +
      `┃ 🎯 Destination: Help karein Werewolf jeet gaye\n` +
      `┃ 🔍 Skill: Check karein kya target hai Seer\n` +
      `┃ 🕐 Action: Night din\n` +
      `╰┈┈┈┈┈┈┈┈⬡\n\n` +
      `> Mein night din, type karein:\n` +
      `> \`${prefix}wwsorcerer <number>\` di PM bot`,
    villager:
      `👨‍🌾 *VILLAGER*\n\n` +
      `Aap warga normal!\n\n` +
      `╭┈┈⬡「 📋 *INFO* 」\n` +
      `┃ 🎯 Destination: Find karein Werewolf\n` +
      `┃ 🗳️ Skill: Vote mein afternoon din\n` +
      `┃ 🕐 Action: Afternoon din\n` +
      `╰┈┈┈┈┈┈┈┈⬡\n\n` +
      `> Diskusi aur vote werewolf!\n` +
      `> \`${prefix}ww vote <number>\` Group mein`,
  };
  return descriptions[role] || "Unknown Role";
}

async function handler(m, { sock }) {
  const db = getDatabase();
  const args = m.args || [];
  const action = args[0]?.toLowerCase();
  const target = args[1];
  const ww = global.werewolfGames;
  const prefix = m.prefix || config.command?.prefix || ".";

  const commands = {
    create: async () => {
      if (ww[m.chat]) {
        const game = ww[m.chat];
        if (game.status === "waiting") {
          return m.reply(
            `❌ *ROOM Ho chuka Maujood hai*\n\n` +
              `Room abhi bhi waiting player\n` +
              `Type karein \`${prefix}ww join\` ke liye join karein\n` +
              `Host: @${game.owner.split("@")[0]}`,
            { mentions: [game.owner] },
          );
        }
        return m.reply(`❌ Game ho raha ongoing! Intezar karein pahunch gaya khatam.`);
      }

      // Check if player pehle se in another room
      const existingRoom = Object.entries(ww).find(([chatId, room]) =>
        room.players.some((p) => p.id === m.sender),
      );
      if (existingRoom) {
        return m.reply(`❌ Aap abhi bhi mein game Group mein doosra!`);
      }

      // Create new game room
      ww[m.chat] = {
        room: m.chat,
        owner: m.sender,
        status: "waiting",
        day: 0,
        phase: "lobby",
        players: [
          {
            id: m.sender,
            number: 1,
            role: null,
            alive: true,
            voted: false,
            skillUsed: false,
          },
        ],
        dead: [],
        votes: {},
        nightActions: {
          kill: null,
          protect: null,
          see: null,
          sorcerer: null,
        },
        createdAt: Date.now(),
        timeout: null,
      };

      await m.react("🐺");
      await m.reply(
        `🐺 *WEREWOLF GAME*\n\n` +
          `Room kamyab banaya gaya!\n\n` +
          `╭┈┈⬡「 📋 *INFO ROOM* 」\n` +
          `┃ 👑 Host: @${m.sender.split("@")[0]}\n` +
          `┃ 👥 Player: 1/${MAX_PLAYERS}\n` +
          `┃ ⏱️ Min: ${MIN_PLAYERS} player\n` +
          `╰┈┈┈┈┈┈┈┈⬡\n\n` +
          `╭┈┈⬡「 🎮 *KHELNE KA TAREEQA* 」\n` +
          `┃ ➕ \`${prefix}ww join\` - Join karein\n` +
          `┃ ▶️ \`${prefix}ww start\` - Shuru karein (host)\n` +
          `┃ 👥 \`${prefix}ww player\` - List player\n` +
          `┃ 🚪 \`${prefix}ww exit\` - Bahir niklein\n` +
          `╰┈┈┈┈┈┈┈┈⬡`,
        { mentions: [m.sender] },
      );
    },

    join: async () => {
      if (!ww[m.chat]) {
        return m.reply(
          `❌ Abhi nahi maujood hai room!\n> Type karein \`${prefix}ww create\` ke liye banayein room`,
        );
      }

      if (ww[m.chat].status !== "waiting") {
        return m.reply(`❌ Game ho chuka started! Intezar karein Round agla / Next.`);
      }

      if (ww[m.chat].players.length >= MAX_PLAYERS) {
        return m.reply(`❌ Room bhara hua! (Max ${MAX_PLAYERS} player)`);
      }

      if (ww[m.chat].players.some((p) => p.id === m.sender)) {
        return m.reply(`❌ Aap ho chuka join ho gaya!`);
      }

      const existingRoom = Object.entries(ww).find(
        ([chatId, room]) =>
          chatId !== m.chat && room.players.some((p) => p.id === m.sender),
      );
      if (existingRoom) {
        return m.reply(`❌ Aap abhi bhi mein game Group mein doosra!`);
      }

      ww[m.chat].players.push({
        id: m.sender,
        number: ww[m.chat].players.length + 1,
        role: null,
        alive: true,
        voted: false,
        skillUsed: false,
      });

      const playerList = ww[m.chat].players
        .map((p, i) => `${i + 1}. @${p.id.split("@")[0]}`)
        .join("\n");

      const canStart = ww[m.chat].players.length >= MIN_PLAYERS;

      await m.react("✅");
      await m.reply(
        `✅ *PLAYER JOIN HO GAYA*\n\n` +
          `@${m.sender.split("@")[0]} dakhil hon!\n\n` +
          `╭┈┈⬡「 👥 *PLAYER LIST* 」\n` +
          `${playerList
            .split("\n")
            .map((l) => `┃ ${l}`)
            .join("\n")}\n` +
          `╰┈┈┈┈┈┈┈┈⬡\n\n` +
          `Total: ${ww[m.chat].players.length}/${MIN_PLAYERS} (min)\n` +
          (canStart
            ? `✅ Sakta hai shuru karein! \`${prefix}ww start\``
            : `🕕 Zaroorat hai ${MIN_PLAYERS - ww[m.chat].players.length} player dobara`),
        { mentions: ww[m.chat].players.map((p) => p.id) },
      );
    },

    start: async () => {
      if (!ww[m.chat]) {
        return m.reply(`❌ Abhi nahi maujood hai room!`);
      }

      if (ww[m.chat].status !== "waiting") {
        return m.reply(`❌ Game ho chuka walking!`);
      }

      if (ww[m.chat].owner !== m.sender && !config.isOwner?.(m.sender)) {
        return m.reply(`❌ Sirf host jo sakta hai start kar raha hai game!`);
      }

      if (ww[m.chat].players.length < MIN_PLAYERS) {
        return m.reply(
          `❌ Min ${MIN_PLAYERS} player!\n> Waqt ye: ${ww[m.chat].players.length} player`,
        );
      }

      // Generate and assign roles
      const roles = generateRoles(ww[m.chat].players.length);
      ww[m.chat].players.forEach((p, i) => {
        p.role = roles[i];
      });

      ww[m.chat].status = "playing";
      ww[m.chat].day = 1;
      ww[m.chat].phase = "night";

      // Send role to each player via PM
      for (const player of ww[m.chat].players) {
        try {
          await sendWW(
            sock,
            player.id,
            getRoleDescription(player.role, prefix),
            `${ROLES[player.role].emoji} ${ROLES[player.role].name}`,
            "Role aap!",
          );
        } catch (e) {
          console.log(`[WW] Nakaam to send role to ${player.id}:`, e.message);
        }
      }

      // Build player list
      const playerList = ww[m.chat].players
        .map((p, i) => `${i + 1}. @${p.id.split("@")[0]}`)
        .join("\n");

      // Count roles
      const roleCount = {};
      ww[m.chat].players.forEach((p) => {
        roleCount[p.role] = (roleCount[p.role] || 0) + 1;
      });
      const roleInfo = Object.entries(roleCount)
        .map(
          ([role, count]) =>
            `${ROLES[role].emoji} ${ROLES[role].name}: ${count}`,
        )
        .join("\n");

      await m.react("🌙");
      await m.reply(
        `🐺 *GAME STARTED!*\n\n` +
          `🌙 *Night Din ke-1*\n\n` +
          `╭┈┈⬡「 👥 *PLAYERS* 」\n` +
          `${playerList
            .split("\n")
            .map((l) => `┃ ${l}`)
            .join("\n")}\n` +
          `╰┈┈┈┈┈┈┈┈⬡\n\n` +
          `╭┈┈⬡「 🎭 *ROLES* 」\n` +
          `${roleInfo
            .split("\n")
            .map((l) => `┃ ${l}`)
            .join("\n")}\n` +
          `╰┈┈┈┈┈┈┈┈⬡\n\n` +
          `📩 Check karein PM ke liye role aap sab!\n` +
          `🌙 Werewolf berburu...\n` +
          `⏱️ Waqt night: ${PHASE_DURATION.night / 1000} second`,
        { mentions: ww[m.chat].players.map((p) => p.id) },
      );

      // Send night skill prompts to special roles
      await sendNightPrompts(m.chat, sock, prefix);

      // Set timeout for night phase
      ww[m.chat].timeout = setTimeout(() => {
        processNightActions(m.chat, sock, db, prefix);
      }, PHASE_DURATION.night);
    },

    vote: async () => {
      if (!ww[m.chat] || ww[m.chat].status !== "playing") {
        return m.reply(`❌ Nahi maujood hai game on!`);
      }

      if (ww[m.chat].phase !== "day") {
        return m.reply(
          `❌ Abhi nahi hai waqt voting!\n> Phase: ${ww[m.chat].phase === "night" ? "🌙 Night" : ww[m.chat].phase}`,
        );
      }

      const player = ww[m.chat].players.find((p) => p.id === m.sender);
      if (!player) {
        return m.reply(`❌ Aap nahi hai player mein game ye!`);
      }

      if (!player.alive) {
        return m.reply(`❌ Aap ho chuka Dead! Nahi sakta hai vote.`);
      }

      if (player.voted) {
        return m.reply(`❌ Aap ho chuka vote! Intezar karein nateeja voting.`);
      }

      if (!target) {
        const alivePlayers = ww[m.chat].players.filter((p) => p.alive);
        const list = alivePlayers
          .map((p) => `${p.number}. @${p.id.split("@")[0]}`)
          .join("\n");
        return m.reply(
          `🗳️ *VOTING*\n\n` +
            `Chunein kaun jo chahte hain dieliminasi:\n\n` +
            `${list}\n\n` +
            `Type karein: \`${prefix}ww vote <number>\``,
          { mentions: alivePlayers.map((p) => p.id) },
        );
      }

      const targetNum = parseInt(target);
      if (isNaN(targetNum)) {
        return m.reply(
          `❌ Number likhein player! Misaal: \`${prefix}ww vote 2\``,
        );
      }

      const targetPlayer = ww[m.chat].players.find(
        (p) => p.number === targetNum,
      );
      if (!targetPlayer) {
        return m.reply(`❌ Player number ${targetNum} nahi mila!`);
      }

      if (!targetPlayer.alive) {
        return m.reply(`❌ Player wo ho chuka Dead!`);
      }

      player.voted = true;
      ww[m.chat].votes[targetPlayer.id] =
        (ww[m.chat].votes[targetPlayer.id] || 0) + 1;

      const alivePlayers = ww[m.chat].players.filter((p) => p.alive);
      const votedCount = alivePlayers.filter((p) => p.voted).length;

      await m.react("🗳️");
      await m.reply(
        `🗳️ *VOTE RECORDED*\n\n` +
          `@${m.sender.split("@")[0]} ➜ @${targetPlayer.id.split("@")[0]}\n\n` +
          `Progress: ${votedCount}/${alivePlayers.length}`,
        { mentions: [m.sender, targetPlayer.id] },
      );

      // Check if all votes are in
      if (votedCount >= alivePlayers.length) {
        if (ww[m.chat].timeout) clearTimeout(ww[m.chat].timeout);
        await executeVote(m.chat, sock, db, prefix);
      }
    },

    player: async () => {
      if (!ww[m.chat]) {
        return m.reply(`❌ Nahi maujood hai game di room ye!`);
      }

      const playerList = ww[m.chat].players
        .map((p, i) => {
          const status = p.alive
            ? "✅"
            : `☠️ (${ROLES[p.role]?.name || "Unknown"})`;
          return `${p.number}. @${p.id.split("@")[0]} ${status}`;
        })
        .join("\n");

      const phaseEmoji =
        ww[m.chat].phase === "night"
          ? "🌙"
          : ww[m.chat].phase === "day"
            ? "☀️"
            : "🕕";

      await m.reply(
        `🐺 *WEREWOLF - STATUS*\n\n` +
          `╭┈┈⬡「 📊 *GAME INFO* 」\n` +
          `┃ 📅 Day: ${ww[m.chat].day}\n` +
          `┃ ${phaseEmoji} Phase: ${ww[m.chat].phase}\n` +
          `┃ 👤 Alive: ${ww[m.chat].players.filter((p) => p.alive).length}\n` +
          `┃ ☠️ Dead: ${ww[m.chat].dead.length}\n` +
          `╰┈┈┈┈┈┈┈┈⬡\n\n` +
          `╭┈┈⬡「 👥 *PLAYERS* 」\n` +
          `${playerList
            .split("\n")
            .map((l) => `┃ ${l}`)
            .join("\n")}\n` +
          `╰┈┈┈┈┈┈┈┈⬡`,
        { mentions: ww[m.chat].players.map((p) => p.id) },
      );
    },

    exit: async () => {
      if (!ww[m.chat]) {
        return m.reply(`❌ Nahi maujood hai game di room ye!`);
      }

      const playerIdx = ww[m.chat].players.findIndex((p) => p.id === m.sender);
      if (playerIdx === -1) {
        return m.reply(`❌ Aap nahi maujood hai di game ye!`);
      }

      if (ww[m.chat].status === "playing") {
        return m.reply(`❌ Nahi sakta hai bahir niklein waqt game walking!`);
      }

      ww[m.chat].players.splice(playerIdx, 1);
      ww[m.chat].players.forEach((p, i) => (p.number = i + 1));

      if (ww[m.chat].players.length === 0) {
        if (ww[m.chat].timeout) clearTimeout(ww[m.chat].timeout);
        delete ww[m.chat];
        return m.reply(`🗑️ Room delete kiya gaya kyunke khali.`);
      }

      // Transfer host if owner left
      if (ww[m.chat].owner === m.sender && ww[m.chat].players.length > 0) {
        ww[m.chat].owner = ww[m.chat].players[0].id;
        await m.reply(
          `👋 @${m.sender.split("@")[0]} bahir niklein.\n` +
            `👑 Host naya: @${ww[m.chat].owner.split("@")[0]}`,
          { mentions: [m.sender, ww[m.chat].owner] },
        );
      } else {
        await m.reply(`👋 @${m.sender.split("@")[0]} bahir niklein se game.`, {
          mentions: [m.sender],
        });
      }
    },

    delete: async () => {
      if (!ww[m.chat]) {
        return m.reply(`❌ Nahi maujood hai game di room ye!`);
      }

      const isOwner = ww[m.chat].owner === m.sender;
      const isBotOwner = config.isOwner?.(m.sender);

      if (!isOwner && !isBotOwner) {
        return m.reply(`❌ Sirf host ya Bot Owner jo sakta hai delete kar raha!`);
      }

      if (ww[m.chat].timeout) clearTimeout(ww[m.chat].timeout);
      delete ww[m.chat];

      await m.react("🗑️");
      await m.reply(`🗑️ Game delete kiya gaya!`);
    },
  };

  // Show madad if no action
  if (!action || !commands[action]) {
    return m.reply(
      `🐺 *WEREWOLF GAME*\n\n` +
        `Game sosial talash kar raha Werewolf!\n\n` +
        `╭┈┈⬡「 🎮 *COMMANDS* 」\n` +
        `┃ 🆕 \`${prefix}ww create\` - Banayein room\n` +
        `┃ ➕ \`${prefix}ww join\` - Join karein\n` +
        `┃ ▶️ \`${prefix}ww start\` - Shuru karein (host)\n` +
        `┃ 🗳️ \`${prefix}ww vote <no>\` - Vote\n` +
        `┃ 👥 \`${prefix}ww player\` - List player\n` +
        `┃ 🚪 \`${prefix}ww exit\` - Bahir niklein\n` +
        `┃ 🗑️ \`${prefix}ww delete\` - Delete karein room\n` +
        `╰┈┈┈┈┈┈┈┈⬡\n\n` +
        `╭┈┈⬡「 🎭 *ROLES* 」\n` +
        `┃ 🐺 Werewolf - Kill warga\n` +
        `┃ 🧙 Sorcerer - Talash karein Seer\n` +
        `┃ 🔮 Seer - Dekhein role\n` +
        `┃ 🛡️ Guardian - Protect\n` +
        `┃ 👨‍🌾 Villager - Vote werewolf\n` +
        `╰┈┈┈┈┈┈┈┈⬡\n\n` +
        `Min: ${MIN_PLAYERS} players | Max: ${MAX_PLAYERS} players`,
    );
  }

  try {
    await commands[action]();
  } catch (error) {
    console.error("[WEREWOLF ERROR]", error);
    m.reply(te(m.prefix, m.command, m.pushName));
  }
}

// Send night skill prompts to players
async function sendNightPrompts(chatId, sock, prefix) {
  const ww = global.werewolfGames;
  if (!ww[chatId]) return;

  const game = ww[chatId];
  const alivePlayers = game.players.filter((p) => p.alive);

  // Build player list for prompts
  let playerListNormal = "";
  let playerListWolf = "";

  alivePlayers.forEach((p) => {
    playerListNormal += `(${p.number}) @${p.id.split("@")[0]}\n`;
    const roleTag =
      p.role === "werewolf" || p.role === "sorcerer"
        ? ` [${ROLES[p.role].name}]`
        : "";
    playerListWolf += `(${p.number}) @${p.id.split("@")[0]}${roleTag}\n`;
  });

  const mentions = alivePlayers.map((p) => p.id);

  // Send prompts based on role
  for (const player of alivePlayers) {
    try {
      let text = "";

      switch (player.role) {
        case "werewolf":
          text =
            `🐺 *NIGHT Din*\n\n` +
            `Saatnya berburu! Chunein target:\n\n` +
            `${playerListWolf}\n` +
            `> Type karein \`${prefix}wwkill <number>\` ke liye killing`;
          break;
        case "seer":
          text =
            `🔮 *NIGHT Din*\n\n` +
            `Kaun jo chahte hain aap dekhein rolenya?\n\n` +
            `${playerListNormal}\n` +
            `> Type karein \`${prefix}wwsee <number>\` ke liye dekh raha hai role`;
          break;
        case "guardian":
          text =
            `🛡️ *NIGHT Din*\n\n` +
            `Kaun jo chahte hain aap protect?\n\n` +
            `${playerListNormal}\n` +
            `> Type karein \`${prefix}wwprotect <number>\` ke liye protecting`;
          break;
        case "sorcerer":
          text =
            `🧙 *NIGHT Din*\n\n` +
            `Talash karein pata hai kaun Seer!\n\n` +
            `${playerListWolf}\n` +
            `> Type karein \`${prefix}wwsorcerer <number>\` ke liye checking`;
          break;
        case "villager":
          text =
            `👨‍🌾 *NIGHT Din*\n\n` +
            `Ke taur par warga, berhati-hatilah.\n` +
            `Shayad aap hai target agla / Next.\n\n` +
            `${playerListNormal}`;
          break;
      }

      if (text) {
        await sendWW(
          sock,
          player.id,
          text,
          "🌙 NIGHT",
          "Use karein skillmu!",
          thumbNight,
          mentions,
        );
      }
    } catch (e) {
      console.log(`[WW] Nakaam to send prompt to ${player.id}:`, e.message);
    }
  }
}

// Process night actions
async function processNightActions(chatId, sock, db, prefix) {
  const ww = global.werewolfGames;
  if (!ww[chatId] || ww[chatId].phase !== "night") return;

  let killTarget = ww[chatId].nightActions.kill;
  const protectTarget = ww[chatId].nightActions.protect;

  let nightReport = `☀️ *MORNING Din KE-${ww[chatId].day}*\n\n`;

  // Process kill if not protected
  if (killTarget && killTarget !== protectTarget) {
    const victim = ww[chatId].players.find((p) => p.id === killTarget);
    if (victim && victim.alive) {
      victim.alive = false;
      ww[chatId].dead.push(victim);
      nightReport += `☠️ @${victim.id.split("@")[0]} mila killed!\n`;
      nightReport += `> Role: ${ROLES[victim.role].emoji} ${ROLES[victim.role].name}\n\n`;
    }
  } else if (killTarget && killTarget === protectTarget) {
    nightReport += `🛡️ Guardian kamyab protecting target!\n`;
    nightReport += `> Nahi maujood hai Victim night ye.\n\n`;
  } else {
    nightReport += `🌅 Night jo sukoon...\n`;
    nightReport += `> Nahi maujood hai Victim.\n\n`;
  }

  // Check win condition
  const winner = checkWinner(chatId);
  if (winner) {
    await sendWW(
      sock,
      chatId,
      nightReport,
      "☀️ DAY",
      "Morning ho chuka pahuncha...",
      thumbDay,
      ww[chatId].players.map((p) => p.id),
    );
    await endGame(chatId, sock, db, winner);
    return;
  }

  // Change phase to day
  ww[chatId].phase = "day";
  ww[chatId].votes = {};
  ww[chatId].nightActions = {
    kill: null,
    protect: null,
    see: null,
    sorcerer: null,
  };
  ww[chatId].players.forEach((p) => {
    p.voted = false;
    p.skillUsed = false;
  });

  const alivePlayers = ww[chatId].players.filter((p) => p.alive);
  const playerList = alivePlayers
    .map((p) => `${p.number}. @${p.id.split("@")[0]}`)
    .join("\n");

  nightReport += `╭┈┈⬡「 👥 *PLAYER ALIVE* 」\n`;
  nightReport += `${playerList
    .split("\n")
    .map((l) => `┃ ${l}`)
    .join("\n")}\n`;
  nightReport += `╰┈┈┈┈┈┈┈┈⬡\n\n`;
  nightReport += `> 🗳️ Waktunya voting!\n`;
  nightReport += `> Type karein \`${prefix}ww vote <number>\`\n`;
  nightReport += `> ⏱️ Waqt: ${PHASE_DURATION.day / 1000} second`;

  await sendWW(
    sock,
    chatId,
    nightReport,
    "☀️ DAY",
    "Voting time!",
    thumbDay,
    ww[chatId].players.map((p) => p.id),
  );

  ww[chatId].timeout = setTimeout(() => {
    executeVote(chatId, sock, db, prefix);
  }, PHASE_DURATION.day);
}

// Execute vote nataij
async function executeVote(chatId, sock, db, prefix) {
  const ww = global.werewolfGames;
  if (!ww[chatId] || ww[chatId].phase !== "day") return;

  let maxVotes = 0;
  let eliminated = null;
  let isTie = false;

  for (const [playerId, votes] of Object.entries(ww[chatId].votes)) {
    if (votes > maxVotes) {
      maxVotes = votes;
      eliminated = playerId;
      isTie = false;
    } else if (votes === maxVotes && maxVotes > 0) {
      isTie = true;
    }
  }

  let resultText = `⚖️ *Nateeja VOTING*\n\n`;

  if (isTie || maxVotes === 0) {
    resultText += `🤷 Nahi maujood hai jo tereliminasi!\n`;
    resultText += `> ${isTie ? "Vote seri!" : "Maujood nahi hai jo vote."}\n\n`;
  } else if (eliminated) {
    const player = ww[chatId].players.find((p) => p.id === eliminated);
    if (player) {
      player.alive = false;
      ww[chatId].dead.push(player);

      resultText += `⚰️ @${eliminated.split("@")[0]} dieliminasi!\n`;
      resultText += `> Role: ${ROLES[player.role].emoji} ${ROLES[player.role].name}\n`;
      resultText += `> Votes: ${maxVotes}\n\n`;
    }
  }

  // Check win condition
  const winner = checkWinner(chatId);
  if (winner) {
    await sendWW(
      sock,
      chatId,
      resultText,
      "⚖️ VOTING",
      "Result voting",
      thumbDay,
      eliminated ? [eliminated] : [],
    );
    await endGame(chatId, sock, db, winner);
    return;
  }

  // Change to night phase
  ww[chatId].phase = "night";
  ww[chatId].day++;
  ww[chatId].nightActions = {
    kill: null,
    protect: null,
    see: null,
    sorcerer: null,
  };
  ww[chatId].players.forEach((p) => {
    p.voted = false;
    p.skillUsed = false;
  });

  resultText += `🌙 *NIGHT Din KE-${ww[chatId].day}*\n\n`;
  resultText += `> Werewolf berburu...\n`;
  resultText += `> Special roles, istemal karein skill aap sab mein PM!\n`;
  resultText += `> ⏱️ Waqt: ${PHASE_DURATION.night / 1000} second`;

  await sendWW(
    sock,
    chatId,
    resultText,
    "🌙 NIGHT",
    "Werewolf berburu...",
    thumbNight,
    eliminated ? [eliminated] : [],
  );

  // Send night prompts
  await sendNightPrompts(chatId, sock, prefix);

  ww[chatId].timeout = setTimeout(() => {
    processNightActions(chatId, sock, db, prefix);
  }, PHASE_DURATION.night);
}

// Check win condition
function checkWinner(chatId) {
  const ww = global.werewolfGames;
  if (!ww[chatId]) return null;

  const alivePlayers = ww[chatId].players.filter((p) => p.alive);
  const wolves = alivePlayers.filter((p) => ROLES[p.role]?.team === "wolf");
  const villagers = alivePlayers.filter(
    (p) => ROLES[p.role]?.team === "village",
  );

  if (wolves.length === 0) return "village";
  if (wolves.length >= villagers.length) return "wolf";

  return null;
}

// End game and give rewards
async function endGame(chatId, sock, db, winner) {
  const ww = global.werewolfGames;
  if (!ww[chatId]) return;

  if (ww[chatId].timeout) clearTimeout(ww[chatId].timeout);

  const winningTeam = winner === "wolf" ? "wolf" : "village";
  const winningPlayers = ww[chatId].players.filter(
    (p) => ROLES[p.role]?.team === winningTeam,
  );

  // Give rewards to winners
  for (const player of winningPlayers) {
    try {
      db.updateKoin(player.id, WIN_REWARD.koin);
      const user = db.getUser(player.id);
      if (user) {
        user.exp = (user.exp || 0) + WIN_REWARD.exp;
        db.setUser(player.id, user);
      }
    } catch (e) {
      console.log(`[WW] Nakaam to give reward to ${player.id}:`, e.message);
    }
  }

  const allPlayers = ww[chatId].players
    .map((p) => {
      const status = p.alive ? "✅" : "☠️";
      const isWinner = winningPlayers.some((w) => w.id === p.id) ? "🏆" : "";
      return `${status} @${p.id.split("@")[0]} - ${ROLES[p.role].emoji} ${ROLES[p.role].name} ${isWinner}`;
    })
    .join("\n");

  const endText =
    `🎉 *GAME OVER!*\n\n` +
    `${winner === "wolf" ? "🐺 *WEREWOLF WIN!*" : "👨‍🌾 *VILLAGER WIN!*"}\n\n` +
    `╭┈┈⬡「 👥 *Sab PLAYER* 」\n` +
    `${allPlayers
      .split("\n")
      .map((l) => `┃ ${l}`)
      .join("\n")}\n` +
    `╰┈┈┈┈┈┈┈┈⬡\n\n` +
    `╭┈┈⬡「 🎁 *REWARD* 」\n` +
    `┃ 💰 +${WIN_REWARD.koin.toLocaleString()} Koin\n` +
    `┃ ⭐ +${WIN_REWARD.exp.toLocaleString()} EXP\n` +
    `╰┈┈┈┈┈┈┈┈⬡\n\n` +
    `> GG WP! Main dobara? \`${config.command?.prefix || "."}ww create\``;

  await sendWW(
    sock,
    chatId,
    endText,
    "🏆 GAME OVER",
    `${winner === "wolf" ? "Werewolf" : "Villager"} wins!`,
    thumbWin,
    ww[chatId].players.map((p) => p.id),
  );

  delete ww[chatId];
}

// Night action handler for PM commands
async function nightActionHandler(m, { sock }) {
  const db = getDatabase();
  const ww = global.werewolfGames;
  const prefix = m.prefix || config.command?.prefix || ".";

  // Find the game this player is in
  const chatId = Object.keys(ww).find(
    (id) =>
      ww[id].players.some((p) => p.id === m.sender && p.alive) &&
      ww[id].phase === "night",
  );

  if (!chatId) {
    return m.reply(
      `❌ Aap nahi ho raha mein game werewolf ya nahi hai fase night!`,
    );
  }

  const game = ww[chatId];
  const player = game.players.find((p) => p.id === m.sender);
  if (!player || !player.alive) {
    return m.reply(`❌ Aap ho chuka Dead ya nahi hai player!`);
  }

  // Check if skill pehle se used
  if (player.skillUsed) {
    return m.reply(`❌ Aap ho chuka use kar raha hai skill night ye!`);
  }

  const cmd = m.command?.toLowerCase();
  const targetNum = parseInt(m.args?.[0]);

  if (isNaN(targetNum)) {
    return m.reply(`❌ Number likhein target! Misaal: \`${prefix}${cmd} 2\``);
  }

  const targetPlayer = game.players.find(
    (p) => p.number === targetNum && p.alive,
  );
  if (!targetPlayer) {
    return m.reply(`❌ Target ghalat hai ya ho chuka Dead!`);
  }

  // Process based on command and role
  if (cmd === "wwkill" && player.role === "werewolf") {
    if (targetPlayer.role === "werewolf" || targetPlayer.role === "sorcerer") {
      return m.reply(`❌ Nahi sakta hai killing sesama team!`);
    }
    game.nightActions.kill = targetPlayer.id;
    player.skillUsed = true;
    await m.reply(
      `🐺 *TARGET SELECTED*\n\n` +
        `Target: @${targetPlayer.id.split("@")[0]}\n` +
        `> Waiting night ended...`,
      { mentions: [targetPlayer.id] },
    );
    return true;
  }

  if (cmd === "wwprotect" && player.role === "guardian") {
    game.nightActions.protect = targetPlayer.id;
    player.skillUsed = true;
    await m.reply(
      `🛡️ *TARGET PROTECTED*\n\n` +
        `Protecting: @${targetPlayer.id.split("@")[0]}\n` +
        `> Waiting night ended...`,
      { mentions: [targetPlayer.id] },
    );
    return true;
  }

  if (cmd === "wwsee" && player.role === "seer") {
    const roleInfo = ROLES[targetPlayer.role];
    player.skillUsed = true;
    await m.reply(
      `🔮 *Nateeja PENGLIHATAN*\n\n` +
        `@${targetPlayer.id.split("@")[0]} hai:\n` +
        `${roleInfo.emoji} *${roleInfo.name}*\n\n` +
        `> Team: ${roleInfo.team === "wolf" ? "🐺 Wolf" : "👨‍🌾 Village"}`,
      { mentions: [targetPlayer.id] },
    );
    return true;
  }

  if (cmd === "wwsorcerer" && player.role === "sorcerer") {
    const isSeer = targetPlayer.role === "seer";
    player.skillUsed = true;
    await m.reply(
      `🧙 *Nateeja INVESTIGASI*\n\n` +
        `@${targetPlayer.id.split("@")[0]}\n` +
        `${isSeer ? "✅ *hai SEER!*" : "❌ *nahi Seer*"}\n\n` +
        `> Continue karein helping Werewolf!`,
      { mentions: [targetPlayer.id] },
    );
    return true;
  }

  // Ghalat role for command
  return m.reply(
    `❌ Aap nahi rakhta hai Skill ye!\n> Role aap: ${ROLES[player.role]?.name || "Unknown"}`,
  );
}



Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
Object.defineProperty(__hmExports, "nightActionHandler", { enumerable: true, get: () => nightActionHandler });
Object.defineProperty(__hmExports, "ROLES", { enumerable: true, get: () => ROLES });
Object.defineProperty(__hmExports, "sendWW", { enumerable: true, get: () => sendWW });
Object.defineProperties(exports, Object.getOwnPropertyDescriptors(__hmExports));
