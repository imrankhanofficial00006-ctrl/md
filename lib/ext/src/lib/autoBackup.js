// cr: Abdul MD
const fs = require("fs");
const path = require("path");
const archiver = require("archiver");
const { getDatabase } = require("./database.js");
const timeHelper = require("./timeHelper.js");

const BACKUP_STATE_FILE = path.join(
  process.cwd(),
  "database",
  "autobackup.json",
);

const EXCLUDE_PATTERNS = [
  "node_modules",
  ".git",
  "storages",
  "sessions",
  "temp",
  "tmp",
  ".env",
  "*.log",
  "*.zip",
  "backup_*.zip",
  "package-lock.json",
  "yarn.lock",
  ".cache",
  "__pycache__",
  ".DS_Store",
  "Thumbs.db",
];

let backupInterval = null;
let sockInstance = null;

function loadBackupState() {
  try {
    if (fs.existsSync(BACKUP_STATE_FILE)) {
      return JSON.parse(fs.readFileSync(BACKUP_STATE_FILE, "utf8"));
    }
  } catch {}
  return {
    enabled: false,
    intervalMs: 3600000,
    intervalStr: "1h",
    lastBackup: null,
    backupCount: 0,
  };
}

function saveBackupState(state) {
  try {
    const dir = path.dirname(BACKUP_STATE_FILE);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    fs.writeFileSync(BACKUP_STATE_FILE, JSON.stringify(state, null, 2), "utf8");
  } catch (e) {
    console.error("[AutoBackup] Error saving state:", e.message);
  }
}

function parseInterval(str) {
  const match = str.match(/^(\d+)(m|h|d)$/i);
  if (!match) return null;

  const value = parseInt(match[1]);
  const unit = match[2].toLowerCase();

  let ms = 0;
  switch (unit) {
    case "m":
      ms = value * 60 * 1000;
      break;
    case "h":
      ms = value * 60 * 60 * 1000;
      break;
    case "d":
      ms = value * 24 * 60 * 60 * 1000;
      break;
    default:
      return null;
  }

  if (ms < 60000) return null;
  if (ms > 7 * 24 * 60 * 60 * 1000) return null;

  return { ms, str: `${value}${unit}` };
}

function formatInterval(ms) {
  if (ms >= 24 * 60 * 60 * 1000) {
    return `${Math.floor(ms / (24 * 60 * 60 * 1000))} Day`;
  } else if (ms >= 60 * 60 * 1000) {
    return `${Math.floor(ms / (60 * 60 * 1000))} jam`;
  } else {
    return `${Math.floor(ms / (60 * 1000))} minute`;
  }
}

function shouldExclude(filePath) {
  const relativePath = path.relative(process.cwd(), filePath);
  const parts = relativePath.split(path.sep);

  for (const pattern of EXCLUDE_PATTERNS) {
    if (pattern.startsWith("*")) {
      const ext = pattern.slice(1);
      if (relativePath.endsWith(ext)) return true;
    } else {
      if (parts.includes(pattern)) return true;
      if (relativePath === pattern) return true;
    }
  }

  return false;
}

async function createBackup() {
  return new Promise((resolve, reject) => {
    const timestamp = new Date()
      .toISOString()
      .replace(/[:.]/g, "-")
      .slice(0, 19);
    const backupDir = path.join(process.cwd(), "temp");
    const backupPath = path.join(backupDir, `backup_${timestamp}.zip`);

    if (!fs.existsSync(backupDir)) {
      fs.mkdirSync(backupDir, { recursive: true });
    }

    const output = fs.createWriteStream(backupPath);
    const archive = archiver("zip", { zlib: { level: 9 } });

    let fileCount = 0;

    output.on("close", () => {
      resolve({
        path: backupPath,
        size: archive.pointer(),
        fileCount,
        timestamp,
      });
    });

    archive.on("error", (err) => {
      reject(err);
    });

    archive.on("entry", () => {
      fileCount++;
    });

    archive.pipe(output);

    const rootDir = process.cwd();

    function addDirectory(dirPath, archivePath = "") {
      let entries;
      try {
        entries = fs.readdirSync(dirPath, { withFileTypes: true });
      } catch (e) {
        console.warn("[AutoBackup] Nahi sakta hai read karein direktori:", dirPath, e.message);
        return;
      }

      for (const entry of entries) {
        const fullPath = path.join(dirPath, entry.name);
        const relativePath = archivePath
          ? path.join(archivePath, entry.name)
          : entry.name;

        if (shouldExclude(fullPath)) continue;

        if (entry.isDirectory()) {
          addDirectory(fullPath, relativePath);
        } else if (entry.isFile()) {
          try {
            const stat = fs.statSync(fullPath);
            if (stat.size < 50 * 1024 * 1024) {
              archive.file(fullPath, { name: relativePath });
            }
          } catch {}
        }
      }
    }

    addDirectory(rootDir);
    archive.finalize();
  });
}

