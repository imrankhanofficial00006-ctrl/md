// cr: Abdul MD
// main/menuhtml — ek file: metadata + code feature (gabungan se engine4/plugins/main/menuhtml.js)
const __hm = require("../../lib/adapter/e4.js")
const __meta = {
  "name": "menuhtml",
  "command": ["menuhtml", "htmlmenu", "menugamehtml"],
  "category": "info",
  "desc": "Menu Button ke liye running tamam game HTML Abdul MD",
  "usage": ".menuhtml",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "cooldown": 5,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/main").split('\\').join('/')
module.exports = __hm.plugin("main/menuhtml", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/menuhtml.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const { getAssetBuffer } = require("../../lib/ext/src/lib/haimiya-asset-manager.e4.js");
  const { runMenuLoading } = require("../../lib/ext/src/lib/menu-loading.js");
  const config = __hmDef(require("../../lib/ext/config.e4.js"));
  const pluginConfig = {
    name: "menuhtml",
    alias: ["htmlmenu", "menugamehtml"],
    category: "info",
    description: "Menu Button ke liye running sab game HTML Abdul MD",
    usage: ".menuhtml",
    example: ".menuhtml",
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 5,
    energi: 0,
    isEnabled: true,
  };
  
  const HTML_GAMES = [
    { title: "Flappy Bird", description: "Game fly guzar kar pipa", command: "flappy" },
    { title: "Chess", description: "Game Chess interaktif", command: "catur" },
    { title: "XOZO", description: "Tic Tac Toe melawan robot", command: "xozo" },
    { title: "Dino Run", description: "Endless runner Version Dino Run", command: "dinorun" },
    { title: "PINZO", description: "Piano ke sath 7 tuts", command: "pinzo" },
    { title: "KJZO", description: "Chase Runner", command: "kjzo" },
    { title: "PIXZO", description: "Pixel Maze", command: "pixzo" },
    { title: "ZONIC", description: "Speed Adventure endless runner", command: "zonic" },
    { title: "ZONIC V2", description: "Sonic Speed Adventure ke sath laser aur boss", command: "zonicv2" },
  ];
  
  async function handler(m, { sock }) {
    const prefix = m.prefix || config.command?.prefix || ".";
    await runMenuLoading(sock, m.chat, "menu game HTML");
  
    const rows = HTML_GAMES.map((game) => ({
      title: game.title,
      description: `${game.description} • ${prefix}${game.command}`,
      id: `${prefix}${game.command}`,
    }));
  
    const buttons = [
      {
        name: "single_select",
        buttonParamsJson: JSON.stringify({
          title: "Chunein GAME HTML",
          sections: [{ title: "GAME Abdul MD", rows }],
        }),
      },
    ];
  
    const caption = [
      "▪ MENU GAME HTML Abdul MD",
      "",
      "Select karein Button ke liye running game jo desired.",
      "Tamam Options use kar raha hai command Official bot.",
    ].join("\n");
  
    return sock.sendButton(m.chat, getAssetBuffer("Abdul MD"), caption, m, {
      buttons,
      footer: `${config.bot?.name || "Abdul MD"} | Menu HTML`,
    });
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
