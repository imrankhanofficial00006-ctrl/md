// cr: Abdul MD
const { getDatabase } = require("../../../src/lib/database.js")
const { addExpWithLevelCheck } = require("../../../src/lib/levelHelper.js")
const { getRpgContextInfo } = require("../../../src/lib/contextHelper.js")

// ============================================================
// idol.js — Abdul MD Idol Career layer (v2)
// Numpang mein System RPG jo ho chuka maujood hai (Coins, exp, level, Stamina),
// Nahi banayein currency/level naya. Sab progress idol save hota hai
// Separate mein user.rpg.idol taake nahi bentrok ke sath plugin doosra.
// Sab feature naya installed ke taur par SUBCOMMAND se .idolku
// (nahi hai command top-level naya) taake nahi nambah alias/command
// jo sakta hai tabrakan ke sath 58 file rpg/ aur plugin clan/+game/ doosra.
//
// Note IMPORTANT (tolong checked manual pehle deploy):
// - Feature "Idol Group" & "Global Ranking" zaroorat hai Access ke Sab user
// database mein. Code ye istemal karein fallback defensif (getAllUsers()) jo
// nyoba kuch pattern General (db.getAllUsers(), db.data.users ke taur par
// object ya array). Agar db aap ke paas hai method Official banayein list
// sab user, badlein fill karein getAllUsers() taake makai wo seedha —
// taake nahi ghalat asumsi Question structure internal db aap.
// - Data group save hota hai mein db.data.idolGroups (banaya gaya automatic agar
// abhi nahi maujood hai). Agar `db.data` nahi hai object normal (Example db aap nahi
//   expose `.data`), part group/top zaroorat hai disesuaikan.
// ============================================================

const pluginConfig = {
    name: 'idolku',
    alias: ['oshi', 'panggung', 'karirai'],
    category: 'rpg',
    description: 'Karir idol ala Abdul MD — stage, rank, showdown, aur baqi',
    usage: '.idolku <profile/stage/rank/showdown/madad>',
    example: '.idolku stage school',
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 3,
    energi: 0,
    isEnabled: true
}

// ============================================================
// MASTER DATA
// ============================================================

const TIERS = [
    { name: 'Trainee', min: 0, emoji: '🌱' },
    { name: 'Rookie Idol', min: 500, emoji: '🎤' },
    { name: 'Rising Star', min: 2000, emoji: '✨' },
    { name: 'Top Idol', min: 10000, emoji: '👑' },
    { name: 'Living Legend', min: 50000, emoji: '🌟' }
]

// Concert Tour — beragam Location manggung, Requirement tier & Reward farq-farq
const STAGES = {
    school: {
        label: 'School Festival', emoji: '🏫', tierMin: 'Trainee', stamina: 15,
        fans: [30, 90], koin: [100, 300], exp: [20, 50], rareChance: 0.05
    },
    mall: {
        label: 'Mall Event', emoji: '🏢', tierMin: 'Rookie Idol', stamina: 25,
        fans: [80, 180], koin: [250, 550], exp: [40, 80], rareChance: 0.08
    },
    city: {
        label: 'City Festival', emoji: '🎪', tierMin: 'Rising Star', stamina: 35,
        fans: [180, 380], koin: [500, 1000], exp: [70, 130], rareChance: 0.12
    },
    dome: {
        label: 'Dome Concert', emoji: '🏟', tierMin: 'Top Idol', stamina: 50,
        fans: [400, 800], koin: [1200, 2400], exp: [150, 260], rareChance: 0.16
    },
    worldtour: {
        label: 'World Tour', emoji: '🌍', tierMin: 'Living Legend', stamina: 70,
        fans: [900, 1800], koin: [2800, 5200], exp: [300, 500], rareChance: 0.22
    }
}
const STAGE_ORDER = ['school', 'mall', 'city', 'dome', 'worldtour']

// Random Event — dirol baad stage/audition/tv/photo khatam
const RANDOM_EVENTS = [
    {
        id: 'viral', label: '🎉 Viral', weight: 8,
        text: 'Konsermu viral di internet!',
        apply: (r) => { r.fansGain = Math.round(r.fansGain * 2.2) + 800 }
    },
    {
        id: 'sponsor', label: '💰 Sponsor', weight: 8,
        text: 'Ek Company chahte hain working sama.',
        apply: (r) => { r.koinGain += 3000 }
    },
    {
        id: 'sakit', label: '😷 Sick', weight: 10,
        text: 'Suaramu ho raha kam fit.',
        apply: (r) => { r.fansGain = Math.round(r.fansGain * 0.8) }
    },
    {
        id: 'hujan', label: '🌧 Rain', weight: 10,
        text: 'Viewer ghar wapas zyada tez.',
        apply: (r) => { r.fansGain = Math.round(r.fansGain * 0.6); r.koinGain = Math.round(r.koinGain * 0.6) }
    },
    {
        id: 'fanproject', label: '💖 Fan Project', weight: 8,
        text: 'Fans bana raha project surprise banayein aap!',
        apply: (r, user) => { r.fansGain += 500; user.rpg.stamina = Math.min(100, user.rpg.stamina + 10) }
    },
    {
        id: 'none', label: null, weight: 56,
        text: null,
        apply: () => {}
    }
]

// Gana Collection
const SONGS = {
    starlight: { name: 'Star Light', bonusPerStar: 4 },
    ainomelody: { name: 'Ai no Melody', bonusPerStar: 4 },
    dreamsky: { name: 'Dream Sky', bonusPerStar: 4 }
}

// Costume / Idol Shop
const COSTUMES = {
    school_uniform: { name: '🌸 School Uniform', price: 2000, bonusType: 'fans', bonusPercent: 10 },
    princess_dress: { name: '👑 Princess Dress', price: 8000, bonusType: 'performance', bonusPercent: 15 },
    galaxy_idol: { name: '✨ Galaxy Idol', price: 25000, bonusType: 'all', bonusPercent: 10 }
}

