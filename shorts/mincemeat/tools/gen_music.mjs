// node tools/gen_music.mjs audio/music_plan.json audio/score_v1  -> one ElevenLabs music render from a composition plan
// Refuses to overwrite, so a rerun never charges twice by accident. Reads ELEVENLABS_API_KEY from the project's .env.
import fs from 'node:fs';
import path from 'node:path';
const env = fs.readFileSync(path.resolve(import.meta.dirname, '../.env'), 'utf8');
const KEY = env.match(/ELEVENLABS_API_KEY\s*=\s*"?([^"\s]+)/)?.[1];
const [planPath, out] = process.argv.slice(2);
if (fs.existsSync(out + '.mp3')) { console.log('exists, refusing to regenerate'); process.exit(1); }
const r = await fetch('https://api.elevenlabs.io/v1/music?output_format=mp3_44100_192', { method: 'POST', headers: { 'xi-api-key': KEY, 'Content-Type': 'application/json' }, body: fs.readFileSync(planPath, 'utf8') });
if (!r.ok) { console.error(r.status, (await r.text()).slice(0, 800)); process.exit(1); }
fs.writeFileSync(out + '.mp3', Buffer.from(await r.arrayBuffer()));
console.log('ok', out + '.mp3');
