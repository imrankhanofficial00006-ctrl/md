// cr: Abdul MD
// Bank Word & logika hangman (category: Word)
const WORDS = {
  Hewan: ['kucing', 'Tiger', 'Giraffe', 'Rabbit', 'Goat', 'Duck', 'Bird', 'Crocodile', 'kupu', 'komodo', 'orangutan', 'cicak', 'lumba', 'penyu'],
  Buah: ['mangga', 'Orange', 'Banana', 'Watermelon', 'Durian', 'rambutan', 'Pineapple', 'Apple', 'Grape', 'salak', 'Melon', 'manggis'],
  Makanan: ['rendang', 'Meatball', 'gudeg', 'Satay', 'soto', 'gado', 'Rice', 'tempe', 'pempek', 'martabak', 'ketupat', 'siomay'],
  Kota: ['jakarta', 'bandung', 'surabaya', 'medan', 'makassar', 'palembang', 'semarang', 'yogyakarta', 'pontianak', 'denpasar', 'balikpapan', 'padang'],
  Benda: ['kursi', 'Cabinet', 'TV', 'Umbrella', 'Stove', 'Shoes', 'Glasses', 'Wallet', 'Window', 'Fridge', 'gitar', 'sepeda'],
  Teknologi: ['komputer', 'internet', 'keyboard', 'App', 'browser', 'password', 'server', 'Program', 'laptop', 'Camera', 'router', 'database']
}

function randomWord(random = Math.random) {
  const cats = Object.keys(WORDS)
  const cat = cats[Math.floor(random() * cats.length)]
  const list = WORDS[cat]
  return { category: cat, word: list[Math.floor(random() * list.length)] }
}

const masked = (word, guessed) => [...word].map((c) => (guessed.has(c) ? c.toUpperCase() : '＿')).join(' ')
const solved = (word, guessed) => [...word].every((c) => guessed.has(c))

module.exports = { WORDS, randomWord, masked, solved }