// Oshi System — buff chota, selected bohot (sakta hai badlein kab sirf)
const OSHI_LIST = {
    ai: { name: 'Ai', buff: 'fans', percent: 8 },
    ruby: { name: 'Ruby', buff: 'exp', percent: 8 },
    kana: { name: 'Kana', buff: 'performance', percent: 8 },
    akane: { name: 'Akane', buff: 'showdown', percent: 8 }
}

// Gacha
const GACHA_COST = 5000
const GACHA_POOL = [
    { rarity: 'Common', chance: 45, reward: () => ({ type: 'koin', amount: 800, label: '800 Coins' }) },
    { rarity: 'Rare', chance: 30, reward: () => ({ type: 'costume', id: 'school_uniform', label: COSTUMES.school_uniform.name }) },
    { rarity: 'Epic', chance: 17, reward: () => ({ type: 'costume', id: 'princess_dress', label: COSTUMES.princess_dress.name }) },
    { rarity: 'Legendary', chance: 6, reward: () => ({ type: 'costume', id: 'galaxy_idol', label: COSTUMES.galaxy_idol.name }) },
    { rarity: 'Mythic', chance: 2, reward: () => ({ type: 'title', label: 'Legendary Performer (title)' }) }
]

// Achievements
const ACHIEVEMENTS = [
    { id: 'first_stage', label: '🎖 First Stage', desc: 'Main Concert pehla.', cond: (u) => u.rpg.idol.totalStages >= 1, fans: 50, koin: 500 },
    { id: 'rising_idol', label: '🎖 Rising Idol', desc: '5.000 Fans.', cond: (u) => u.rpg.idol.fans >= 5000, fans: 200, koin: 1000 },
    { id: 'super_idol', label: '🎖 Super Idol', desc: '50.000 Fans.', cond: (u) => u.rpg.idol.fans >= 50000, fans: 1000, koin: 5000 },
    { id: 'performer', label: '🎖 Performer', desc: '100 baar Concert.', cond: (u) => u.rpg.idol.totalStages >= 100, fans: 500, koin: 3000 },
    { id: 'champion', label: '🎖 Champion', desc: 'Jeet gaye showdown 50 kali.', cond: (u) => u.rpg.idol.showdownWins >= 50, fans: 800, koin: 4000 }
]

// Daily Mission pool
const DAILY_MISSION_POOL = [
    { id: 'stage3', label: 'Manggung 3 kali', type: 'stage', target: 3, rewardText: '500 Fans', apply: (u) => { u.rpg.idol.fans += 500 } },
    { id: 'showdown_win1', label: 'Jeet gaye showdown', type: 'showdown_win', target: 1, rewardText: '3000 Coins', apply: (u, db, jid) => { db.updateKoin(jid, 3000) } },
    { id: 'audition2', label: 'Audisi 2 kali', type: 'audition', target: 2, rewardText: '100 EXP', apply: null } // exp given ke zariye addExpWithLevelCheck mein caller
]

// ============================================================
// HELPERS
// ============================================================

function getTier(fans) {
    let current = TIERS[0]
    for (const t of TIERS) if (fans >= t.min) current = t
    return current
}
function getTierIndex(tierName) { return TIERS.findIndex(t => t.name === tierName) }
function getNextTier(fans) { return TIERS.find(t => t.min > fans) || null }

