// cr: Abdul MD
'use strict'
Object.defineProperty(exports, "__esModule", { value: true });
const __hmExports = {};
const { logger } = require("./haimiya-logger.e8.js");
const { getDatabase } = require("./haimiya-database.e8.js");
const INACTIVE_THRESHOLD = 14 * 24 * 60 * 60 * 1000
const PRUNE_INTERVAL = 6 * 60 * 60 * 1000

let prunerTimer = null
let lastRun = null
let lastPrunedUsers = 0
let lastPrunedGroups = 0
let totalRuns = 0
let totalPrunedAllTime = 0

function startDailyPruner() {
    if (prunerTimer) return

    prunerTimer = setInterval(() => {
        try {
            
            const db = getDatabase()
            if (!db || !db.db?.data) return

            const now = Date.now()
            const threshold = now - INACTIVE_THRESHOLD
            let prunedUsers = 0
            let prunedGroups = 0

            const users = db.db.data.users
            if (users && typeof users === 'object') {
                for (const [jid, user] of Object.entries(users)) {
                    const isProtected =
                        user.premium ||
                        user.owner ||
                        user.partner ||
                        user.banned

                    if (!isProtected && user.lastSeen && user.lastSeen < threshold) {
                        delete users[jid]
                        prunedUsers++
                    }
                }
            }

            const groups = db.db.data.groups
            if (groups && typeof groups === 'object') {
                for (const [jid, group] of Object.entries(groups)) {
                    if (group.lastActivity && group.lastActivity < threshold) {
                        delete groups[jid]
                        prunedGroups++
                    }
                }
            }

            if (prunedUsers > 0 || prunedGroups > 0) {
                db.save()
                logger.system('pruner', `removed ${prunedUsers} users, ${prunedGroups} groups (>${INACTIVE_THRESHOLD / 86400000}d band hai)`)
            }

            lastRun = now
            lastPrunedUsers = prunedUsers
            lastPrunedGroups = prunedGroups
            totalRuns++
            totalPrunedAllTime += prunedUsers + prunedGroups
        } catch (error) {
            logger.error('pruner', error.message)
        }
    }, PRUNE_INTERVAL)

    if (prunerTimer.unref) prunerTimer.unref()
    logger.success('pruner', `auto-prune >${INACTIVE_THRESHOLD / 86400000}d band hai, every ${PRUNE_INTERVAL / 3600000}h`)
}

function stopDailyPruner() {
    if (prunerTimer) {
        clearInterval(prunerTimer)
        prunerTimer = null
    }
}

function getPrunerStats() {
    return {
        lastRun,
        lastPrunedUsers,
        lastPrunedGroups,
        totalRuns,
        totalPrunedAllTime,
        intervalMs: PRUNE_INTERVAL,
        thresholdMs: INACTIVE_THRESHOLD,
        active: prunerTimer !== null,
    }
}


Object.defineProperty(__hmExports, "startDailyPruner", { enumerable: true, get: () => startDailyPruner });
Object.defineProperty(__hmExports, "stopDailyPruner", { enumerable: true, get: () => stopDailyPruner });
Object.defineProperty(__hmExports, "getPrunerStats", { enumerable: true, get: () => getPrunerStats });
Object.defineProperties(exports, Object.getOwnPropertyDescriptors(__hmExports));
