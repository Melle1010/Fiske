// Läser in bossarna och sagofiskarna från spelets egen kod (../prototyp/boss.js och saga.js), för verktyget och testet.
import fs from 'node:fs';
import vm from 'node:vm';
import { VARLDEN } from './karta.mjs';
export function bossarna() {
  const window = VARLDEN ? { VARLD: VARLDEN } : {}, ctx = vm.createContext({ window, console });
  for (const f of ['schema.js', 'saga.js', 'bossplatser.js', 'boss.js']) { const fil = new URL('../../prototyp/' + f, import.meta.url); if (fs.existsSync(fil)) vm.runInContext(fs.readFileSync(fil, 'utf8'), ctx); }
  return { ...window.Boss, SAGOR: window.Saga.FISKAR };
}
