// cr: Abdul MD
/**
 * © Kureza MD — Abdul MD V1
 * Created by Kureza
 */

const fs = require('fs');
const path = require('path');
const chalk = require('chalk');
const sambungKataSessions = new Map();
const TIME_LIMIT = 30000;
const MAX_ERRORS = 3;

function getLastLetters(word) {
    word = word.toLowerCase();
    const letters = [];
    if (word.length > 0) {
        letters.push(word.slice(-1));
    }
    if (word.length >= 2) {
        letters.push(word.slice(-2));
    }
    return letters;
}

function getNextPlayer(currentPlayerJid, session) {
    const players = session.players;
    const currentIndex = players.indexOf(currentPlayerJid);
    const nextIndex = (currentIndex + 1) % players.length;
    return players[nextIndex];
}

function endSession(chatId) {
    const session = sambungKataSessions.get(chatId);
    if (session && session.timeout) {
        clearTimeout(session.timeout);
    }
    sambungKataSessions.delete(chatId);
}

async function handleTimeout(diezy, chatId) {
    const session = sambungKataSessions.get(chatId);
    if (!session || session.status !== 'playing') return;
    const currentPlayerJid = session.currentPlayer;
    session.errors++;
    let message = `⏳ *Waqt @${currentPlayerJid.split('@')[0]} khatam!* Word pehle wala: *${session.currentWord.toUpperCase()}*.`;

    if (session.errors >= MAX_ERRORS) {
        message += `\n\n❌ Limit error game ho chuka mencapai ${MAX_ERRORS}. *@${currentPlayerJid.split('@')[0]}* haar gaye!`;
        message += `\n\n*Game Sambung Word khatam!*`;
        await diezy.sendMessage(chatId, { text: message, mentions: session.players });
        endSession(chatId);
        return;
    } else {
        message += `\nTotal error game: ${session.errors}/${MAX_ERRORS}.\n`;
        const prevPlayer = session.currentPlayer;
        session.currentPlayer = getNextPlayer(prevPlayer, session);
        const nextPlayerJid = session.currentPlayer;
        const requiredLetters = getLastLetters(session.currentWord);

        message += `\nTurn agla / Next: *@${nextPlayerJid.split('@')[0]}*.\n`;
        message += `Aap zaroori hai jawab diya ke sath Word jo starts with *${requiredLetters.join('*, atau *')}*.\n`;
        message += `*Waqt 30 second started!*`;
        session.timeout = setTimeout(() => handleTimeout(diezy, chatId), TIME_LIMIT);

        await diezy.sendMessage(chatId, { text: message, mentions: session.players });
    }
}

async function handleIncorrectSubmission(diezy, m, session, errorMessage) {
    session.errors++;
    clearTimeout(session.timeout);

    const currentPlayerJid = session.currentPlayer;
    let message = `${errorMessage}\n`;
    message += `Error: ${session.errors}/${MAX_ERRORS}.`;

    if (session.errors >= MAX_ERRORS) {
        message += `\n\n❌ Limit error game ho chuka mencapai ${MAX_ERRORS}. *@${currentPlayerJid.split('@')[0]}* haar gaye!`;
        message += `\n\n*Game Sambung Word khatam!*`;
        await diezy.sendMessage(m.chat, { text: message, mentions: session.players });
        endSession(m.chat);
        return;
    } else {
        const requiredLetters = getLastLetters(session.currentWord);
        message += `\nAap abhi bhi ke paas hai chance!\n`;
        message += `Aap zaroori hai jawab diya ke sath Word jo starts with *${requiredLetters.join('*, atau *')}*.\n`;
        message += `*Waqt 30 second started!*`;

        session.timeout = setTimeout(() => handleTimeout(diezy, m.chat), TIME_LIMIT);

        await diezy.sendMessage(m.chat, {
            text: message,
            contextInfo: {
                externalAdReply: {
                    title: `💢 — ${global.botname} v${global.versi}`,
                    body: `© Powered by ${global.namaOwner}`,
                    thumbnailUrl: global.image?.reply || null,
                    sourceUrl: global.linkMenu || null,
                    mediaType: 1
                }
            }
        });
    }
}

