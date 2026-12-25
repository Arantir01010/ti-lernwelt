// Lädt alle Module ohne Browser (für Export und Audio-Erzeugung)
import fs from 'node:fs'; import path from 'node:path'; import vm from 'node:vm';
export const loadModules = root => loadTI(root).ordered();
export function loadTI(root) {
  const ctx = { window: {}, console }; ctx.window = ctx; vm.createContext(ctx);
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  const files = [...html.matchAll(/<script src="((?:js\/icons|js\/core|data|modules)[^"]+)"/g)].map(m => m[1]);
  for (const f of files) vm.runInContext(fs.readFileSync(path.join(root, f), 'utf8').replace(/^const (S|U|GUT|WARN|BOX|DEEP|ZUL|ML|SIM|MAP3D) =/gm, 'var $1 ='), ctx, { filename: f });
  return ctx.TI;
}
