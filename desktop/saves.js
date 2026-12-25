// Reads and writes the save file. Plain Node, so tests can run it without Electron.
const fs = require('fs'), path = require('path');
const good = t => { try { const j = JSON.parse(t); return !!j && typeof j === 'object'; } catch (e) { return false; } };
const text = f => { try { return fs.readFileSync(f, 'utf8'); } catch (e) { if (e.code === 'ENOENT') return null; throw e; } };

// Returns the saved game as text, or null for a new player. A damaged file is set aside, and the
// copy from the last good start is used instead.
function read(file) {
  const spare = file + '.bak', now = text(file);
  if (now !== null && good(now)) { fs.copyFileSync(file, spare); return now; }
  if (now !== null) fs.renameSync(file, `${file}.damaged-${Date.now()}`);
  const last = text(spare);
  return last !== null && good(last) ? last : null;
}

// Writes to a temporary file first, so a crash or power cut can't leave half a save.
function write(file, t) {
  if (typeof t !== 'string' || !good(t)) throw Error('not a save');
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const tmp = file + '.tmp', fd = fs.openSync(tmp, 'w');
  try { fs.writeSync(fd, t); fs.fsyncSync(fd); } finally { fs.closeSync(fd); }
  fs.renameSync(tmp, file);
}
module.exports = { read, write };
