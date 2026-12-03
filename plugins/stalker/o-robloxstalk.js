// cr: Abdul MD
// stalker/robloxstalk — ek file: metadata + code feature (gabungan se engine3/plugins/stalker/robloxstalk.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "robloxstalk",
  "command": [
    "robloxstalk",
    "rblxstalk",
    "rbxstalk",
    "stalkroblox",
    "stalkrbx"
  ],
  "category": "stalker",
  "desc": "Stalk Account Roblox ki bunyad par username",
  "usage": ".robloxstalk <username>",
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
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/stalker").split('\\').join('/')
module.exports = __hm.plugin("stalker/robloxstalk", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/robloxstalk.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const config = __hmDef(require("../../lib/ext/config.e3.js"));
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.js"));
  
  const pluginConfig = {
    name: "robloxstalk",
    alias: ["rblxstalk", "rbxstalk", "stalkroblox", "stalkrbx"],
    category: "stalker",
    description: "Stalk Account Roblox ki bunyad par username",
    usage: ".robloxstalk <username>",
    example: ".robloxstalk Linkmon99",
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 10,
    energi: 1,
    isEnabled: true,
  };
  
  async function Roblox(username) {
    const search = await fetch(
      `https://users.roblox.com/v1/users/search?keyword=${username}&limit=10`,
    );
    const searchJson = await search.json();
  
    if (!searchJson.data || !searchJson.data.length) {
      return { error: "User nahi mila" };
    }
  
    const user = searchJson.data[0];
    const userId = user.id;
  
    const [
      detail,
      avatar,
      followers,
      following,
      friends,
      groups,
      games,
      badges,
      inventory,
    ] = await Promise.all([
      fetch(`https://users.roblox.com/v1/users/${userId}`).then((r) => r.json()),
      fetch(
        `https://thumbnails.roblox.com/v1/users/avatar?userIds=${userId}&size=420x420&format=Png`,
      ).then((r) => r.json()),
      fetch(`https://friends.roblox.com/v1/users/${userId}/followers/count`).then(
        (r) => r.json(),
      ),
      fetch(
        `https://friends.roblox.com/v1/users/${userId}/followings/count`,
      ).then((r) => r.json()),
      fetch(`https://friends.roblox.com/v1/users/${userId}/friends/count`).then(
        (r) => r.json(),
      ),
      fetch(`https://groups.roblox.com/v2/users/${userId}/groups/roles`).then(
        (r) => r.json(),
      ),
      fetch(`https://games.roblox.com/v2/users/${userId}/games?limit=50`).then(
        (r) => r.json(),
      ),
      fetch(`https://badges.roblox.com/v1/users/${userId}/badges?limit=50`).then(
        (r) => r.json(),
      ),
      fetch(
        `https://inventory.roblox.com/v1/users/${userId}/assets/collectibles?limit=50`,
      )
        .then((r) => r.json())
        .catch(() => null),
    ]);
  
    let presence = null;
    try {
      const pres = await fetch(`https://presence.roblox.com/v1/presence/users`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userIds: [userId] }),
      });
      const presJson = await pres.json();
      presence = presJson.userPresences?.[0] || null;
    } catch {}
  
    return {
      id: detail.id,
      username: detail.name,
      displayName: detail.displayName,
      description: detail.description,
      created: detail.created,
      verified: user.hasVerifiedBadge,
      avatar: avatar.data[0]?.imageUrl,
      social: {
        followers: followers.count,
        following: following.count,
        friends: friends.count,
      },
      groups: groups.data,
      games: games.data,
      badges: badges.data,
      inventory: inventory?.data || "private / available nahi hai",
      presence,
    };
  }
  
  const presenceType = {
    0: "Offline",
    1: "Online",
    2: "In Game",
    3: "In Studio",
  };
  
  async function handler(m, { sock }) {
    const username = m.args[0]?.trim();
  
    if (!username) {
      return m.reply(
        `🎮 *ʀᴏʙʟᴏx sᴛᴀʟᴋ*\n\n` +
          `> Daalein username Roblox\n\n` +
          `\`Misaal: ${m.prefix}robloxstalk Linkmon99\``,
      );
    }
  
    m.react("🔍");
  
    try {
      const res = await Roblox(username);
  
      if (res.error) {
        m.react("❌");
        return m.reply(`❌ Username *${username}* nahi mila`);
      }
  
      const topGroups =
        res.groups
          ?.slice(0, 5)
          .map(
            (v) =>
              `  ◦ ${v.group.name} (${v.group.memberCount} members) — ${v.role.name}`,
          )
          .join("\n") || " ◦ Maujood nahi hai";
  
      const topGames =
        res.games
          ?.slice(0, 5)
          .map(
            (v) =>
              `  ◦ ${v.name} (${(v.placeVisits || 0).toLocaleString()} visits)`,
          )
          .join("\n") || " ◦ Maujood nahi hai";
  
      const topBadges =
        res.badges
          ?.slice(0, 5)
          .map(
            (v) =>
              `  ◦ ${v.name} (${v.statistics?.awardedCount?.toLocaleString() || 0} awarded)`,
          )
          .join("\n") || " ◦ Maujood nahi hai";
  
      const topInventory = Array.isArray(res.inventory)
        ? res.inventory
            .slice(0, 5)
            .map(
              (v) =>
                `  ◦ ${v.name} (RAP: ${v.recentAveragePrice?.toLocaleString() || "-"})`,
            )
            .join("\n")
        : `  ◦ ${res.inventory}`;
  
      const presInfo = res.presence
        ? `Status: ${presenceType[res.presence.userPresenceType] || res.presence.userPresenceType}\n  Last Location: ${res.presence.lastLocation || "-"}\n  PlaceId: ${res.presence.placeId || "-"}\n  GameId: ${res.presence.gameId || "-"}`
        : "available nahi hai";
  
      const caption =
        `🎮 *ʀᴏʙʟᴏx sᴛᴀʟᴋ*\n\n` +
        `*PROFILE*\n` +
        `🆔 *ID*: ${res.id}\n` +
        `🎄 *Username*: ${res.username}\n` +
        `📛 *Display*: ${res.displayName}\n` +
        `✅ *Verified*: ${res.verified ? "Ya" : "Nahi"}\n` +
        `📅 *Created*: ${res.created ? new Date(res.created).toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" }) : "-"}\n` +
        `\n` +
        `*SOCIAL*\n` +
        `👥 *Friends*: ${res.social.friends?.toLocaleString()}\n` +
        `👤 *Followers*: ${res.social.followers?.toLocaleString()}\n` +
        `➕ *Following*: ${res.social.following?.toLocaleString()}\n` +
        `\n` +
        `*PRESENCE*\n` +
        `${presInfo}\n` +
        `\n\n` +
        `📝 *Bio:*\n${res.description?.substring(0, 300) || "-"}\n` +
        `👥 *Groups* (${res.groups?.length || 0}):\n${topGroups}\n` +
        `🎮 *Games* (${res.games?.length || 0}):\n${topGames}\n` +
        `🏆 *Badges* (${res.badges?.length || 0}):\n${topBadges}\n` +
        `🎒 *Inventory*:\n${topInventory}\n` +
        `🔗 https://roblox.com/users/${res.id}/profile`;
  
      m.react("✅");
  
      if (res.avatar) {
        await sock.sendMessage(
          m.chat,
          {
            image: { url: res.avatar },
            caption,
          },
          { quoted: m },
        );
      } else {
        await m.reply(caption);
      }
    } catch (e) { globalThis.__haimiyaCatch?.(e);
      m.react("☢");
      m.reply(te(m.prefix, m.command, m.pushName));
    }
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
