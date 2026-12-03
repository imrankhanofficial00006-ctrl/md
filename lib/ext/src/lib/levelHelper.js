// cr: Abdul MD
const config = require("../../config.js")

function calculateLevel(exp) {
    return Math.floor(exp / 20000) + 1
}

function expForLevel(level) {
    return (level - 1) * 20000
}

function getRole(level) {
    if (level >= 100) return '🐉 Mythic'
    if (level >= 80) return '⚔️ Legend'
    if (level >= 60) return '💜 Epic'
    if (level >= 40) return '💪 Grandmaster'
    if (level >= 20) return '🎖️ Master'
    if (level >= 10) return '⭐ Elite'
    return '🛡️ Warrior'
}

// targetJid: JID user jo level- up (default m.sender agar nahi filled)
async function checkAndNotifyLevelUp(sock, m, db, user, oldExp, newExp, targetJid) {
        const { createCanvas, loadImage, GlobalFonts } = require('@napi-rs/canvas');

        // Fallback ke m.sender agar targetJid nahi filled (kompatibel ke sath caller purana)
        const resolvedJid = targetJid || m.sender

        /**
 * Function banane ke liye Image Level Up bertema Anime
 * @param {Object} data - Data user
 * @param {string} data.name - Name user
 * @param {number} data.level - Level naya jo dicapai
 * @param {number} data.currentXp - XP is waqt
 * @param {number} data.requiredXp - Total XP jo needed
 * @param {string} data.avatarUrl - URL Profile Photo user
 * @param {string} data.backgroundUrl - URL Image background anime
 */
        async function generateLevelUpCard(data) {
          const width = 800;
          const height = 280;
          const canvas = createCanvas(width, height);
          const ctx = canvas.getContext('2d');
          ctx.save();
          ctx.beginPath();
          ctx.roundRect(10, 10, width - 20, height - 20, 30);
          ctx.clip();
          try {
            const background = await loadImage(data.backgroundUrl || 'https://images.wallpapersden.com/image/download/anime-night-sky-scenery_bWlsZ26UmZqaraWkpJRmbmdlrWZnZWU.jpg');
            const ratio = Math.max(width / background.width, height / background.height);
            const x = (width - background.width * ratio) / 2;
            const y = (height - background.height * ratio) / 2;
            ctx.drawImage(background, x, y, background.width * ratio, background.height * ratio);
          } catch (err) {
            ctx.fillStyle = '#1e1e2f';
            ctx.fillRect(0, 0, width, height);
          }
          ctx.fillStyle = 'rgba(0, 0, 0, 0.6)';
          ctx.fillRect(0, 0, width, height);
          ctx.restore();
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
          ctx.lineWidth = 2;
          ctx.strokeRect(10, 10, width - 20, height - 20);
          try {
            const avatar = await loadImage(data.avatarUrl).catch(() => null);
            if (avatar) {
              ctx.shadowColor = '#00f2ff';
              ctx.shadowBlur = 20;
              ctx.save();
              ctx.beginPath();
              ctx.arc(120, height / 2, 85, 0, Math.PI * 2);
              ctx.clip();
              ctx.drawImage(avatar, 35, height / 2 - 85, 170, 170);
              ctx.restore();
              ctx.shadowBlur = 0;
              ctx.strokeStyle = '#00f2ff';
              ctx.lineWidth = 4;
              ctx.beginPath();
              ctx.arc(120, height / 2, 85, 0, Math.PI * 2);
              ctx.stroke();
            }
          } catch (e) {}
          ctx.shadowColor = 'rgba(0, 0, 0, 0.8)';
          ctx.shadowBlur = 5;
          ctx.fillStyle = '#ffffff';
          ctx.font = 'bold 40px sans-serif';
          ctx.fillText('LEVEL UP!', 230, 85);
          ctx.fillStyle = '#00f2ff';
          ctx.font = 'italic 25px sans-serif';
          ctx.fillText(`Congratulations, ${data.name}!`, 230, 125);
          ctx.textAlign = 'right';
          ctx.fillStyle = '#ffffff';
          ctx.font = 'italic bold 90px sans-serif';
          ctx.fillText(`${data.level}`, width - 50, 120);
          ctx.font = 'bold 20px sans-serif';
          ctx.fillText('LEVEL', width - 55, 45);
          ctx.textAlign = 'left';
          const barX = 230;
          const barY = 185;
          const barWidth = 520;
          const barHeight = 30;
          const progress = Math.min(data.currentXp / data.requiredXp, 1);
          ctx.fillStyle = 'rgba(255, 255, 255, 0.1)';
          ctx.beginPath();
          ctx.roundRect(barX, barY, barWidth, barHeight, 15);
          ctx.fill();
          const barGrad = ctx.createLinearGradient(barX, 0, barX + barWidth, 0);
          barGrad.addColorStop(0, '#ff00cc');
          barGrad.addColorStop(1, '#3333ff');
          ctx.fillStyle = barGrad;
          ctx.beginPath();
          ctx.roundRect(barX, barY, barWidth * progress, barHeight, 15);
          ctx.fill();
          ctx.fillStyle = '#ffffff';
          ctx.font = 'bold 16px sans-serif';
          const xpInfo = `${data.currentXp.toLocaleString()} / ${data.requiredXp.toLocaleString()} XP`;
          ctx.fillText(xpInfo, barX + 15, barY + 21);
          ctx.fillStyle = 'rgba(255, 255, 255, 0.4)';
          ctx.font = '12px sans-serif';
          ctx.fillText(config.bot.name, 230, 245);
          return canvas.toBuffer('image/png');
        }

    const oldLevel = calculateLevel(oldExp)
    const newLevel = calculateLevel(newExp)

    if (newLevel > oldLevel) {
        user.rpg.level = newLevel
        user.rpg.maxHealth = 100 + (newLevel - 1) * 10
        user.rpg.maxMana = 100 + (newLevel - 1) * 5
        user.rpg.maxStamina = 100 + (newLevel - 1) * 5
        user.rpg.health = user.rpg.maxHealth
        user.rpg.mana = user.rpg.maxMana
        user.rpg.stamina = user.rpg.maxStamina

        db.save()

        if (user.settings?.levelupNotif === false) {
            return { leveledUp: true, notified: false, oldLevel, newLevel }
        }

        const role = getRole(newLevel)
        const botName = config.bot?.name || 'Abdul MD'
        const saluranId = config.saluran?.id || 'https://whatsapp.com/channel/0029Vb7JOvhEwEjnQgO8Ui3d'
        const saluranName = config.saluran?.name || botName

        let ppBuffer = null
        try {
            // FIX: istemal karein resolvedJid nahi hai m.sender
            ppBuffer = await sock.profilePictureUrl(resolvedJid, 'image')
        } catch {}

        // FIX: istemal karein resolvedJid nahi hai m.sender
        const txt = `🎊 *MUBARAK @${resolvedJid.split('@')[0]}!*

Level aap badh gaya ${newLevel - oldLevel}
🥗 Level aap abhi *${newLevel}*

Abhi aap maujood hai mein rank *${role}*

Chahte hain check karein detail level? type karein _${m.prefix}level_

Aksar seringlah berinteraksi ke sath bot agar level aap badh gaya!`

        // FIX: istemal karein resolvedJid nahi hai m.sender
        const contextInfo = {
            mentionedJid: [resolvedJid],
            forwardingScore: 999,
            isForwarded: true,
        }

        const fakeQuoted = {
            key: {
                fromMe: false,
                participant: '0@s.whatsapp.net',
                remoteJid: 'status@broadcast'
            },
            message: {
                contactMessage: {
                    displayName: `✅ ${botName}`,
                    vcard: `BEGIN:VCARD\nVERSION:3.0\nFN:${botName}\nORG:Verified Bot\nEND:VCARD`
                }
            }
        }

        // FIX: name istemal karein user.name ya fallback se resolvedJid, nahi hai m.pushName
        await sock.sendMedia(m.chat, await generateLevelUpCard({
            name: user.name || m.pushName || resolvedJid.split('@')[0],
            level: newLevel,
            currentXp: newExp,
            requiredXp: expForLevel(newLevel),
            avatarUrl: ppBuffer || `https://ui-avatars.com/api/?name=${resolvedJid.split('@')[0]}&background=00f2ff&color=fff&size=256`,
            backgroundUrl: 'https://images.wallpapersden.com/image/download/anime-night-sky-scenery_bWlsZ26UmZqaraWkpJRmbmdlrWZnZWU.jpg'
        }), txt, m, {
            type: 'image',
            contextInfo
        })

        return { leveledUp: true, notified: true, oldLevel, newLevel }
    }

    return { leveledUp: false, notified: false, oldLevel, newLevel: oldLevel }
}

// targetJid: JID user jo chahte hain added exp- (default m.sender)
async function addExpWithLevelCheck(sock, m, db, user, expAmount, targetJid) {
    if (!user) return { leveledUp: false, notified: false, oldLevel: 1, newLevel: 1 }
    if (!user.rpg) user.rpg = {}

    // FIX: fallback ke m.sender agar targetJid nahi filled (kompatibel caller purana)
    const resolvedJid = targetJid || m.sender

    const oldExp = user.exp || 0
    // FIX: updateExp istemal karein resolvedJid nahi hai m.sender
    const newExp = db.updateExp(resolvedJid, expAmount)
    user.exp = newExp

    // FIX: pass resolvedJid ke checkAndNotifyLevelUp
    const result = await checkAndNotifyLevelUp(sock, m, db, user, oldExp, newExp, resolvedJid)

    // FIX: setUser istemal karein resolvedJid nahi hai m.sender
    db.setUser(resolvedJid, { rpg: user.rpg })

    return result
}

module.exports = {
    calculateLevel,
    expForLevel,
    getRole,
    checkAndNotifyLevelUp,
    addExpWithLevelCheck
}