// cr: Abdul MD
/**
 * © Kureza MD — Abdul MD V1
 * Created by Kureza
 */

const fs = require('fs');
const path = require('path');

const sambutanPath = './library/database/sambutanowner.json';

if (!fs.existsSync(sambutanPath)) {
    fs.writeFileSync(sambutanPath, JSON.stringify({
        enabled: true,
        lastSeen: {},
        cooldown: 15
    }, null, 2));
}

function loadSambutan() {
    try {
        return JSON.parse(fs.readFileSync(sambutanPath));
    } catch (e) {
        return { enabled: true, lastSeen: {}, cooldown: 15 };
    }
}

function saveSambutan(data) {
    fs.writeFileSync(sambutanPath, JSON.stringify(data, null, 2));
}

function isSambutanEnabled() {
    const config = loadSambutan();
    return config.enabled === true;
}

function getCooldownMinutes() {
    const config = loadSambutan();
    return config.cooldown || 15;
}

function updateLastSeen(ownerJid) {
    const config = loadSambutan();
    if (!config.lastSeen) config.lastSeen = {};
    config.lastSeen[ownerJid] = Date.now();
    saveSambutan(config);
}

function shouldSendSambutan(ownerJid) {
    const config = loadSambutan();

    if (!config.enabled) return false;

    if (!config.lastSeen || !config.lastSeen[ownerJid]) {
        return true;
    }

    const lastSeen = config.lastSeen[ownerJid];
    const now = Date.now();
    const cooldownMs = (config.cooldown || 15) * 60 * 1000;
    const timeDiff = now - lastSeen;

    return timeDiff > cooldownMs;
}

const sambutanList = [
    `𐔈⃘ ֹ ׅ *WIH Owner KU AAYA!* ֹ ׅ ୫
۫ ╰╼ ׅ ֹ𔖰᷼𔖮 @user Ready ye chahte hain disuruh kya? King bot dobara online~`,

    `𐔈⃘ ֹ ׅ *KING BOT IS ONLINE!* ֹ ׅ ୫
۫ ╰╼ ׅ ֹ𔖰᷼𔖮 @user owner tercinta appeared, seedha auto sambut! maujood hai jo sakta hai helped?`,

    `𐔈⃘ ֹ ׅ *YA AMPUN Owner!* ֹ ׅ ୫
۫ ╰╼ ׅ ֹ𔖰᷼𔖮 gempar! gempar! @user jo ke paas hai bot dobara online ye~`,

    `𐔈⃘ ֹ ׅ *Owner ONLINE!* ֹ ׅ ୫
۫ ╰╼ ׅ ֹ𔖰᷼𔖮 @user hadir! hadir! bos bada dobara chalu hai, Ready-Ready ngab!`,

    `𐔈⃘ ֹ ׅ *OMG Owner!* ֹ ׅ ୫
۫ ╰╼ ׅ ֹ𔖰᷼𔖮 sensor owner: beep beep! @user jo ke paas hai bot dobara online ye`,

    `𐔈⃘ ֹ ׅ *KING BOT HADIR!* ֹ ׅ ୫
۫ ╰╼ ׅ ֹ𔖰᷼𔖮 jo doosra par minggir, @user owner ku aaya! maujood hai zaroorat hai kya ye?`,

    `𐔈⃘ ֹ ׅ *BOS BADA ONLINE!* ֹ ׅ ୫
۫ ╰╼ ׅ ֹ𔖰᷼𔖮 auto sambut banayein @user owner tersayang~ Ready laksanakan command!`,

    `𐔈⃘ ֹ ׅ *THE KING HAS RETURNED!* ֹ ׅ ୫
۫ ╰╼ ׅ ֹ𔖰᷼𔖮 @user owner dobara online, mode: nyamanin bos! maujood hai jo sakta hai helped?`,

    `𐔈⃘ ֹ ׅ *Owner DETECTED!* ֹ ׅ ୫
۫ ╰╼ ׅ ֹ𔖰᷼𔖮 wih wih wih! @user jo ke paas hai bot appeared! seedha auto sambut ~`,

    `𐔈⃘ ֹ ׅ *GEMPAR!* ֹ ׅ ୫
۫ ╰╼ ׅ ֹ𔖰᷼𔖮 @user Bot Owner dobara online! sab kuch par sujud pehle~ maujood hai jo sakta hai helped bos?`,

    `𐔈⃘ ֹ ׅ *Purana NAHI ONLINE!* ֹ ׅ ୫
۫ ╰╼ ׅ ֹ𔖰᷼𔖮 aakhirkar appeared bhi! @user owner tersayang dobara online ye~`,

    `𐔈⃘ ֹ ׅ *YAAD AATI HAI BOHOT!* ֹ ׅ ୫
۫ ╰╼ ׅ ֹ𔖰᷼𔖮 ho chuka purana nungguin @user owner online, aakhirkar dateng bhi!`,

    `𐔈⃘ ֹ ׅ *AAKHIRKAR!* ֹ ׅ ୫
۫ ╰╼ ׅ ֹ𔖰᷼𔖮 @user owner jo pehle missing, abhi appeared dobara! Ready-Ready ngab!`,

    `𐔈⃘ ֹ ׅ *Naya ONLINE Dobara!* ֹ ׅ ୫
۫ ╰╼ ׅ ֹ𔖰᷼𔖮 baad sekian purana, @user owner aakhirkar nongol bhi!`,

    `𐔈⃘ ֹ ׅ *THE LEGEND RETURNS!* ֹ ׅ ୫
۫ ╰╼ ׅ ֹ𔖰᷼𔖮 @user owner legendaris aakhirkar online dobara! auto sambut meriah!`
];

function getRandomSambutan(ownerJid, pushName) {
    const randomIndex = Math.floor(Math.random() * sambutanList.length);
    const sambutan = sambutanList[randomIndex];
    return sambutan.replace(/@user/g, `@${ownerJid.split('@')[0]}`);
}

module.exports = {
    loadSambutan,
    saveSambutan,
    isSambutanEnabled,
    getRandomSambutan,
    updateLastSeen,
    shouldSendSambutan,
    getCooldownMinutes
};