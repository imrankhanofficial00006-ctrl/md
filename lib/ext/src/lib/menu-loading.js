// cr: Abdul MD
'use strict'
Object.defineProperty(exports, "__esModule", { value: true });
const __hmExports = {};
const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function progressBar(percent, size = 10) {
  const filled = Math.round((percent / 100) * size);
  return `${'▰'.repeat(filled)}${'▱'.repeat(Math.max(0, size - filled))}`;
}

async function runMenuLoading(sock, chat, title = 'menu') {
  const steps = [0, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100];
  const first = await sock.sendMessage(chat, {
    text: `◉ *Menyiapkan ${title}...*\n\n${progressBar(0)} 0%`,
  });
  const key = first?.key;
  if (!key) return;

  for (const percent of steps.slice(1)) {
    await delay(320);
    await sock.sendMessage(chat, {
      text: `◉ *Menyiapkan ${title}...*\n\n${progressBar(percent)} ${percent}%`,
      edit: key,
    });
  }

  await delay(350);
  try {
    await sock.sendMessage(chat, { delete: key });
  } catch (e) {
    // Agar delete nakaam mein Version Baileys khaas, biarkan paigham aakhri Fixed maujood hai.
  }
}

Object.defineProperty(__hmExports, "runMenuLoading", { enumerable: true, get: () => runMenuLoading });
Object.defineProperties(exports, Object.getOwnPropertyDescriptors(__hmExports));
