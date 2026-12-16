// node tools/export-narration.mjs  →  schreibt narration/<id>.txt und narration/ALLE.md
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
import { loadModules } from './load-modules.mjs';
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const mods = loadModules(root); const out = path.join(root, 'narration'); fs.mkdirSync(out, { recursive: true });
let all = '# Sprechertexte der TI-Lernwelt\n\nJe Modul ein Text. Dateiname = Modul-ID = Name der Audiodatei unter audio/.\n';
for (const m of mods) { fs.writeFileSync(path.join(out, m.id + '.txt'), m.narration.trim() + '\n'); all += `\n## ${m.id} – ${m.title}\n\n${m.narration.trim()}\n`; }
fs.writeFileSync(path.join(out, 'ALLE.md'), all);
const words = mods.reduce((n, m) => n + m.narration.split(/\s+/).length, 0);
console.log(`${mods.length} Texte, ${words} Wörter, ca. ${Math.round(words / 140)} Minuten Sprechzeit, ca. ${mods.reduce((n, m) => n + m.narration.length, 0)} Zeichen.`);