async function handleCreate(diezy, m) {
    const chatId = m.chat;
    const sender = m.sender;

    if (sambungKataSessions.has(chatId)) {
        await diezy.sendMessage(chatId, {
            text: '❌ Game Sambung Word ho chuka maujood hai Group mein ye. Type karein *.sambungkata2 join* ke liye join ho gaya.',
            contextInfo: {
                externalAdReply: {
                    title: `💢 — ${global.botname} v${global.versi}`,
                    body: `© Powered by ${global.namaOwner}`,
                    thumbnailUrl: global.image?.reply || null,
                    sourceUrl: global.linkMenu || null,
                    mediaType: 1
                }
            }
        });
        return;
    }

    const newSession = {
        chatId: chatId,
        status: 'pending',
        creator: sender,
        players: [sender],
        currentWord: null,
        usedWords: new Set(),
        currentPlayer: null,
        errors: 0,
        timeout: null
    };

    sambungKataSessions.set(chatId, newSession);

    const message = `🎲 *Game Sambung Word Banaya gaya!* 🎲\n\n👤 Creator: *@${sender.split('@')[0]}*\n\nType karein *.sambungkata2 join* ke liye join ho gaya.\nMin ${MAX_ERRORS-1} Player ke liye start kar raha hai.\n\nKe baad sirf, type karein *.sambungkata2 start <kata_pertama>* ke liye start kar raha hai Game.`;
    await diezy.sendMessage(chatId, {
        text: message,
        mentions: [sender],
        contextInfo: {
            externalAdReply: {
                title: `💢 — ${global.botname} v${global.versi}`,
                body: `© Powered by ${global.namaOwner}`,
                thumbnailUrl: global.image?.reply || null,
                sourceUrl: global.linkMenu || null,
                mediaType: 1
            }
        }
    });
}

async function handleJoin(diezy, m) {
    const chatId = m.chat;
    const sender = m.sender;

    const session = sambungKataSessions.get(chatId);

    if (!session) {
        await diezy.sendMessage(chatId, {
            text: '❌ Nahi maujood hai Game Sambung Word jo on. Type karein *.sambungkata2 create* ke liye bana raha game naya.',
            contextInfo: {
                externalAdReply: {
                    title: `💢 — ${global.botname} v${global.versi}`,
                    body: `© Powered by ${global.namaOwner}`,
                    thumbnailUrl: global.image?.reply || null,
                    sourceUrl: global.linkMenu || null,
                    mediaType: 1
                }
            }
        });
        return;
    }
    if (session.status !== 'pending') {
        await diezy.sendMessage(chatId, {
            text: '❌ Game ho chuka started. Aap nahi sakta hai join ho gaya abhi.',
            contextInfo: {
                externalAdReply: {
                    title: `💢 — ${global.botname} v${global.versi}`,
                    body: `© Powered by ${global.namaOwner}`,
                    thumbnailUrl: global.image?.reply || null,
                    sourceUrl: global.linkMenu || null,
                    mediaType: 1
                }
            }
        });
        return;
    }
    if (session.players.includes(sender)) {
        await diezy.sendMessage(chatId, {
            text: 'Aap ho chuka join ho gaya mein Game ye.',
            contextInfo: {
                externalAdReply: {
                    title: `💢 — ${global.botname} v${global.versi}`,
                    body: `© Powered by ${global.namaOwner}`,
                    thumbnailUrl: global.image?.reply || null,
                    sourceUrl: global.linkMenu || null,
                    mediaType: 1
                }
            }
        });
        return;
    }

    session.players.push(sender);

    const message = `✅ *${session.players.length}. *@${sender.split('@')[0]}* kamyab join ho gaya!\n\nTotal Players: ${session.players.length} shakhs.\nType karein *.sambungkata2 start <kata_pertama>* ke liye start kar raha hai.`;
    await diezy.sendMessage(chatId, {
        text: message,
        mentions: session.players,
        contextInfo: {
            externalAdReply: {
                title: `💢 — ${global.botname} v${global.versi}`,
                body: `© Powered by ${global.namaOwner}`,
                thumbnailUrl: global.image?.reply || null,
                sourceUrl: global.linkMenu || null,
                mediaType: 1
            }
        }
    });
}

