// Erzeugt Sprecher-Audio mit der ElevenLabs-API. Der API-Schlüssel kommt NUR aus der Umgebung, nie ins Repository.
//   ELEVENLABS_API_KEY=… ELEVENLABS_VOICE_ID=… node tools/generate-audio.mjs [modul-id …]
// Ohne Modul-IDs werden alle Module erzeugt, vorhandene Dateien übersprungen (--force überschreibt).
// Optional: ELEVENLABS_MODEL (Standard eleven_multilingual_v2), VOICE_NAME (Anzeige im Player).
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
import { loadModules } from './load-modules.mjs';
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const KEY = process.env.ELEVENLABS_API_KEY, VOICE = process.env.ELEVENLABS_VOICE_ID;
const MODEL = process.env.ELEVENLABS_MODEL || 'eleven_multilingual_v2';
if (!KEY || !VOICE) { console.error('Bitte ELEVENLABS_API_KEY und ELEVENLABS_VOICE_ID als Umgebungsvariablen setzen.'); process.exit(1); }
const args = process.argv.slice(2), force = args.includes('--force'), only = args.filter(a => !a.startsWith('--'));
const mods = loadModules(root).filter(m => !only.length || only.includes(m.id));
const dir = path.join(root, 'audio'); fs.mkdirSync(dir, { recursive: true });
const manifestPath = path.join(dir, 'manifest.js');
let man = { voice: process.env.VOICE_NAME || null, files: {} };
try { man = JSON.parse(fs.readFileSync(manifestPath, 'utf8').match(/=\s*(\{[\s\S]*\});/)[1]); if (process.env.VOICE_NAME) man.voice = process.env.VOICE_NAME; } catch (_) {}
for (const m of mods) {
  const file = path.join(dir, m.id + '.mp3');
  if (fs.existsSync(file) && !force) { man.files[m.id] = 'audio/' + m.id + '.mp3'; console.log('vorhanden', m.id); continue; }
  const res = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${encodeURIComponent(VOICE)}?output_format=mp3_44100_128`, {
    method: 'POST', headers: { 'xi-api-key': KEY, 'Content-Type': 'application/json', Accept: 'audio/mpeg' },
    body: JSON.stringify({ text: m.narration.trim(), model_id: MODEL, language_code: 'de', voice_settings: { stability: 0.5, similarity_boost: 0.75 } })
  });
  if (!res.ok) { console.error('Fehler', m.id, res.status, await res.text()); process.exit(1); }
  fs.writeFileSync(file, Buffer.from(await res.arrayBuffer())); man.files[m.id] = 'audio/' + m.id + '.mp3'; console.log('erzeugt', m.id);
  fs.writeFileSync(manifestPath, `/* Von tools/generate-audio.mjs geschrieben */\nwindow.TIW_AUDIO = ${JSON.stringify(man, null, 1)};\n`);
}
fs.writeFileSync(manifestPath, `/* Von tools/generate-audio.mjs geschrieben */\nwindow.TIW_AUDIO = ${JSON.stringify(man, null, 1)};\n`);
console.log('Fertig. Manifest aktualisiert.');
