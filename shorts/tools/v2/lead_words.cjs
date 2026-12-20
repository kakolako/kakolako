// node tools/v2/lead_words.cjs <project>: film/src/words.json = the committed words 1 s later; for a project with a 45 s cut,
// the words dropped from the cut are flagged "cut" (no caption, no jolt), so the picture can be cut from the full render.
const fs = require('fs'), cp = require('child_process'), P = process.argv[2];
const W = JSON.parse(cp.execSync(`git show HEAD:shorts/${P}/film/src/words.json`, { maxBuffer: 1 << 26 }).toString());
const sp = `${P}/short/words_short.json`; const S = fs.existsSync(sp) ? JSON.parse(fs.readFileSync(sp, 'utf8')) : null;
if (S && S.length !== W.length) throw new Error('slot mismatch');
W.forEach((w, i) => { w.s = +(w.s + 1).toFixed(3); w.e = +(w.e + 1).toFixed(3); if (S && S[i].cut) w.cut = true; else delete w.cut; });
fs.writeFileSync(`${P}/film/src/words.json`, JSON.stringify(W).replace(/\},\{/g, '},\n{'));
console.log('words', P, W.length, 'cut', W.filter((w) => w.cut).length);