async function handleStart(diezy, m, args) {
    const chatId = m.chat;
    const sender = m.sender;

    const session = sambungKataSessions.get(chatId);

    if (!session) {
        await diezy.sendMessage(chatId, {
            text: '❌ Nahi maujood hai Game Sambung Word jo on. Type karein *.sambungkata2 create* ke liye bana raha game naya.',
            contextInfo: {
                externalAdReply: {
                    title: `💢 — ${global.botname} v${global.versi}`,
                    body: `© Powered by ${global.namaOwner}`,
                    thumbnailUrl: global.image?.reply || null,
                    sourceUrl: global.linkMenu || null,
                    mediaType: 1
                }
            }
        });
        return;
    }
    if (session.status === 'playing') {
        await diezy.sendMessage(chatId, {
            text: '❌ Game ho chuka walking.',
            contextInfo: {
                externalAdReply: {
                    title: `💢 — ${global.botname} v${global.versi}`,
                    body: `© Powered by ${global.namaOwner}`,
                    thumbnailUrl: global.image?.reply || null,
                    sourceUrl: global.linkMenu || null,
                    mediaType: 1
                }
            }
        });
        return;
    }
    if (session.creator !== sender) {
        await diezy.sendMessage(chatId, {
            text: '❌ Sirf Creator game (@' + session.creator.split('@')[0] + ') jo sakta start kar raha hai Game.',
            mentions: [session.creator],
            contextInfo: {
                externalAdReply: {
                    title: `💢 — ${global.botname} v${global.versi}`,
                    body: `© Powered by ${global.namaOwner}`,
                    thumbnailUrl: global.image?.reply || null,
                    sourceUrl: global.linkMenu || null,
                    mediaType: 1
                }
            }
        });
        return;
    }
    if (session.players.length < 2) {
        await diezy.sendMessage(chatId, {
            text: '❌ Min zaroori hai maujood hai 2 Player ke liye start kar raha hai Game. Waqt ye naya maujood hai ' + session.players.length + ' pemain.',
            contextInfo: {
                externalAdReply: {
                    title: `💢 — ${global.botname} v${global.versi}`,
                    body: `© Powered by ${global.namaOwner}`,
                    thumbnailUrl: global.image?.reply || null,
                    sourceUrl: global.linkMenu || null,
                    mediaType: 1
                }
            }
        });
        return;
    }

    let firstWord = args[0] || 'bot';
    firstWord = firstWord.toLowerCase().trim();
    if (firstWord.length < 3) {
        await diezy.sendMessage(chatId, {
            text: '❌ Word pehla Min zaroori hai 3 Letter. Misaal: *.sambungkata2 start Stone*',
            contextInfo: {
                externalAdReply: {
                    title: `💢 — ${global.botname} v${global.versi}`,
                    body: `© Powered by ${global.namaOwner}`,
                    thumbnailUrl: global.image?.reply || null,
                    sourceUrl: global.linkMenu || null,
                    mediaType: 1
                }
            }
        });
        return;
    }
    session.status = 'playing';
    session.currentWord = firstWord;
    session.usedWords.add(firstWord);
    session.currentPlayer = session.players[Math.floor(Math.random() * session.players.length)];

    const nextPlayerJid = session.currentPlayer;
    const requiredLetters = getLastLetters(firstWord);

    let message = `🌟 *Game Sambung Word Started!* 🌟\n`;
    message += `Pemain: ${session.players.length} shakhs.\n`;
    message += `Word pehla: *${firstWord.toUpperCase()}*\n`;
    message += `\nTurn pehla: *@${nextPlayerJid.split('@')[0]}*.\n`;
    message += `Aap zaroori hai jawab diya ke sath Word jo starts with *${requiredLetters.join('*, atau *')}*.\n`;
    message += `\n*ATTENTION: Baghair API KBBI, bot sirf checking qawaneen sambung Word aur duplikasi Word.*\n\n*Waqt 30 second started!*`;
    session.timeout = setTimeout(() => handleTimeout(diezy, chatId), TIME_LIMIT);

    await diezy.sendMessage(chatId, {
        text: message,
        mentions: session.players,
        contextInfo: {
            externalAdReply: {
                title: `💢 — ${global.botname} v${global.versi}`,
                body: `© Powered by ${global.namaOwner}`,
                thumbnailUrl: global.image?.reply || null,
                sourceUrl: global.linkMenu || null,
                mediaType: 1
            }
        }
    });
}

