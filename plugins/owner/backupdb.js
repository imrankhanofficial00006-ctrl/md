// cr: Abdul MD
// feature izafi Abdul MD (owner/backupdb)
module.exports = require('../../lib/adapter/e9.js').plugin("owner/backupdb", {"command":["delbackup","getbackup","listbackup","restoredb","setbackup"],"category":"owner","desc":"Feature backupdb","usage":".delbackup","owner":true})