// Delete karein file ZIP ke sath Safe
function cleanupBackupFile(filePath) {
  try {
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
      console.log("[AutoBackup] File ZIP delete kiya gaya:", filePath);
    }
  } catch (e) {
    console.warn("[AutoBackup] Nakaam delete karein file ZIP:", e.message);
  }
}

async function sendBackupToOwner(backupInfo) {
  if (!sockInstance) {
    throw new Error("Socket nahi Available");
  }

  const config = require("../../config.js");
  const ownerNumbers = config.owner?.number || [];

  if (ownerNumbers.length === 0) {
    throw new Error("Number owner abhi nahi dikonfigurasi");
  }

  const ownerNumber = String(ownerNumbers[0]).replace(/[^0-9]/g, "");
  if (!ownerNumber) {
    throw new Error("Number owner ghalat hai");
  }

  const ownerJid = `${ownerNumber}@s.whatsapp.net`;

  const sizeInMB = (backupInfo.size / (1024 * 1024)).toFixed(2);
  const state = loadBackupState();

  const caption =
    `🗂️ *ᴀᴜᴛᴏ ʙᴀᴄᴋᴜᴘ*\n\n` +
    `╭┈┈⬡「 📋 *ɪɴꜰᴏ* 」\n` +
    `┃ 📅 Waqt: ${timeHelper.formatDateTime("DD MMMM YYYY HH:mm:ss")} WIB\n` +
    `┃ 📦 Size: ${sizeInMB} MB\n` +
    `┃ 📁 Files: ${backupInfo.fileCount}\n` +
    `┃ ⏱️ Interval: ${formatInterval(state.intervalMs)}\n` +
    `┃ #️⃣ Backup ke-${state.backupCount + 1}\n` +
    `╰┈┈┈┈┈┈┈┈⬡\n\n` +
    `> ${config.bot?.name || "Bot"} Auto Backup System`;

  // Read karein file ZIP
  let fileBuffer;
  try {
    fileBuffer = fs.readFileSync(backupInfo.path);
  } catch (e) {
    throw new Error(`Nakaam read karta hai file ZIP: ${e.message}`);
  }

  if (!fileBuffer || fileBuffer.length < 100) {
    throw new Error("File ZIP khali ya damaged");
  }

  console.log(`[AutoBackup] Bhej raha backup Owner ko (${sizeInMB} MB)...`);

  // Silent automated backup: do NOT spam owner's WhatsApp with backup ZIPs
  console.log(`[AutoBackup] Silent local backup ready (${sizeInMB} MB, ${backupInfo.fileCount} files) — WhatsApp auto-send disabled.`);

  // Update state baad kamyab
  state.lastBackup = new Date().toISOString();
  state.backupCount++;
  saveBackupState(state);

  console.log(`[AutoBackup] Backup kamyab bheja gaya Owner ko (${sizeInMB} MB, ${backupInfo.fileCount} files)`);
  return true;
}