async function handleWordSubmission(diezy, m, text) {
    const chatId = m.chat;
    const sender = m.sender;

    const session = sambungKataSessions.get(chatId);

    if (!session || session.status !== 'playing') {
        return;
    }

    const newWord = text.toLowerCase().trim();
    if (newWord.length < 2) return;

    if (session.currentPlayer !== sender) {
        return;
    }

    const currentWord = session.currentWord;
    const requiredLetters = getLastLetters(currentWord);
    if (session.usedWords.has(newWord)) {
        return handleIncorrectSubmission(diezy, m, session, `❌ Word *${newWord.toUpperCase()}* ho chuka istemal hota hai! Koshish karein Word doosra.`);
    }
    if (newWord.length < 3) {
        return handleIncorrectSubmission(diezy, m, session, `❌ Word Min zaroori hai 3 Letter.`);
    }
    const isSambung = requiredLetters.some(letters => newWord.startsWith(letters));
    if (!isSambung) {
        return handleIncorrectSubmission(diezy, m, session, `❌ Word *${newWord.toUpperCase()}* nahi nyambung! Zaroori hai starts with *${requiredLetters.join('*, atau *')}* se Word pehle wala (*${currentWord.toUpperCase()}*).`);
    }
    clearTimeout(session.timeout);

    session.currentWord = newWord;
    session.usedWords.add(newWord);
    const prevPlayer = session.currentPlayer;
    session.currentPlayer = getNextPlayer(prevPlayer, session);
    const nextPlayerJid = session.currentPlayer;

    const nextRequiredLetters = getLastLetters(newWord);

    let message = `✅ Jawab sahi se *@${prevPlayer.split('@')[0]}*:\nWord: *${newWord.toUpperCase()}*\n`;
    message += `\nTurn agla / Next: *@${nextPlayerJid.split('@')[0]}*.\n`;
    message += `Aap zaroori hai jawab diya ke sath Word jo starts with *${nextRequiredLetters.join('*, atau *')}*.\n`;
    message += `*Waqt 30 second started!*`;
    session.timeout = setTimeout(() => handleTimeout(diezy, chatId), TIME_LIMIT);

    await diezy.sendMessage(chatId, {
        text: message,
        mentions: session.players,
        contextInfo: {
            externalAdReply: {
                title: `💢 — ${global.botname} v${global.versi}`,
                body: `© Powered by ${global.namaOwner}`,
                thumbnailUrl: global.image?.reply || null,
                sourceUrl: global.linkMenu || null,
                mediaType: 1
            }
        }
    });
}

function isWordSubmission(m, text, prefix) {
    const session = sambungKataSessions.get(m.chat);
    return session && session.status === 'playing' && text.length > 0 && !text.startsWith(prefix);
}

