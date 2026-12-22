// Läser in bossarna från spelets egen kod (../prototyp/boss.js), för verktyget och testet.
import fs from 'node:fs';
import vm from 'node:vm';
export function bossarna() {
  const window = {}, ctx = vm.createContext({ window, console });
  for (const f of ['bossplatser.js', 'boss.js']) { const fil = new URL('../../prototyp/' + f, import.meta.url); if (fs.existsSync(fil)) vm.runInContext(fs.readFileSync(fil, 'utf8'), ctx); }
  return window.Boss;
}