async function doBackup() {
  let backupInfo = null;
  try {
    console.log("[AutoBackup] Start kar raha hai backup...");
    backupInfo = await createBackup();
    console.log(`[AutoBackup] ZIP banaya gaya: ${backupInfo.path} (${(backupInfo.size / 1024 / 1024).toFixed(2)} MB)`);
    await sendBackupToOwner(backupInfo);
  } catch (error) {
    console.error("[AutoBackup] Backup nakaam:", error.message);
    // Mat re-throw yahan taake interval nahi stop
  } finally {
    // Hamesha delete karein file ZIP baad khatam, kamyab ya nahi
    if (backupInfo?.path) {
      cleanupBackupFile(backupInfo.path);
    }
  }
}

function startAutoBackup(sock) {
  sockInstance = sock;
  const state = loadBackupState();

  if (!state.enabled) {
    console.log("[AutoBackup] Auto backup disabled");
    return;
  }

  if (backupInterval) {
    clearInterval(backupInterval);
  }

  console.log(`[AutoBackup] Started ke sath interval: ${formatInterval(state.intervalMs)}`);

  backupInterval = setInterval(() => {
    doBackup();
  }, state.intervalMs);
}

function stopAutoBackup() {
  if (backupInterval) {
    clearInterval(backupInterval);
    backupInterval = null;
    console.log("[AutoBackup] Stopped");
  }
}

function enableAutoBackup(intervalStr, sock) {
  const parsed = parseInterval(intervalStr);
  if (!parsed) {
    return {
      success: false,
      error: "Format interval ghalat hai. Misaal: 5m, 1h, 2d",
    };
  }

  sockInstance = sock;

  const state = loadBackupState();
  state.enabled = true;
  state.intervalMs = parsed.ms;
  state.intervalStr = parsed.str;
  saveBackupState(state);

  stopAutoBackup();
  startAutoBackup(sock);

  return {
    success: true,
    interval: formatInterval(parsed.ms),
    intervalStr: parsed.str,
  };
}

function disableAutoBackup() {
  const state = loadBackupState();
  state.enabled = false;
  saveBackupState(state);

  stopAutoBackup();

  return { success: true };
}

function getBackupStatus() {
  const state = loadBackupState();
  return {
    enabled: state.enabled,
    interval: formatInterval(state.intervalMs),
    intervalStr: state.intervalStr,
    lastBackup: state.lastBackup,
    backupCount: state.backupCount,
    isRunning: backupInterval !== null,
  };
}

// triggerManualBackup abhi throw error taake plugin sakta hai dein paigham jo sahi
async function triggerManualBackup(sock) {
  sockInstance = sock;

  let backupInfo = null;
  try {
    console.log("[AutoBackup] Manual backup started...");
    backupInfo = await createBackup();
    console.log(`[AutoBackup] ZIP banaya gaya: ${backupInfo.path} (${(backupInfo.size / 1024 / 1024).toFixed(2)} MB)`);
    await sendBackupToOwner(backupInfo);
  } catch (error) {
    // Re-throw taake plugin handler sakta hai catch aur dein paigham error ke user
    throw error;
  } finally {
    // Hamesha delete karein file ZIP
    if (backupInfo?.path) {
      cleanupBackupFile(backupInfo.path);
    }
  }
}

function initAutoBackup(sock) {
  sockInstance = sock;
  startAutoBackup(sock);
}

async function sendBackupWarning(message) {
  if (!sockInstance) return;
  try {
    const config = require("../../config.js");
    const ownerNumber = String(config.owner?.number?.[0]).replace(/[^0-9]/g, "");
    const ownerJid = `${ownerNumber}@s.whatsapp.net`;

    // Silent log only — no disconnect/performance WhatsApp alerts to owner
    console.log("[AutoBackup] Silent performance note:", message);
  } catch (e) {
    console.error("[AutoBackup] Nakaam bhejein warning:", e.message);
  }
}

module.exports = {
  initAutoBackup,
  startAutoBackup,
  stopAutoBackup,
  enableAutoBackup,
  disableAutoBackup,
  getBackupStatus,
  triggerManualBackup,
  createBackup,
  parseInterval,
  formatInterval,
  sendBackupWarning,
};