async function handleSambungKata(diezy, m, command, args) {
    if (!m.isGroup) {
        await diezy.sendMessage(m.chat, {
            text: '❌ Feature ye sirf sakta hai istemal hota hai di *mein group*.',
            contextInfo: {
                externalAdReply: {
                    title: `💢 — ${global.botname} v${global.versi}`,
                    body: `© Powered by ${global.namaOwner}`,
                    thumbnailUrl: global.image?.reply || null,
                    sourceUrl: global.linkMenu || null,
                    mediaType: 1
                }
            }
        });
        return;
    }

    const action = args[0] ? args[0].toLowerCase() : '';

    switch (action) {
        case 'create':
            await handleCreate(diezy, m);
            break;
        case 'join':
            await handleJoin(diezy, m);
            break;
        case 'start':
            await handleStart(diezy, m, args.slice(1));
            break;
        case 'end':
            const session = sambungKataSessions.get(m.chat);
            if (!session) {
                await diezy.sendMessage(m.chat, {
                    text: '❌ Nahi maujood hai game on.',
                    contextInfo: {
                        externalAdReply: {
                            title: `💢 — ${global.botname} v${global.versi}`,
                            body: `© Powered by ${global.namaOwner}`,
                            thumbnailUrl: global.image?.reply || null,
                            sourceUrl: global.linkMenu || null,
                            mediaType: 1
                        }
                    }
                });
                return;
            }
            if (session.creator !== m.sender && !m.isAdmin) {
                await diezy.sendMessage(m.chat, {
                    text: '❌ Sirf Creator game (@' + session.creator.split('@')[0] + ') ya Group Admin jo sakta mengakhiri Game.',
                    mentions: [session.creator],
                    contextInfo: {
                        externalAdReply: {
                            title: `💢 — ${global.botname} v${global.versi}`,
                            body: `© Powered by ${global.namaOwner}`,
                            thumbnailUrl: global.image?.reply || null,
                            sourceUrl: global.linkMenu || null,
                            mediaType: 1
                        }
                    }
                });
                return;
            }
            endSession(m.chat);
            await diezy.sendMessage(m.chat, {
                text: '✅ Game Sambung Word ho chuka diakhiri.',
                contextInfo: {
                    externalAdReply: {
                        title: `💢 — ${global.botname} v${global.versi}`,
                        body: `© Powered by ${global.namaOwner}`,
                        thumbnailUrl: global.image?.reply || null,
                        sourceUrl: global.linkMenu || null,
                        mediaType: 1
                    }
                }
            });
            break;
        default:
            const helpMessage = `
*🧩 SAMBUNG WORD (WORD CHAIN) 🧩*

Command:
1. *.sambungkata2 create* - Banayein Session Game naya.
2. *.sambungkata2 join* - Join ho gaya ke Session jo ho chuka maujood hai.
3. *.sambungkata2 start <kata_pertama>* - Shuru karein Game (Min 2 Player).
4. *.sambungkata2 end* - Akhiri Game.

Waqt playing, seedha bhejein Word jawabanmu baghair prefix command (Example: *Worker*)

*Qawaneen Singkat:*
- Lein *1 ya 2 Letter aakhri* se Word pehle wala (misaal: Stone -> *tu* ya *u*).
- Max *3 error* per game.
- Limit waqt *30 second* per Turn.
`.trim();
            await diezy.sendMessage(m.chat, {
                text: helpMessage,
                contextInfo: {
                    externalAdReply: {
                        title: `💢 — ${global.botname} v${global.versi}`,
                        body: `© Powered by ${global.namaOwner}`,
                        thumbnailUrl: global.image?.reply || null,
                        sourceUrl: global.linkMenu || null,
                        mediaType: 1
                    }
                }
            });
            break;
    }
}

module.exports = {
    handleSambungKata,
    handleWordSubmission,
    isWordSubmission,
};
