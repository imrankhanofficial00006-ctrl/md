// cr: Abdul MD
// owner/updatescript — ek file: metadata + code feature (gabungan se engine7/plugins/owner/updatescript.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "updatescript",
  "command": [
    "updatescript",
    "updatebot",
    "updatesc"
  ],
  "category": "owner",
  "desc": "Update script automatic se GitHub ke sath backup data important",
  "usage": ".updatescript",
  "owner": true,
  "group": false,
  "private": false,
  "premium": false,
  "cooldown": 60,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/owner").split('\\').join('/')
module.exports = __hm.plugin("owner/updatescript", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/updatescript.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const fs = __hmDef(require("fs"));
  const path = __hmDef(require("path"));
  const { execSync, exec } = require("child_process");
  
  const pluginConfig = {
      name: 'updatescript',
      alias: ['updatebot', 'updatesc'],
      category: 'owner',
      description: 'Update script automatic se GitHub ke sath backup data important',
      usage: '.updatescript',
      example: '.updatescript',
      isOwner: true,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 60,
      energi: 0,
      isEnabled: true
  }
  
  const REPO_URL = ''
  const BRANCH = 'main'
  
  const PRESERVE_ITEMS = [
      'config.js',
      'db.json',
      'sessions',
      'database',
      '.env',
      'node_modules',
      'tmp'
  ]
  
  function formatSize(bytes) {
      if (bytes < 1024) return bytes + ' B'
      if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB'
      return (bytes / (1024 * 1024)).toFixed(1) + ' MB'
  }
  
  function copyRecursiveSync(src, dest, preserve, relativePath = '') {
      const stats = fs.statSync(src)
  
      if (stats.isDirectory()) {
          if (!fs.existsSync(dest)) fs.mkdirSync(dest, { recursive: true })
          const entries = fs.readdirSync(src)
          let count = 0
  
          for (const entry of entries) {
              const relPath = relativePath ? `${relativePath}/${entry}` : entry
              const shouldPreserve = preserve.some(p => relPath === p || relPath.startsWith(p + '/'))
  
              if (shouldPreserve) continue
  
              count += copyRecursiveSync(
                  path.join(src, entry),
                  path.join(dest, entry),
                  preserve,
                  relPath
              )
          }
          return count
      }
  
      const dir = path.dirname(dest)
      if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true })
      fs.copyFileSync(src, dest)
      return 1
  }
  
  function backupFile(baseDir, backupDir, filePath) {
      const src = path.join(baseDir, filePath)
      const dest = path.join(backupDir, filePath)
  
      if (!fs.existsSync(src)) return false
  
      const stat = fs.statSync(src)
      if (stat.isDirectory()) {
          if (!fs.existsSync(dest)) fs.mkdirSync(dest, { recursive: true })
          const entries = fs.readdirSync(src, { withFileTypes: true })
          for (const entry of entries) {
              backupFile(baseDir, backupDir, path.join(filePath, entry.name))
          }
      } else {
          const dir = path.dirname(dest)
          if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true })
          fs.copyFileSync(src, dest)
      }
      return true
  }
  
  function cleanDir(dirPath) {
      if (fs.existsSync(dirPath)) {
          fs.rmSync(dirPath, { recursive: true, force: true })
      }
  }
  
  async function handler(m, { sock }) {
      const baseDir = process.cwd()
      const tempDir = path.join(baseDir, 'tmp', 'update_clone')
      const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19)
      const backupDir = path.join(baseDir, 'backup', `pre_update_${timestamp}`)
  
      try {
          let hasGit = false
          try {
              execSync('git --version', { stdio: 'pipe' })
              hasGit = true
          } catch {}
  
          if (!hasGit) {
              return m.reply(
                  `❌ *ɢᴀɢᴀʟ*\n\n` +
                  `> Git nahi terinstall server par\n` +
                  `> Install git pehle: \`apt install git\` / \`pkg install git\``
              )
          }
  
          await m.react('⏳')
          await m.reply(
              `🔄 *ᴜᴘᴅᴀᴛᴇ sᴄʀɪᴘᴛ*\n\n` +
              `> Repo: \`LuckyArch/Abdul MD\`\n` +
              `> Branch: \`${BRANCH}\`\n\n` +
              `📦 Step 1/4 — Backup data important...`
          )
  
          if (!fs.existsSync(backupDir)) {
              fs.mkdirSync(backupDir, { recursive: true })
          }
  
          const backedUp = []
          for (const item of PRESERVE_ITEMS) {
              if (item === 'node_modules' || item === 'tmp') continue
              if (backupFile(baseDir, backupDir, item)) {
                  backedUp.push(item)
              }
          }
  
          await m.reply(
              `✅ *ʙᴀᴄᴋᴜᴘ sᴜᴋsᴇs*\n\n` +
              `> ${backedUp.length} item save hota hai\n` +
              `> ${backedUp.map(i => `\`${i}\``).join(', ')}\n\n` +
              `📥 Step 2/4 — Clone repo Latest...`
          )
  
          cleanDir(tempDir)
  
          try {
              execSync(`git clone --depth 1 --branch ${BRANCH} ${REPO_URL} "${tempDir}"`, {
                  stdio: 'pipe',
                  timeout: 120000
              })
          } catch (e) {
              await m.react('❌')
              return m.reply(
                  `❌ *ɢᴀɢᴀʟ ᴄʟᴏɴᴇ*\n\n` +
                  `> ${e.message}\n\n` +
                  `💾 Backup Saved mein: \`backup/pre_update_${timestamp}\``
              )
          }
  
          const gitDir = path.join(tempDir, '.git')
          cleanDir(gitDir)
  
          await m.reply(
              `✅ *ᴄʟᴏɴᴇ sᴜᴋsᴇs*\n\n` +
              `> Script Latest kamyab downloaded\n\n` +
              `📋 Step 3/4 — Copy kar raha hai file naya...`
          )
  
          let copiedCount = 0
          try {
              copiedCount = copyRecursiveSync(tempDir, baseDir, PRESERVE_ITEMS)
          } catch (e) {
              await m.react('❌')
              return m.reply(
                  `❌ *ɢᴀɢᴀʟ ᴄᴏᴘʏ*\n\n` +
                  `> ${e.message}\n\n` +
                  `💾 Backup Saved mein: \`backup/pre_update_${timestamp}\``
              )
          }
  
          cleanDir(tempDir)
  
          await m.reply(
              `✅ *ᴄᴏᴘʏ sᴜᴋsᴇs*\n\n` +
              `> ${copiedCount} file updated\n` +
              `> Data important nahi ditimpa\n\n` +
              `🔧 Step 4/4 — Install dependencies...`
          )
  
          try {
              execSync('npm install --production', {
                  cwd: baseDir,
                  timeout: 300000,
                  stdio: 'pipe'
              })
              await m.reply(`✅ *ɴᴘᴍ ɪɴsᴛᴀʟʟ sᴜᴋsᴇs*`)
          } catch (e) {
              await m.reply(
                  `⚠️ *ɴᴘᴍ ɪɴsᴛᴀʟʟ ɢᴀɢᴀʟ*\n\n` +
                  `> ${e.message?.slice(0, 200)}\n` +
                  `> Run karein \`npm install\` manual`
              )
          }
  
          await m.react('✅')
  
          await sock.sendMessage(m.chat, {
              text:
                  `✅ *ᴜᴘᴅᴀᴛᴇ sᴇʟᴇsᴀɪ!*\n\n` +
                  `╭┈┈⬡「 📊 *ʀɪɴɢᴋᴀsᴀɴ* 」\n` +
                  `┃ 📄 File updated: \`${copiedCount}\`\n` +
                  `┃ 💾 Backup: \`backup/pre_update_${timestamp}\`\n` +
                  `┃ 📦 Repo: \`LuckyArch/Abdul MD\`\n` +
                  `╰┈┈⬡\n\n` +
                  `> Bot hoga restart mein 3 second...\n` +
                  `> Agar maujood hai error, restore se backup`
          }, { quoted: m })
  
          setTimeout(() => {
              process.exit(0)
          }, 3000)
  
      } catch (error) {
          cleanDir(tempDir)
          await m.react('❌')
          return m.reply(
              `❌ *ᴜᴘᴅᴀᴛᴇ ɢᴀɢᴀʟ*\n\n` +
              `> ${error.message}\n\n` +
              `💾 Backup Saved mein: \`backup/pre_update_${timestamp}\``
          )
      }
  }
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