function rand(min, max) { return Math.floor(Math.random() * (max - min + 1)) + min }
function todayStr() {
    const d = new Date()
    return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`
}

function ensureIdol(user) {
    if (!user.rpg) user.rpg = {}
    if (user.rpg.stamina === undefined) user.rpg.stamina = 100
    if (!user.rpg.idol) user.rpg.idol = {}
    const idol = user.rpg.idol
    if (idol.fans === undefined) idol.fans = 0
    if (idol.loyalty === undefined) idol.loyalty = 50
    if (!idol.songsOwned) idol.songsOwned = {}       // { starlight: { stars: 1 } }
    if (!idol.costumesOwned) idol.costumesOwned = [] // ids
    if (idol.costumeWorn === undefined) idol.costumeWorn = null
    if (idol.oshi === undefined) idol.oshi = null
    if (!idol.stats) idol.stats = { vocal: 0, dance: 0, performance: 0, charm: 0 }
    if (!idol.achievements) idol.achievements = []
    if (idol.totalStages === undefined) idol.totalStages = 0
    if (idol.showdownWins === undefined) idol.showdownWins = 0
    if (idol.showdownLosses === undefined) idol.showdownLosses = 0
    if (!idol.dailyMission) idol.dailyMission = null
    if (idol.groupName === undefined) idol.groupName = null
    return user
}

function getAllUsers(db) {
    try {
        let raw = null
        if (typeof db.getAllUsers === 'function') raw = db.getAllUsers()
        else if (db.data && db.data.users) raw = db.data.users
        if (!raw) return null
        return Array.isArray(raw) ? raw : Object.values(raw)
    } catch (e) { /* fall through */ }
    return null // null = nahi sakta hai diakses
}

// Data group save hota hai ke zariye db.setting() (persisted ke settings.json, ho chuka
// automatic kena markDirty har baar mein-set repeat) taake waqai Saved
// aur nahi missing pas bot restart.
function getGroupStore(db) {
    if (typeof db.setting !== 'function') return null
    let store = db.setting('idolGroups')
    if (!store || typeof store !== 'object') {
        store = {}
        db.setting('idolGroups', store)
    }
    return store
}
function persistGroupStore(db, store) {
    db.setting('idolGroups', store)
}

// Bonus fans se gana ter-favorit (sab se zyada istemal hota hai) jo dimiliki
function songBonusPercent(idol) {
    let best = 0
    for (const id in idol.songsOwned) {
        const stars = idol.songsOwned[id].stars || 1
        const bonus = stars * (SONGS[id]?.bonusPerStar || 0)
        if (bonus > best) best = bonus
    }
    return best
}

function costumeBonus(idol, type) {
    if (!idol.costumeWorn) return 0
    const c = COSTUMES[idol.costumeWorn]
    if (!c) return 0
    if (c.bonusType === 'all' || c.bonusType === type) return c.bonusPercent
    return 0
}

function oshiBonus(idol, type) {
    if (!idol.oshi) return 0
    const o = OSHI_LIST[idol.oshi]
    if (!o) return 0
    return o.buff === type ? o.percent : 0
}

function applyLoyaltyMultiplier(value, loyalty) {
    // loyalty 0-100, 50 = netral. har 10 Points upar 50 = +2% reward, neeche = -2%
    const diff = (loyalty - 50) / 10
    return Math.round(value * (1 + diff * 0.02))
}

function rollRandomEvent() {
    const total = RANDOM_EVENTS.reduce((s, e) => s + e.weight, 0)
    let r = Math.random() * total
    for (const ev of RANDOM_EVENTS) {
        if (r < ev.weight) return ev
        r -= ev.weight
    }
    return RANDOM_EVENTS[RANDOM_EVENTS.length - 1]
}

// Terapkan sab bonus (gana, costume, oshi, loyalty) ke nateeja raw
function finalizeReward(user, rawFans, rawKoin, rawExp, activityType) {
    const idol = user.rpg.idol
    let fansGain = rawFans
    let koinGain = rawKoin
    let expGain = rawExp

    const bonusPct = songBonusPercent(idol) + costumeBonus(idol, 'fans') + oshiBonus(idol, 'fans')
    fansGain = Math.round(fansGain * (1 + bonusPct / 100))

    const expBonusPct = oshiBonus(idol, 'exp')
    expGain = Math.round(expGain * (1 + expBonusPct / 100))

    fansGain = applyLoyaltyMultiplier(fansGain, idol.loyalty)
    koinGain = applyLoyaltyMultiplier(koinGain, idol.loyalty)

    const result = { fansGain, koinGain, expGain, eventText: null }

    const ev = rollRandomEvent()
    if (ev.id !== 'none') {
        ev.apply(result, user)
        result.eventText = `${ev.label}\n${ev.text}`
    }

    // stat up dikit ke mutabiq Activity
    if (activityType === 'stage') idol.stats.performance += 1
    if (activityType === 'audition') idol.stats.vocal += 1
    if (activityType === 'tv') idol.stats.charm += 1
    if (activityType === 'photo') idol.stats.dance += 1

    return result
}

function checkAchievements(user) {
    const idol = user.rpg.idol
    const unlocked = []
    for (const ach of ACHIEVEMENTS) {
        if (!idol.achievements.includes(ach.id) && ach.cond(user)) {
            idol.achievements.push(ach.id)
            idol.fans += ach.fans
            unlocked.push(ach)
        }
    }
    return unlocked
}

function adjustLoyalty(idol, delta) {
    idol.loyalty = Math.max(0, Math.min(100, idol.loyalty + delta))
}

function ensureDailyMission(user) {
    const idol = user.rpg.idol
    const today = todayStr()
    if (!idol.dailyMission || idol.dailyMission.date !== today) {
        const pick = DAILY_MISSION_POOL[rand(0, DAILY_MISSION_POOL.length - 1)]
        idol.dailyMission = { date: today, id: pick.id, progress: 0, claimed: false }
    }
    return idol.dailyMission
}

function bumpMissionProgress(user, type) {
    const idol = user.rpg.idol
    const dm = ensureDailyMission(user)
    const def = DAILY_MISSION_POOL.find(m => m.id === dm.id)
    if (def && def.type === type && !dm.claimed) {
        dm.progress += 1
    }
}

function achievementText(list) {
    if (!list.length) return ''
    return `\n\n🏅 *ᴀᴄʜɪᴇᴠᴇᴍᴇɴᴛ ᴜɴʟᴏᴄᴋ!*\n` + list.map(a => `${a.label} — ${a.desc} (+${a.fans} fans, +${a.koin} koin)`).join('\n')
}

// ============================================================
// HANDLER
// ============================================================

async function handler(m, { sock }) {
    const db = getDatabase()
    let user = db.getUser(m.sender) || db.setUser(m.sender)
    user = ensureIdol(user)
    const idol = user.rpg.idol

    const args = m.args || []
    const sub = (args[0] || 'profile').toLowerCase()

    switch (sub) {
        case 'profile':
        case 'p': {
            const tier = getTier(idol.fans)
            const next = getNextTier(idol.fans)
            let txt = `🎙️ *Abdul MD ᴀɪ ⋆ ɪᴅᴏʟ ᴘʀᴏғɪʟᴇ*\n\n`
            txt += `╭┈┈⬡「 ${tier.emoji} *${tier.name.toUpperCase()}* 」\n`
            txt += `┃ 👤 ${user.name || m.pushName || 'Unknown'}\n`
            txt += `┃ 💫 Fans: *${idol.fans.toLocaleString()}*\n`
            txt += `┃ 💖 Loyalty: *${idol.loyalty}%*\n`
            txt += `┃ 📈 Level: *${user.rpg.level || 1}*\n`
            txt += `┃ ⚡ Stamina: *${user.rpg.stamina}/100*\n`
            txt += `┃ 💰 Coins: *${(user.koin || 0).toLocaleString()}*\n`
            txt += `┃ 👗 Costume: *${idol.costumeWorn ? COSTUMES[idol.costumeWorn].name : '-'}*\n`
            txt += `┃ ⭐ Oshi: *${idol.oshi ? OSHI_LIST[idol.oshi].name : '-'}*\n`
            txt += `┃ 👥 Group: *${idol.groupName || '-'}*\n`
            txt += `┃ 🎤 Vocal ${idol.stats.vocal} 💃 Dance ${idol.stats.dance} ✨ Perf ${idol.stats.performance} 😊 Charm ${idol.stats.charm}\n`
            if (next) {
                txt += `┃ 🎯 Ki taraf ${next.emoji} ${next.name}: *${(next.min - idol.fans).toLocaleString()}* fans dobara\n`
            } else {
                txt += `┃ 🏆 Tier Highest Achieved!\n`
            }
            txt += `╰┈┈┈┈┈┈┈┈⬡\n\n`
            txt += `> Type karein \`${m.prefix}idolku madad\` banayein dekhein sab command!`
            return m.reply(txt, { contextInfo: getRpgContextInfo('🎤 Abdul MD Idol', 'Career profile') })
        }

        case 'stage':
        case 'manggung': {
            const stageKey = (args[1] || 'school').toLowerCase()
            const stage = STAGES[stageKey]
            if (!stage) {
                return m.reply(`❌ Location nahi mila. Options: ${STAGE_ORDER.join(', ')}\n> Misaal: ${m.prefix}idolku stage mall`)
            }
            const myTierIdx = getTierIndex(getTier(idol.fans).name)
            const reqTierIdx = getTierIndex(stage.tierMin)
            if (myTierIdx < reqTierIdx) {
                return m.reply(`🔒 *ᴛɪᴇʀ ʙᴇʟᴜᴍ ᴄᴜᴋᴜᴘ*\n\n> ${stage.emoji} ${stage.label} zaroorat hai tier Min *${stage.tierMin}*.\n> Tier aap abhi: *${getTier(idol.fans).name}*`)
            }
            if (user.rpg.stamina < stage.stamina) {
                return m.reply(`⚡ *sᴛᴀᴍɪɴᴀ ʜᴀʙɪs*\n\n> Zaroorat hai ${stage.stamina} Stamina banayein manggung mein ${stage.label}.\n> Stamina aap: ${user.rpg.stamina}\n> Rest pehle ya~ (\`.meditation\`)`)
            }

            user.rpg.stamina -= stage.stamina
            await m.reply(`🎤 *sᴇᴅᴀɴɢ ᴍᴀɴɢɢᴜɴɢ ᴅɪ ${stage.label.toUpperCase()}...*`)
            await new Promise(r => setTimeout(r, 2000))

            const rawFans = rand(...stage.fans)
            const rawKoin = rand(...stage.koin)
            const rawExp = rand(...stage.exp)
            const result = finalizeReward(user, rawFans, rawKoin, rawExp, 'stage')

            idol.fans += result.fansGain
            idol.totalStages += 1
            if (result.fansGain > 0) adjustLoyalty(idol, 1)
            if (result.koinGain > 0) db.updateKoin(m.sender, result.koinGain)
            await addExpWithLevelCheck(sock, m, db, user, result.expGain)
            bumpMissionProgress(user, 'stage')
            const unlocked = checkAchievements(user)

            db.setUser(m.sender, { rpg: user.rpg })
            db.save()

            const lines = [
                'Wah, penonton hari ini rame banget! Terima kasih udah semangat~ ✨',
                'Panggung aaj terasa spesial. Aap sab jo banayein ye tamam berarti!',
                'Fyuh, thak gaya lekin puas! Ye tamam berkat Support aap sab~',
                'Sedikit demi sedikit, kita naik panggung yang lebih besar ya!'
            ]
            const quote = lines[rand(0, lines.length - 1)]

            let txt = `${stage.emoji} *${stage.label.toUpperCase()} ꜱᴇʟᴇꜱᴀɪ*\n\n`
            txt += `╭┈┈⬡「 💫 *ʜᴀsɪʟ* 」\n`
            txt += `┃ 💫 Fans: *+${result.fansGain}*\n`
            txt += `┃ 💰 Coins: *+${result.koinGain}*\n`
            txt += `┃ 🚄 Exp: *+${result.expGain}*\n`
            txt += `┃ ⚡ Stamina: *-${stage.stamina}*\n`
            txt += `╰┈┈┈┈┈┈┈┈⬡`
            if (result.eventText) txt += `\n\n📰 *ɪᴅᴏʟ ɴᴇᴡs*\n${result.eventText}`
            txt += `\n\n💬 _"${quote}"_\n> — Abdul MD`
            txt += achievementText(unlocked)
            return m.reply(txt, { contextInfo: getRpgContextInfo('🎤 Abdul MD Idol', 'Stage result') })
        }

        case 'audition':
        case 'audisi': {
            const staminaCost = 40
            if (user.rpg.stamina < staminaCost) {
                return m.reply(`⚡ *sᴛᴀᴍɪɴᴀ ʜᴀʙɪs*\n\n> Zaroorat hai ${staminaCost} Stamina banayein audisi.\n> Stamina aap: ${user.rpg.stamina}\n> Rest pehle ya~ (\`.meditation\`)`)
            }
            user.rpg.stamina -= staminaCost
            await m.reply('🎬 *sᴇᴅᴀɴɢ ᴀᴜᴅɪsɪ...*')
            await new Promise(r => setTimeout(r, 2000))

            const roll = Math.random() * 100
            let tag, rawFans, rawKoin, rawExp
            if (roll <= 10) { tag = 'jackpot'; rawFans = rand(300, 700); rawKoin = rand(1000, 2500); rawExp = rand(100, 250) }
            else if (roll <= 60) { tag = 'pass'; rawFans = rand(100, 250); rawKoin = rand(300, 900); rawExp = rand(50, 130) }
            else { tag = 'fail'; rawFans = rand(0, 20); rawKoin = 0; rawExp = rand(10, 30) }

            const result = finalizeReward(user, rawFans, rawKoin, rawExp, 'audition')
            idol.fans += result.fansGain
            if (result.koinGain > 0) db.updateKoin(m.sender, result.koinGain)
            await addExpWithLevelCheck(sock, m, db, user, result.expGain)
            bumpMissionProgress(user, 'audition')
            const unlocked = checkAchievements(user)

            db.setUser(m.sender, { rpg: user.rpg })
            db.save()

            const messages = {
                jackpot: '🌟 *TALENT SCOUT TERKESAN!* Ye chance bada ke liye aap!',
                pass: '✅ *LOLOS AUDISI!* Work accha, lagatar growing ya~',
                fail: '😢 Abhi nahi rezeki is baar... lekin mat Surrender, dobara try karein doosra Time!'
            }

            let txt = `🎬 *ᴀᴜᴅɪsɪ sᴇʟᴇsᴀɪ*\n\n${messages[tag]}\n\n`
            txt += `╭┈┈⬡「 💫 *ʜᴀsɪʟ* 」\n`
            txt += `┃ 💫 Fans: *+${result.fansGain}*\n`
            txt += `┃ 💰 Coins: *+${result.koinGain}*\n`
            txt += `┃ 🚄 Exp: *+${result.expGain}*\n`
            txt += `┃ ⚡ Stamina: *-${staminaCost}*\n`
            txt += `╰┈┈┈┈┈┈┈┈⬡`
            if (result.eventText) txt += `\n\n📰 *ɪᴅᴏʟ ɴᴇᴡs*\n${result.eventText}`
            txt += achievementText(unlocked)
            return m.reply(txt, { contextInfo: getRpgContextInfo('🎬 Idol Audition', 'Audition result') })
        }

        case 'tv': {
            const staminaCost = 20
            if (user.rpg.stamina < staminaCost) {
                return m.reply(`⚡ Zaroorat hai ${staminaCost} Stamina banayein syuting TV. Stamina aap: ${user.rpg.stamina}`)
            }
            user.rpg.stamina -= staminaCost
            const shows = ['Talk Show', 'Variety Show', 'Music Show', 'Radio']
            const show = shows[rand(0, shows.length - 1)]
            const rawFans = rand(60, 250)
            const rawKoin = rand(150, 500)
            const rawExp = rand(30, 70)
            const result = finalizeReward(user, rawFans, rawKoin, rawExp, 'tv')
            idol.fans += result.fansGain
            if (result.koinGain > 0) db.updateKoin(m.sender, result.koinGain)
            await addExpWithLevelCheck(sock, m, db, user, result.expGain)
            const unlocked = checkAchievements(user)
            db.setUser(m.sender, { rpg: user.rpg })
            db.save()

            let txt = `📺 *ᴛᴀᴍᴘɪʟ ᴅɪ ${show.toUpperCase()}*\n\n`
            txt += `┃ 💫 Fans: *+${result.fansGain}*\n┃ 💰 Coins: *+${result.koinGain}*\n┃ 🚄 Exp: *+${result.expGain}*\n┃ ⚡ Stamina: *-${staminaCost}*`
            if (result.eventText) txt += `\n\n📰 *ɪᴅᴏʟ ɴᴇᴡs*\n${result.eventText}`
            txt += achievementText(unlocked)
            return m.reply(txt, { contextInfo: getRpgContextInfo('📺 Idol TV Show', show) })
        }

        case 'photo':
        case 'photoshoot': {
            const staminaCost = 15
            if (user.rpg.stamina < staminaCost) {
                return m.reply(`⚡ Zaroorat hai ${staminaCost} Stamina banayein photoshoot. Stamina aap: ${user.rpg.stamina}`)
            }
            user.rpg.stamina -= staminaCost
            const roll = Math.random() * 100
            let rawFans, tag
            if (roll <= 15) { tag = 'trending'; rawFans = rand(300, 500) }
            else if (roll <= 75) { tag = 'normal'; rawFans = rand(50, 110) }
            else { tag = 'Failed'; rawFans = 0 }
            const result = finalizeReward(user, rawFans, 0, 0, 'photo')
            idol.fans += result.fansGain
            const unlocked = checkAchievements(user)
            db.setUser(m.sender, { rpg: user.rpg })
            db.save()

            const msgs = {
                trending: '📸 *TRENDING!* Photo aap rame shared!',
                normal: '😊 Result fotonya accha, fans pasand~',
                gagal: '😅 Hasilnya kam oke is baar... sukoon, gapapa!'
            }
            let txt = `📷 *ᴘʜᴏᴛᴏsʜᴏᴏᴛ*\n\n${msgs[tag]}\n\n┃ 💫 Fans: *+${result.fansGain}*\n┃ ⚡ Stamina: *-${staminaCost}*`
            if (result.eventText) txt += `\n\n📰 *ɪᴅᴏʟ ɴᴇᴡs*\n${result.eventText}`
            txt += achievementText(unlocked)
            return m.reply(txt, { contextInfo: getRpgContextInfo('📷 Idol Photoshoot', tag) })
        }

        case 'rank':
        case 'tier': {
            let txt = `🏆 *ᴛɪᴇʀ ɪᴅᴏʟ Abdul MD ᴀɪ*\n\n`
            const myFans = idol.fans
            for (const t of TIERS) {
                const mark = getTier(myFans).name === t.name ? '👉' : '  '
                txt += `${mark} ${t.emoji} *${t.name}* — min ${t.min.toLocaleString()} fans\n`
            }
            txt += `\n🎪 *ʟᴏᴋᴀsɪ ᴄᴏɴᴄᴇʀᴛ*\n`
            for (const key of STAGE_ORDER) {
                const s = STAGES[key]
                txt += `${s.emoji} ${s.label} — min tier ${s.tierMin}, ${s.stamina} Stamina (\`${m.prefix}idolku stage ${key}\`)\n`
            }
            return m.reply(txt)
        }

        case 'showdown':
        case 'battle': {
            const target = m.mentionedJid?.[0] || m.quoted?.sender
            if (!target) return m.reply(`❌ Tag/reply idol doosra banayein showdown!\n> Misaal: ${m.prefix}idolku showdown @user`)
            if (target === m.sender) return m.reply('❌ Nahi sakta hai showdown Opponent diri khud~')

            let rival = db.getUser(target) || db.setUser(target)
            rival = ensureIdol(rival)
            const rIdol = rival.rpg.idol

            const myScore = idol.fans + (user.rpg.level || 1) * 50 +
                (idol.stats.vocal + idol.stats.dance + idol.stats.performance + idol.stats.charm) * 15 +
                idol.fans * (oshiBonus(idol, 'showdown') / 100) +
                Math.random() * 200
            const rivalScore = rIdol.fans + (rival.rpg.level || 1) * 50 +
                (rIdol.stats.vocal + rIdol.stats.dance + rIdol.stats.performance + rIdol.stats.charm) * 15 +
                rIdol.fans * (oshiBonus(rIdol, 'showdown') / 100) +
                Math.random() * 200

            const won = myScore > rivalScore
            const bonusFans = won ? rand(30, 90) : rand(0, 15)
            idol.fans += bonusFans
            if (won) { idol.showdownWins += 1; adjustLoyalty(idol, 2) } else { idol.showdownLosses += 1; adjustLoyalty(idol, -3) }
            bumpMissionProgress(user, won ? 'showdown_win' : 'showdown_loss')
            const unlocked = checkAchievements(user)

            db.setUser(m.sender, { rpg: user.rpg })
            db.save()

            let txt = `🎭 *ɪᴅᴏʟ sʜᴏᴡᴅᴏᴡɴ*\n\n`
            txt += `${user.name || 'Aap'} 🎤 ${idol.stats.vocal}/💃${idol.stats.dance}/✨${idol.stats.performance}/😊${idol.stats.charm}\n`
            txt += `vs\n`
            txt += `${rival.name || 'Rival'} 🎤 ${rIdol.stats.vocal}/💃${rIdol.stats.dance}/✨${rIdol.stats.performance}/😊${rIdol.stats.charm}\n\n`
            txt += won
                ? `🎉 *Aap Jeet gaye!* Viewer zyada select kar raha hai aap night ye.\n💫 Fans: *+${bonusFans}*\n💖 Loyalty +2`
                : `😢 Rival zyada memukau kali ye.\n💫 Fans: *+${bonusFans}* (partisipasi)\n💔 Loyalty -3`
            txt += achievementText(unlocked)
            return m.reply(txt, { contextInfo: getRpgContextInfo('🎭 Idol Showdown', 'Rival battle') })
        }

        case 'song': {
            const action = (args[1] || 'list').toLowerCase()
            if (action === 'list') {
                let txt = `🎵 *ᴋᴏʟᴇᴋsɪ ʟᴀɢᴜ*\n\n`
                for (const id in SONGS) {
                    const owned = idol.songsOwned[id]
                    const stars = owned ? '★'.repeat(owned.stars) + '☆'.repeat(5 - owned.stars) : 'abhi nahi dimiliki'
                    txt += `• *${SONGS[id].name}* — ${owned ? `${stars} (bonus +${owned.stars * SONGS[id].bonusPerStar}% fans)` : stars}\n`
                }
                txt += `\n> ${m.prefix}idolku gana learn <naam> — pelajari gana naya (Free, 1x)\n> ${m.prefix}idolku gana practice <naam> — raise karein popularitas (zaroorat hai 10 Stamina)`
                return m.reply(txt)
            }
            if (action === 'learn' || action === 'practice') {
                const nameArg = (args.slice(2).join(' ') || args[2] || '').toLowerCase().replace(/\s+/g, '')
                const songId = Object.keys(SONGS).find(id => id === nameArg || SONGS[id].name.toLowerCase().replace(/\s+/g, '') === nameArg)
                if (!songId) return m.reply(`❌ *Ehh~* Gana nahi mila. Options: ${Object.values(SONGS).map(s => s.name).join(', ')} 🥺`)
                if (action === 'learn') {
                    if (idol.songsOwned[songId]) return m.reply('❌ *Ehh~* Gana ye ho chuka aap pelajari~ 🥺')
                    idol.songsOwned[songId] = { stars: 1 }
                    db.setUser(m.sender, { rpg: user.rpg }); db.save()
                    return m.reply(`✅ *Yatta~* Aap mempelajari *${SONGS[songId].name}*! (★☆☆☆☆)~ ✨`)
                } else {
                    if (!idol.songsOwned[songId]) return m.reply('❌ *Ehh~* Aap abhi nahi mempelajari gana ye. Istemal karein `gana learn` pehle~ 🥺')
                    if (user.rpg.stamina < 10) return m.reply('⚡ Stamina nahi sirf banayein practice (zaroorat hai 10).')
                    if (idol.songsOwned[songId].stars >= 5) return m.reply('✨ Popularitas gana ye ho chuka Max!')
                    user.rpg.stamina -= 10
                    idol.songsOwned[songId].stars += 1
                    db.setUser(m.sender, { rpg: user.rpg }); db.save()
                    return m.reply(`🎶 Popularitas *${SONGS[songId].name}* up toh ★${idol.songsOwned[songId].stars}☆${5 - idol.songsOwned[songId].stars}!`)
                }
            }
            return m.reply(`> ${m.prefix}idolku gana list/learn/practice`)
        }

        case 'shop':
        case 'idolshop': {
            let txt = `🛍 *ɪᴅᴏʟ sʜᴏᴘ*\n\n`
            for (const id in COSTUMES) {
                const c = COSTUMES[id]
                const owned = idol.costumesOwned.includes(id) ? ' ✅ dimiliki' : ''
                txt += `${c.name} — ${c.price.toLocaleString()} Coins (bonus ${c.bonusType} +${c.bonusPercent}%)${owned}\n`
            }
            txt += `\n> ${m.prefix}idolku khareedein <naam> — khareedein Costume\n> ${m.prefix}idolku wear <naam> — istemal karein Costume`
            return m.reply(txt)
        }

        case 'buy': {
            const nameArg = (args.slice(1).join(' ') || '').toLowerCase().replace(/\s+/g, '')
            const costumeId = Object.keys(COSTUMES).find(id => id === nameArg || COSTUMES[id].name.toLowerCase().replace(/[^a-z]/g, '').includes(nameArg.replace(/[^a-z]/g, '')))
            if (!costumeId) return m.reply(`❌ *Ehh~* Costume nahi mila. Check karein \`${m.prefix}idolku shop\``)
            if (idol.costumesOwned.includes(costumeId)) return m.reply('❌ *Ehh~* Costume ye ho chuka aap ke paas hai~ 🥺')
            const c = COSTUMES[costumeId]
            if ((user.koin || 0) < c.price) return m.reply(`❌ *Ehh~* Coins kam. Zaroorat hai ${c.price.toLocaleString()}, aap ke paas hai ${(user.koin || 0).toLocaleString()}~ 🥺`)
            db.updateKoin(m.sender, -c.price)
            idol.costumesOwned.push(costumeId)
            db.setUser(m.sender, { rpg: user.rpg }); db.save()
            return m.reply(`✅ *Yatta~* Kamyab khareedein *${c.name}*! Istemal karein ke sath \`${m.prefix}idolku wear ${costumeId}\``)
        }

        case 'wear': {
            const nameArg = (args.slice(1).join(' ') || '').toLowerCase().replace(/\s+/g, '')
            if (!nameArg) return m.reply(`> ${m.prefix}idolku wear <naam kostum>`)
            const costumeId = Object.keys(COSTUMES).find(id => id === nameArg || COSTUMES[id].name.toLowerCase().replace(/[^a-z]/g, '').includes(nameArg.replace(/[^a-z]/g, '')))
            if (!costumeId || !idol.costumesOwned.includes(costumeId)) return m.reply('❌ *Ehh~* Aap abhi nahi ke paas hai Costume wo~ 🥺')
            idol.costumeWorn = costumeId
            db.setUser(m.sender, { rpg: user.rpg }); db.save()
            return m.reply(`👗 Abhi aap use karta hai *${COSTUMES[costumeId].name}*!`)
        }

        case 'oshi': {
            const nameArg = (args[1] || '').toLowerCase()
            if (!nameArg) {
                let txt = `⭐ *ᴏsʜɪ sʏsᴛᴇᴍ*\n\n`
                for (const id in OSHI_LIST) {
                    const o = OSHI_LIST[id]
                    txt += `${idol.oshi === id ? '👉' : '  '} *${o.name}* — bonus ${o.buff} +${o.percent}%\n`
                }
                txt += `\n> ${m.prefix}idolku oshi <naam> — chunein oshi`
                return m.reply(txt)
            }
            if (!OSHI_LIST[nameArg]) return m.reply(`❌ *Ehh~* Oshi nahi mila. Options: ${Object.keys(OSHI_LIST).join(', ')} 🥺`)
            idol.oshi = nameArg
            db.setUser(m.sender, { rpg: user.rpg }); db.save()
            return m.reply(`⭐ Oshi aap abhi: *${OSHI_LIST[nameArg].name}* (bonus ${OSHI_LIST[nameArg].buff} +${OSHI_LIST[nameArg].percent}%)`)
        }

        case 'gacha': {
            if ((user.koin || 0) < GACHA_COST) return m.reply(`❌ *Ehh~* Coins kam. Gacha zaroorat hai ${GACHA_COST.toLocaleString()} Coins~ 🥺`)
            db.updateKoin(m.sender, -GACHA_COST)
            const roll = Math.random() * 100
            let acc = 0, picked = GACHA_POOL[0]
            for (const p of GACHA_POOL) { acc += p.chance; if (roll <= acc) { picked = p; break } }
            const reward = picked.reward()
            let rewardText = ''
            if (reward.type === 'koin') { db.updateKoin(m.sender, reward.amount); rewardText = `+${reward.amount} Coins` }
            else if (reward.type === 'costume') {
                if (!idol.costumesOwned.includes(reward.id)) idol.costumesOwned.push(reward.id)
                rewardText = reward.label
            } else { rewardText = reward.label }
            db.setUser(m.sender, { rpg: user.rpg }); db.save()
            const stars = { Common: '⭐', Rare: '⭐⭐', Epic: '⭐⭐⭐', Legendary: '⭐⭐⭐⭐', Mythic: '⭐⭐⭐⭐⭐' }[picked.rarity]
            return m.reply(`🎰 *ɪᴅᴏʟ ɢᴀᴄʜᴀ*\n\n${stars} *${picked.rarity}*\n🎁 ${rewardText}`)
        }

        case 'mission': {
            const dm = ensureDailyMission(user)
            const def = DAILY_MISSION_POOL.find(m2 => m2.id === dm.id)
            if (args[1] === 'claim') {
                if (dm.claimed) return m.reply('❌ *Ehh~* Mission din ye ho chuka diklaim~ 🥺')
                if (dm.progress < def.target) return m.reply(`❌ *Ehh~* Abhi nahi khatam (${dm.progress}/${def.target})~ 🥺`)
                if (def.apply) def.apply(user, db, m.sender)
                if (def.id === 'audition2') await addExpWithLevelCheck(sock, m, db, user, 100)
                dm.claimed = true
                db.setUser(m.sender, { rpg: user.rpg }); db.save()
                return m.reply(`🎉 Mission khatam! Reward: ${def.rewardText}`)
            }
            let txt = `📅 *ᴅᴀɪʟʏ ᴍɪssɪᴏɴ*\n\n🎯 ${def.label}\n📊 Progress: ${dm.progress}/${def.target}\n🎁 Reward: ${def.rewardText}\n`
            txt += dm.claimed ? '\n✅ Ho chuka diklaim.' : `\n> Type karein \`${m.prefix}idolku mission claim\` agar ho chuka khatam.`
            return m.reply(txt)
        }

        case 'achievement':
        case 'achv': {
            let txt = `🏅 *ᴀᴄʜɪᴇᴠᴇᴍᴇɴᴛ*\n\n`
            for (const a of ACHIEVEMENTS) {
                const done = idol.achievements.includes(a.id)
                txt += `${done ? '✅' : '⬜'} *${a.label}* — ${a.desc}\n`
            }
            return m.reply(txt)
        }

        case 'group': {
            const groupAction = (args[1] || '').toLowerCase()
            const store = getGroupStore(db)
            if (!store) return m.reply('❌ *Nee~* Feature group abhi nahi sakta hai istemal hota hai (database abhi nahi support storage saath). Owner se rabta karein bot~ 🥺')

            if (groupAction === 'create') {
                const groupName = args.slice(2).join(' ')
                if (!groupName) return m.reply(`> ${m.prefix}idolku group create <naam group>`)
                if (idol.groupName) return m.reply('❌ *Ehh~* Aap ho chuka Joined Group mein doosra. Bahir niklein pehle~ 🥺')
                if (store[groupName]) return m.reply('❌ *Ehh~* Naam group ho chuka istemal hota hai~ 🥺')
                store[groupName] = { leader: m.sender, members: [m.sender], createdAt: Date.now() }
                idol.groupName = groupName
                persistGroupStore(db, store)
                db.setUser(m.sender, { rpg: user.rpg }); db.save()
                return m.reply(`✅ *Yatta~* Group *${groupName}* kamyab banaya gaya! Aap toh leader~ ✨`)
            }
            if (groupAction === 'invite') {
                const target = m.mentionedJid?.[0]
                if (!target) return m.reply(`> ${m.prefix}idolku group invite @user`)
                if (!idol.groupName || !store[idol.groupName]) return m.reply('❌ *Ehh~* Aap abhi nahi ke paas hai group~ 🥺')
                const g = store[idol.groupName]
                if (g.leader !== m.sender) return m.reply('❌ *Ehh~* Sirf leader jo sakta hai invite~ 🥺')
                if (g.members.length >= 4) return m.reply('❌ *Ehh~* Group ho chuka bhara hua (Max 4 shakhs)~ 🥺')
                if (g.members.includes(target)) return m.reply('❌ *Ehh~* Shakhs ye ho chuka toh member~ 🥺')
                let targetUser = db.getUser(target) || db.setUser(target)
                targetUser = ensureIdol(targetUser)
                if (targetUser.rpg.idol.groupName) return m.reply('❌ *Ehh~* Shakhs ye ho chuka ke paas hai group doosra~ 🥺')
                g.members.push(target)
                targetUser.rpg.idol.groupName = idol.groupName
                persistGroupStore(db, store)
                db.setUser(target, { rpg: targetUser.rpg })
                db.save()
                return m.reply(`✅ *Yatta~* Kamyab invite Group mein *${idol.groupName}*~ ✨`)
            }
            if (groupAction === 'leave') {
                if (!idol.groupName || !store[idol.groupName]) return m.reply('❌ *Ehh~* Aap nahi Joined Group mein manapun~ 🥺')
                const g = store[idol.groupName]
                g.members = g.members.filter(id => id !== m.sender)
                if (g.leader === m.sender) {
                    if (g.members.length > 0) g.leader = g.members[0]
                    else delete store[idol.groupName]
                }
                idol.groupName = null
                persistGroupStore(db, store)
                db.setUser(m.sender, { rpg: user.rpg }); db.save()
                return m.reply('✅ *Yatta~* Aap bahir niklein se group~ ✨')
            }
            // default: info
            if (!idol.groupName || !store[idol.groupName]) {
                return m.reply(`👥 Aap abhi nahi ke paas hai group.\n\n> ${m.prefix}idolku group create <naam>\n> ${m.prefix}idolku group invite @user\n> ${m.prefix}idolku group leave`)
            }
            const g = store[idol.groupName]
            let totalFans = 0
            for (const memberId of g.members) {
                const mu = ensureIdol(db.getUser(memberId) || db.setUser(memberId))
                totalFans += mu.rpg.idol.fans
            }
            let txt = `👥 *ɢʀᴜᴘ: ${idol.groupName}*\n\n`
            txt += `👑 Leader: @${g.leader.split('@')[0]}\n`
            txt += `👤 Member (${g.members.length}/4): ${g.members.map(id => '@' + id.split('@')[0]).join(', ')}\n`
            txt += `💫 Total Fans Group: *${totalFans.toLocaleString()}*`
            return m.reply(txt, { mentions: [g.leader, ...g.members] })
        }

        case 'top':
        case 'idoltop': {
            const allUsers = getAllUsers(db)
            if (!allUsers) return m.reply('❌ *Ehh~* Ranking global abhi nahi sakta hai show kiya gaya (database abhi nahi expose list sab user)~ 🥺')
            const ranked = allUsers
                .filter(u => u.rpg?.idol?.fans)
                .sort((a, b) => b.rpg.idol.fans - a.rpg.idol.fans)
                .slice(0, 10)
            if (!ranked.length) return m.reply('Abhi nahi maujood hai data ranking.')
            let txt = `🏆 *ᴛᴏᴘ ɪᴅᴏʟ*\n\n`
            ranked.forEach((u, i) => {
                txt += `${i + 1}. ${u.name || 'Unknown'} — ${u.rpg.idol.fans.toLocaleString()} fans\n`
            })
            return m.reply(txt)
        }

        case 'help':
        default: {
            let txt = `🎤 *Abdul MD ᴀɪ ⋆ ɪᴅᴏʟ ʀᴘɢ*\n\n`
            txt += `╭┈┈⬡「 📋 *ᴄᴏᴍᴍᴀɴᴅ* 」\n`
            txt += `┃ ${m.prefix}idolku profile — check karein Profile idol\n`
            txt += `┃ ${m.prefix}idolku stage <lokasi> — manggung (school/mall/city/dome/worldtour)\n`
            txt += `┃ ${m.prefix}idolku audition — audisi high risk high reward\n`
            txt += `┃ ${m.prefix}idolku tv — syuting Event TV\n`
            txt += `┃ ${m.prefix}idolku photo — photoshoot\n`
            txt += `┃ ${m.prefix}idolku rank — dekhein tier & Location concert\n`
            txt += `┃ ${m.prefix}idolku showdown @user — battle rival idol\n`
            txt += `┃ ${m.prefix}idolku gana list/learn/practice — koleksi gana\n`
            txt += `┃ ${m.prefix}idolku shop — dekhein Shop Costume\n`
            txt += `┃ ${m.prefix}idolku khareedein/wear <kostum> — khareedein/istemal karein Costume\n`
            txt += `┃ ${m.prefix}idolku oshi <naam> — chunein oshi favorit\n`
            txt += `┃ ${m.prefix}idolku gacha — gacha item (5000 Coins)\n`
            txt += `┃ ${m.prefix}idolku mission — daily mission\n`
            txt += `┃ ${m.prefix}idolku achievement — list achievement\n`
            txt += `┃ ${m.prefix}idolku group create/invite/leave — idol group\n`
            txt += `┃ ${m.prefix}idolku top — ranking global\n`
            txt += `╰┈┈┈┈┈┈┈┈⬡\n\n`
            txt += `> Feature ye numpang mein System exp/Coins/Stamina RPG aap jo purana, nahi banayein resource naya.`
            return m.reply(txt)
        }
    }
}

module.exports = {
    config: pluginConfig,
    handler,
    // Diekspor taake plugin doosra (Example autoaiHandler.js) sakta hai read karein info tier
    // idol baghair duplikasi logic. Add kar raha export naya, Nahi change export
    // jo ho chuka maujood hai (config/handler).
    getTier,
    TIERS
}