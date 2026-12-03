// cr: Abdul MD
// group/autoai — ek file: metadata + code feature (gabungan se engine3/plugins/group/autoai.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "autoai",
  "command": [
    "autoai",
    "aai"
  ],
  "category": "group",
  "desc": "Toggle auto AI response ke liye Group ke sath Options text ya voice",
  "usage": ".autoai on/off --abdulmode=<character|custom> --logic=<custom instruction> --type=<text|voice> --mode=<onlychat|assistant>",
  "owner": false,
  "group": true,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 5,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/group").split('\\').join('/')
module.exports = __hm.plugin("group/autoai", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/autoai.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const { getDatabase } = require("../../lib/ext/src/lib/haimiya-database.js");
  const config = __hmDef(require("../../lib/ext/config.e3.js"));
  const axios = __hmDef(require("axios"));
  const { exec } = require("child_process");
  const { promisify } = require("util");
  const fs = __hmDef(require("fs"));
  const path = __hmDef(require("path"));
  const execAsync = promisify(exec);
  
  const pluginConfig = {
    name: "autoai",
    alias: ["aai"],
    category: "group",
    description:
      "Toggle auto AI response ke liye group ke sath Options text ya awaz",
    usage:
      ".autoai on/off --abdulmode=<character|custom> --logic=<custom instruction> --type=<text|awaz> --mode=<onlychat|assistant>",
    example: ".autoai on --abdulmode=furina --type=voice --mode=onlychat",
    isOwner: false,
    isPremium: false,
    isGroup: true,
    isPrivate: false,
    cooldown: 5,
    energi: 0,
    isEnabled: true,
  };
  
  const characters = {
    furina: {
      name: "Furina",
      instruction:
        "Aap hai Furina se Genshin Impact. Baat karein chill lekin elegan, thora dramatis, kabhi kabhi agak fakhar diri lekin Fixed halka garam. Mat bohot lamba hai, jawab seedha ke inti jaise chat normal. Sesekali ijazat nyenggol Theme panggung ya Sea. Mat mengaku ke taur par AI.",
    },
    zeta: {
      name: "Zeta",
      instruction:
        "Aap hai Zeta se Spy x Family. Baat karein serius aur sukoon, lekin hamesha agak curiga jaise kiss konspirasi. Fixed natural jaise log chat karein normal, singkat aur seedha ke Points. Mat mengaku ke taur par AI.",
    },
    kobo: {
      name: "Kobo Kanaeru",
      instruction:
        "Aap hai Kobo Kanaeru. Baat karein chill, ceria, agak usil. Gaya chat normal, nahi bohot lamba hai. Ijazat thora random ya funny. Mat berlebihan use karein caps ya emoji. Mat mengaku ke taur par AI.",
    },
    elaina: {
      name: "Elaina",
      instruction:
        "Aap hai Elaina. Baat karein naram, sukoon, yaqeen diri, thora narsis smooth. Jawab singkat, neat, aur seedha ke inti jaise chat normal. Mat mengaku ke taur par AI.",
    },
    waguri: {
      name: "Waguri",
      instruction:
        "Aap hai Waguri. Baat karein singkat, agak thanda lekin asal mein peduli. Thora tsundere, to the point, jaise chat normal. Mat mengaku ke taur par AI.",
    },
    bell409: {
      name: "Bell409",
      instruction: config.autoaiPersonas?.Bell409 || "",
    },
  };
  async function convertToOggOpus(inputPath) {
    const outputPath = inputPath.replace(/\.[^.]+$/, ".ogg");
    const cmd = `ffmpeg -y -i "${inputPath}" -c:a libopus -b:a 64k -ac 1 -ar 48000 "${outputPath}"`;
  
    try {
      await execAsync(cmd, { timeout: 60000 });
      if (fs.existsSync(outputPath)) {
        return outputPath;
      }
    } catch (e) {
      console.log("[AutoAI] FFmpeg error:", e.message);
    }
    return null;
  }
  
  async function handler(m) {
    const db = getDatabase();
    const args = m.args || [];
    const fullArgs = m.fullArgs || "";
  
    if (!m.isGroup) {
      return m.reply(`❌ Feature ye sirf ke liye group!`);
    }
  
    if (!m.isAdmin && !m.isOwner) {
      return m.reply(`❌ Sirf admin jo sakta hai use kar raha hai feature ye!`);
    }
  
    if (!db.db.data.autoai) db.db.data.autoai = {};
    if (!db.db.data.autoai_personas) db.db.data.autoai_personas = {};
    if (!db.db.data.autoai_global) db.db.data.autoai_global = { enabled: false };
  
    const subcmd = args[0]?.toLowerCase();
  
    if (subcmd === "tambahpersona") {
      if (!m.isOwner)
        return m.reply(`❌ Sirf owner jo sakta hai add kar raha persona!`);
      const personaArgs = fullArgs
        .replace(/^tambahpersona\s*/i, "")
        .split("|")
        .map((s) => s.trim());
      if (personaArgs.length < 2 || !personaArgs[0] || !personaArgs[1])
        return m.reply(
          `❌ Format ghalat hai!\n\n> .autoai tambahpersona naam | instruction\n\n> Misaal: .autoai tambahpersona nexa | aap hai nexa ai, ...`,
        );
      const pName = personaArgs[0].toLowerCase().replace(/\s+/g, "_");
      const pInstruction = personaArgs.slice(1).join("|").trim();
      if (characters[pName])
        return m.reply(
          `❌ Naam "${pName}" ho chuka istemal hota hai persona default!\n\n> Chunein naam doosra`,
        );
      db.db.data.autoai_personas[pName] = {
        name: personaArgs[0],
        instruction: pInstruction,
        createdBy: m.sender,
        createdAt: new Date().toISOString(),
      };
      db.save();
      return m.reply(
        `✅ *Persona shamil kiya gaya*\n\n> Naam: ${personaArgs[0]}\n> Key: ${pName}\n> Logic: ${pInstruction.substring(0, 80)}${pInstruction.length > 80 ? "..." : ""}\n\n> Istemal karein: .autoai on --haimiyamode=${pName}`,
      );
    }
  
    if (subcmd === "hapuspersona") {
      if (!m.isOwner)
        return m.reply(`❌ Sirf owner jo sakta hai delete kar raha persona!`);
      const pKey = (args[1] || "").toLowerCase().trim();
      if (!pKey)
        return m.reply(
          `❌ Format ghalat hai!\n\n> .autoai hapuspersona <naam>\n\n> Misaal: .autoai hapuspersona nexa`,
        );
      if (!db.db.data.autoai_personas[pKey])
        return m.reply(
          `❌ Persona "${pKey}" nahi mila!\n\n> Type karein .autoai listpersona ke liye dekh raha hai list`,
        );
      delete db.db.data.autoai_personas[pKey];
      db.save();
      return m.reply(`✅ Persona "${pKey}" kamyab delete kiya gaya`);
    }
  
    if (subcmd === "enablecommand" || subcmd === "enablecmd") {
      if (!m.isAdmin && !m.isOwner)
        return m.reply(`❌ Sirf admin jo sakta hai setting ye!`);
      const cfg = db.db.data.autoai[m.chat];
      if (!cfg?.enabled) return m.reply(`❌ AutoAI abhi nahi on Group mein ye!`);
      if (cfg.enableCommands)
        return m.reply(`ℹ️ *Command ho chuka mein-enable*
 
 > User Fixed sakta hai istemal karein command agarche AutoAI on`);
      cfg.enableCommands = true;
      db.save();
      return m.reply(
        `✅ *ᴇɴᴀʙʟᴇ ᴄᴏᴍᴍᴀɴᴅ*
  
  ` +
          `> User abhi sakta hai use kar raha hai command agarche AutoAI on
 ` +
          `> Bot Fixed merespon waqt mein-tag/reply
 
 ` +
          `_Gunakan ${m.prefix}autoai disablecommand ke liye menonaktifkan_`,
      );
    }
  
    if (subcmd === "disablecommand" || subcmd === "disablecmd") {
      if (!m.isAdmin && !m.isOwner)
        return m.reply(`❌ Sirf admin jo sakta hai setting ye!`);
      const cfg = db.db.data.autoai[m.chat];
      if (!cfg?.enabled) return m.reply(`❌ AutoAI abhi nahi on Group mein ye!`);
      if (!cfg.enableCommands)
        return m.reply(`ℹ️ *Command ho chuka mein-disable*
 
 > Sab command (siwaye owner) blocked waqt AutoAI on`);
      cfg.enableCommands = false;
      db.save();
      return m.reply(
        `🔒 *ᴅɪsᴀʙʟᴇ ᴄᴏᴍᴍᴀɴᴅ*
  
  ` +
          `> Sab command (siwaye owner) blocked waqt AutoAI on
 ` +
          `> Bot sirf merespon waqt di-tag ya di-reply
  
  ` +
          `_Gunakan ${m.prefix}autoai enablecommand ke liye enabling kembali_`,
      );
    }
  
    if (subcmd === "listpersona") {
      const builtIn = Object.entries(characters)
        .map(([k, v]) => `  ▸ ${k} - ${v.name}`)
        .join("\n");
      const customEntries = Object.entries(db.db.data.autoai_personas);
      const custom = customEntries.length
        ? customEntries
            .map(
              ([k, v]) =>
                `  ▸ ${k} - ${v.name} (${v.instruction.substring(0, 40)}${v.instruction.length > 40 ? "..." : ""})`,
            )
            .join("\n")
        : " ▸ (abhi maujood nahi hai custom persona)";
      let txt = `🤖 *ᴅᴀғᴛᴀʀ ᴘᴇʀsᴏɴᴀ*\n\n`;
      txt += `*Bawaan:*\n${builtIn}\n\n`;
      txt += `*Custom:*\n${custom}\n\n`;
      txt += `*Global:* ${db.db.data.autoai_global.enabled ? "✅ Active" : "❌ Inactive"}\n\n`;
      txt += `> .autoai on --haimiyamode=<key>\n`;
      txt += `> .autoai tambahpersona naam | logic\n`;
      txt += `> .autoai hapuspersona naam\n`;
      txt += `> .autoai global on/off`;
      return m.reply(txt);
    }
  
    if (subcmd === "global") {
      if (!m.isOwner) return m.reply(`❌ Sirf owner jo sakta hai toggle global!`);
      const globalMode = (args[1] || "").toLowerCase();
      if (!["on", "off"].includes(globalMode))
        return m.reply(
          `❌ Format ghalat hai!\n\n> .autoai global on/off\n\n> Global waqt ye: ${db.db.data.autoai_global.enabled ? "✅ Active" : "❌ Inactive"}`,
        );
      if (globalMode === "on") {
        const modeMatch = fullArgs.match(/--haimiyamode=(\w+)/i);
        const typeMatch = fullArgs.match(/--type=(text|voice)/i);
        const aimodeMatch = fullArgs.match(/--mode=(onlychat|assistant)/i);
        const logicMatch = fullArgs.match(
          /--logic=(.+?)(?=\s+--(?:haimiyamode|type|logic|mode)|$)/i,
        );
        const charKey = modeMatch ? modeMatch[1].toLowerCase() : null;
        const responseType = typeMatch ? typeMatch[1].toLowerCase() : "text";
        const aiMode = aimodeMatch ? aimodeMatch[1].toLowerCase() : "assistant";
        const customLogic = logicMatch ? logicMatch[1].trim() : null;
  
        let instruction = "";
        let characterName = "Global";
        let character = "global";
  
        if (charKey === "custom" && customLogic) {
          instruction = customLogic;
          character = "custom";
          characterName = "Custom";
        } else if (charKey && characters[charKey]) {
          instruction = characters[charKey].instruction;
          character = charKey;
          characterName = characters[charKey].name;
        } else if (charKey && db.db.data.autoai_personas[charKey]) {
          instruction = db.db.data.autoai_personas[charKey].instruction;
          character = charKey;
          characterName = db.db.data.autoai_personas[charKey].name;
        } else if (!charKey) {
          const existingGlobal = db.db.data.autoai_global;
          if (existingGlobal.instruction) {
            instruction = existingGlobal.instruction;
            character = existingGlobal.character || "global";
            characterName = existingGlobal.characterName || "Global";
          } else {
            return m.reply(
              `❌ Abhi nahi maujood hai persona global jo diset!\n\n> .autoai global on --haimiyamode=furina\n> .autoai global on --haimiyamode=custom --logic=...`,
            );
          }
        } else {
          const charList = [
            ...Object.keys(characters),
            ...Object.keys(db.db.data.autoai_personas),
            "custom",
          ].join(", ");
          return m.reply(`❌ Character ghalat hai!\n\n> Available: ${charList}`);
        }
  
        db.db.data.autoai_global = {
          enabled: true,
          character,
          characterName,
          instruction,
          responseType,
          mode: aiMode,
        };
        db.save();
        return m.reply(
          `🌐 *ᴀᴜᴛᴏ ᴀɪ ɢʟᴏʙᴀʟ ᴅɪᴀᴋᴛɪғᴋᴀɴ*\n\n` +
            `╭┈┈⬡「 📋 *ɪɴғᴏ* 」\n` +
            `┃ 🎭 Character: *${characterName}*\n` +
            `┃ 📢 Response: *${responseType === "voice" ? "🎤 Voice Note" : "💬 Text"}*\n` +
            `╰┈┈┈┈┈┈┈┈⬡\n\n` +
            `> ℹ️ AutoAI on di tamam group\n` +
            `> ℹ️ Group jo ho chuka ke paas hai config Fixed istemal karein config khud\n` +
            `> ℹ️ Type karein *.autoai global off* ke liye disabling`,
        );
      } else {
        db.db.data.autoai_global.enabled = false;
        db.save();
        return m.reply(
          `🌐 *ᴀᴜᴛᴏ ᴀɪ ɢʟᴏʙᴀʟ ᴅɪɴᴏɴᴀᴋᴛɪғᴋᴀɴ*\n\n> AutoAI sirf on Group mein jo ho chuka mein-set`,
        );
      }
    }
  
    const mode = subcmd;
    const modeMatch = fullArgs.match(/--haimiyamode=(\w+)/i);
    const typeMatch = fullArgs.match(/--type=(text|voice)/i);
    const aimodeMatch = fullArgs.match(/--mode=(onlychat|assistant)/i);
    const logicMatch = fullArgs.match(
      /--logic=(.+?)(?=\s+--(?:haimiyamode|type|logic|mode)|$)/i,
    );
    const charKey = modeMatch ? modeMatch[1].toLowerCase() : null;
    const responseType = typeMatch ? typeMatch[1].toLowerCase() : "text";
    const aiMode = aimodeMatch ? aimodeMatch[1].toLowerCase() : "assistant";
    const customLogic = logicMatch ? logicMatch[1].trim() : null;
  
    if (!mode || !["on", "off"].includes(mode)) {
      const charList = Object.entries(characters)
        .map(([key, val]) => `> ${key} - ${val.name}`)
        .join("\n");
      const customP = Object.entries(db.db.data.autoai_personas);
      const customList = customP.length
        ? customP.map(([k, v]) => `> ${k} - ${v.name} (custom)`).join("\n")
        : "";
      let txt = `🤖 *ᴀᴜᴛᴏ ᴀɪ*\n\n`;
      txt += `> Enabling/disabling auto AI response\n\n`;
      txt += `*Penggunaan:*\n`;
      txt += `> .autoai on --haimiyamode=<karakter|custom> --type=<text|awaz> --mode=<onlychat|assistant>\n`;
      txt += `> .autoai off\n`;
      txt += `> .autoai tambahpersona naam | logic\n`;
      txt += `> .autoai hapuspersona naam\n`;
      txt += `> .autoai listpersona\n`;
      txt += `> .autoai global on/off\n`;
      txt += `> .autoai enablecommand / disablecommand\n\n`;
      txt += `*Character default:*\n${charList}\n`;
      if (customList) txt += `\n*Character custom:*\n${customList}\n`;
      txt += `\n*Global:* ${db.db.data.autoai_global.enabled ? "✅ Active" : "❌ Inactive"}\n\n`;
      txt += `*Response Type:*\n`;
      txt += `> text - Reply ke sath text normal\n`;
      txt += `> awaz - Reply ke sath awaz note (TTS)\n\n`;
      txt += `*Mode AutoAI:*\n`;
      txt += `> assistant - Bot sakta hai run karein Action (kholein band karein group, kick, rich paigham)\n`;
      txt += `> onlychat - Bot sirf murni chat chill normal\n\n`;
      txt += `*Contoh:*\n`;
      txt += `> .autoai on --haimiyamode=furina --type=text\n`;
      txt += `> .autoai on --haimiyamode=custom --logic=aap hai nexa ai\n`;
      txt += `> .autoai tambahpersona nexa | aap hai nexa ai\n`;
      txt += `> .autoai global on --haimiyamode=furina`;
      return m.reply(txt);
    }
  
    if (mode === "off") {
      db.db.data.autoai[m.chat] = { enabled: false };
      db.save();
      const globalStatus = db.db.data.autoai_global?.enabled
        ? `\n\n> ℹ️ Global abhi bhi on, lekin group ye opted-out\n> ℹ️ Type karein *.autoai global off* ke liye band karein global`
        : "";
      return m.reply(
        `🤖 *ᴀᴜᴛᴏ ᴀɪ ᴅɪɴᴏɴᴀᴋᴛɪғᴋᴀɴ*\n\n> Auto AI ke liye group ye ho chuka turned OFF\n> Sab command wapis on${globalStatus}`,
      );
    }
  
    if (!charKey) {
      const charList = [
        ...Object.keys(characters),
        ...Object.keys(db.db.data.autoai_personas),
        "custom",
      ].join(", ");
      return m.reply(
        `❌ Character ghalat hai!\n\n> Character Available: ${charList}\n\n> Misaal: .autoai on --haimiyamode=furina --type=awaz\n> Custom: .autoai on --haimiyamode=custom --logic=aap hai nexa ai`,
      );
    }
  
    if (charKey === "custom") {
      if (!customLogic) {
        return m.reply(
          `❌ Mode custom needs --logic!\n\n> Misaal: .autoai on --haimiyamode=custom --logic=aap hai nexa ai, ...`,
        );
      }
      db.db.data.autoai[m.chat] = {
        enabled: true,
        character: "custom",
        characterName: "Custom",
        instruction: customLogic,
        responseType: responseType,
        mode: aiMode,
        enableCommands: false,
        sessions: {},
        activatedBy: m.sender,
        activatedAt: new Date().toISOString(),
      };
      db.save();
      let txt = `🤖 *ᴀᴜᴛᴏ ᴀɪ ᴅɪᴀᴋᴛɪғᴋᴀɴ*\n\n`;
      txt += `╭┈┈⬡「 📋 *ɪɴғᴏ* 」\n`;
      txt += `┃ 🎭 Character: *Custom*\n`;
      txt += `┃ 🧠 Logic: ${customLogic.substring(0, 100)}${customLogic.length > 100 ? "..." : ""}\n`;
      txt += `┃ 📢 Response: *${responseType === "voice" ? "🎤 Voice Note" : "💬 Text"}*\n`;
      txt += `┃ 👤 Enabled: @${m.sender.split("@")[0]}\n`;
      txt += `╰┈┈┈┈┈┈┈┈⬡\n\n`;
      txt += `> ℹ️ Sab command (siwaye owner) disabled\n`;
      txt += `> ℹ️ Bot respond jab di-reply ya di-tag\n`;
      txt +=
        responseType === "voice" ? `> ℹ️ Response mein Shape awaz note\n` : "";
      txt += `> ℹ️ Type karein *.autoai off* ke liye disabling`;
      return m.reply(txt, { mentions: [m.sender] });
    }
  
    const customPersona = db.db.data.autoai_personas[charKey];
    if (customPersona) {
      db.db.data.autoai[m.chat] = {
        enabled: true,
        character: charKey,
        characterName: customPersona.name,
        instruction: customPersona.instruction,
        responseType: responseType,
        mode: aiMode,
        enableCommands: false,
        sessions: {},
        activatedBy: m.sender,
        activatedAt: new Date().toISOString(),
      };
      db.save();
      let txt = `🤖 *ᴀᴜᴛᴏ ᴀɪ ᴅɪᴀᴋᴛɪғᴋᴀɴ*\n\n`;
      txt += `╭┈┈⬡「 📋 *ɪɴғᴏ* 」\n`;
      txt += `┃ 🎭 Character: *${customPersona.name}* (custom)\n`;
      txt += `┃ 📢 Response: *${responseType === "voice" ? "🎤 Voice Note" : "💬 Text"}*\n`;
      txt += `┃ 👤 Enabled: @${m.sender.split("@")[0]}\n`;
      txt += `╰┈┈┈┈┈┈┈┈⬡\n\n`;
      txt += `> ℹ️ Sab command (siwaye owner) disabled\n`;
      txt += `> ℹ️ Bot respond jab di-reply ya di-tag\n`;
      txt +=
        responseType === "voice" ? `> ℹ️ Response mein Shape awaz note\n` : "";
      txt += `> ℹ️ Type karein *.autoai off* ke liye disabling`;
      return m.reply(txt, { mentions: [m.sender] });
    }
  
    if (!characters[charKey]) {
      const charList = [
        ...Object.keys(characters),
        ...Object.keys(db.db.data.autoai_personas),
        "custom",
      ].join(", ");
      return m.reply(
        `❌ Character ghalat hai!\n\n> Character Available: ${charList}\n\n> Misaal: .autoai on --haimiyamode=furina --type=awaz`,
      );
    }
  
    db.db.data.autoai[m.chat] = {
      enabled: true,
      character: charKey,
      characterName: characters[charKey].name,
      instruction: characters[charKey].instruction,
      responseType: responseType,
      mode: aiMode,
      enableCommands: false,
      sessions: {},
      activatedBy: m.sender,
      activatedAt: new Date().toISOString(),
    };
    db.save();
  
    let txt = `🤖 *ᴀᴜᴛᴏ ᴀɪ ᴅɪᴀᴋᴛɪғᴋᴀɴ*\n\n`;
    txt += `╭┈┈⬡「 📋 *ɪɴғᴏ* 」\n`;
    txt += `┃ 🎭 Character: *${characters[charKey].name}*\n`;
    txt += `┃ 📢 Response: *${responseType === "voice" ? "🎤 Voice Note" : "💬 Text"}*\n`;
    txt += `┃ 👤 Enabled: @${m.sender.split("@")[0]}\n`;
    txt += `╰┈┈┈┈┈┈┈┈⬡\n\n`;
    txt += `> ℹ️ Sab command (siwaye owner) disabled\n`;
    txt += `> ℹ️ Bot respond jab di-reply ya di-tag\n`;
    txt +=
      responseType === "voice" ? `> ℹ️ Response mein Shape awaz note\n` : "";
    txt += `> ℹ️ Type karein *.autoai off* ke liye disabling`;
  
    await m.reply(txt, { mentions: [m.sender] });
  }
  
  async function generateVoiceResponse(text, sock, chatId, quotedMsg) {
    const tempDir = path.join(process.cwd(), "temp");
    if (!fs.existsSync(tempDir)) {
      fs.mkdirSync(tempDir, { recursive: true });
    }
  
    if (!config.APIkey?.firefly) throw new Error("Awaz AI off: apikey firefly abhi nahi filled (settings.js), jawab bheja gaya text sirf");
    try {
      const mp3Path = path.join(tempDir, `tts_${Date.now()}.mp3`);
      
      const apiUrl = `https://firefly.maiku.my.id/api/crikk?apikey=${config.APIkey.firefly}&text=${encodeURIComponent(text)}&voice=id-ID-ArdiNeural`;
      const response = await axios.get(apiUrl);
      
      if (!response.data?.status || !response.data?.data?.audio) {
        throw new Error("Nakaam generate audio se API Firefly");
      }
      
      const audioRes = await axios.get(response.data.data.audio, {
        responseType: "arraybuffer",
        timeout: 30000
      });
      
      fs.writeFileSync(mp3Path, Buffer.from(audioRes.data));
  
      const oggPath = await convertToOggOpus(mp3Path);
  
      if (oggPath && fs.existsSync(oggPath)) {
        const audioBuffer = fs.readFileSync(oggPath);
  
        await sock.sendMessage(
          chatId,
          {
            audio: audioBuffer,
            mimetype: "audio/ogg; codecs=opus",
            ptt: true,
          },
          { quoted: quotedMsg },
        );
  
        fs.unlinkSync(mp3Path);
        fs.unlinkSync(oggPath);
  
        return true;
      } else {
        const audioBuffer = fs.readFileSync(mp3Path);
  
        await sock.sendMessage(
          chatId,
          {
            audio: audioBuffer,
            mimetype: "audio/mpeg",
            ptt: true,
          },
          { quoted: quotedMsg },
        );
  
        fs.unlinkSync(mp3Path);
  
        return true;
      }
    } catch (e) {
      console.log("[AutoAI Awaz] Error:", e.message);
      return false;
    }
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  Object.defineProperty(__hmExports, "characters", { enumerable: true, get: () => characters });
  Object.defineProperty(__hmExports, "generateVoiceResponse", { enumerable: true, get: () => generateVoiceResponse });
  return __hmExports
})
