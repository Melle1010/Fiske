// ================= VAD MAN KAN VÄLJA PÅ BÅTEN (data) =================
// Allt är ren dekoration: inget här ändrar fart, tur, pengar eller något annat, och inget kostar pengar.
// Man låser upp saker genom att spela. Kraven räknas ut ur det som redan finns i det sparade spelet, så den som har
// spelat länge får allt som hen redan har förtjänat direkt. Det man har låst upp kan aldrig försvinna.
//
// krav (saknas = går att välja från början):
//   { arter: n }        n olika arter i indexet          { omrade: id }     området är upplåst
//   { sjo: id }         alla arter i sjön är fångade     { look: id }       har fångat en fisk med det utseendet
//   { boss: id }        har fångat bossen                { haj: true }      hajen har varit framme

// m = färgen på mönstret, vald så att det alltid syns. yta = [metall, matthet, skimmer (1 = pärlemor, 2 = norrsken)]
export const FARGER = [
  { id: 'original', namn: 'Original' },
  { id: 'vit', namn: 'Vit', hex: '#f1f0ea', m: '#1d4e86' },
  { id: 'himmel', namn: 'Ljusblå', hex: '#58a8dc', m: '#ffffff' },
  { id: 'marin', namn: 'Marinblå', hex: '#1b3f78', m: '#ffffff' },
  { id: 'turkos', namn: 'Turkos', hex: '#129a9c', m: '#ffffff' },
  { id: 'gron', namn: 'Grön', hex: '#26774a', m: '#f6eec9' },
  { id: 'gul', namn: 'Solgul', hex: '#f4b71c', m: '#17335e' },
  { id: 'orange', namn: 'Orange', hex: '#e8641c', m: '#ffffff' },
  { id: 'rod', namn: 'Röd', hex: '#c4202a', m: '#ffffff' },
  { id: 'rosa', namn: 'Rosa', hex: '#e8659a', m: '#ffffff' },
  { id: 'lila', namn: 'Lila', hex: '#6d3bb0', m: '#ffe08a' },
  { id: 'svart', namn: 'Svart', hex: '#1a1d23', m: '#ffcc47' },
  { id: 'silver', namn: 'Silver', hex: '#e9edf1', m: '#1b3f78', yta: [1, .24, 0], krav: { look: 'silvrig' } },
  { id: 'guld', namn: 'Guld', hex: '#ffcb62', m: '#7d1420', yta: [1, .22, 0], krav: { look: 'guldig' } },
  { id: 'parlemor', namn: 'Pärlemor', hex: '#ece6ee', m: '#6d3bb0', yta: [.15, .2, 1], krav: { look: 'diamant' } },
  { id: 'norrsken', namn: 'Norrsken', hex: '#0f8f7a', m: '#ffffff', yta: [.35, .24, 2], krav: { look: 'norrsken' } },
];
// mönstrets färg när båten har sin vanliga färg
export const ORIGINAL_M = { traeka: '#f7f1e2', plast: '#1d4e86', alu: '#1b3f78', snabb: '#ffffff', fiskebat: '#f6eec9', lyx: '#f4dca0' };

export const MONSTER = [
  { id: 'inget', namn: 'Inget' },
  { id: 'rand', namn: 'Rand' },
  { id: 'dubbel', namn: 'Två ränder' },
  { id: 'vagor', namn: 'Vågor' },
  { id: 'rutor', namn: 'Rutor' },
  { id: 'fjall', namn: 'Fiskfjäll', krav: { arter: 25 } },
  { id: 'blixt', namn: 'Blixt', krav: { arter: 40 } },
  { id: 'lagor', namn: 'Lågor', krav: { arter: 60 } },
  { id: 'hajgap', namn: 'Hajgap', krav: { haj: true } },
];
export const FLAGGOR = [
  { id: 'ingen', namn: 'Ingen' },
  { id: 'sverige', namn: 'Sverige' },
  { id: 'fiske', namn: 'Fiskeflaggan' },
  { id: 'skane', namn: 'Skåne' },
  { id: 'finland', namn: 'Finland' },
  { id: 'norge', namn: 'Norge' },
  { id: 'danmark', namn: 'Danmark' },
  { id: 'mal', namn: 'Målflagga', krav: { arter: 30 } },
  { id: 'regnbage', namn: 'Regnbåge', krav: { look: 'regnbage' } },
  { id: 'pirat', namn: 'Pirat', krav: { haj: true } },
  { id: 'guld', namn: 'Guldflagga', krav: { arter: 100 } },
];
// Tre får plats: fören och de två hörnen på akterbänken.
export const TROFEER = [
  { id: 'rekord', namn: 'Din tyngsta fisk' },
  { id: 'pokal-skog', namn: 'Skogstjärnens pokal', krav: { sjo: 'skogstjarnen' } },
  { id: 'pokal-hem', namn: 'Hemsjöns pokal', krav: { sjo: 'hemsjon' } },
  { id: 'gadda', namn: 'Storgäddan', krav: { boss: 'storgadda' } },
  { id: 'haj', namn: 'Hajkäften', krav: { haj: true } },
  { id: 'pokal-stor', namn: 'Storsjöns pokal', krav: { sjo: 'storsjon' } },
  { id: 'mal', namn: 'Jättemalen', krav: { boss: 'jattemal' } },
  { id: 'stor', namn: 'Urstören', krav: { boss: 'urstor' } },
  { id: 'pokal-hav', namn: 'Havets pokal', krav: { sjo: 'havet' } },
];
// Varje pryl har en egen plats, så alla får vara med samtidigt.
export const PRYLAR = [
  { id: 'livboj', namn: 'Livboj' },
  { id: 'fika', namn: 'Fikakorg' },
  { id: 'blommor', namn: 'Blomlåda', krav: { omrade: 'skogstjarnen' } },
  { id: 'lykta', namn: 'Lykta', krav: { omrade: 'storsjon' }, ljus: true },
  { id: 'hav', namn: 'Håv', krav: { omrade: 'myrtjarnen' } },
  { id: 'slinga', namn: 'Ljusslinga', krav: { omrade: 'langsjon' }, ljus: true },
  { id: 'ankare', namn: 'Ankare', krav: { omrade: 'skargarden' } },
  { id: 'mas', namn: 'Fiskmås', krav: { omrade: 'havet' } },
];
export const PLATSER = 3;

const NAMN = { hemsjon: 'Hemsjön', skogstjarnen: 'Skogstjärnen', storsjon: 'Storsjön', myrtjarnen: 'Myrtjärnen', langsjon: 'Långsjön', fjallsjon: 'Fjällsjön', skargarden: 'Skärgården', havet: 'Havet',
  silvrig: 'en silvrig fisk', guldig: 'en guldig fisk', diamant: 'en diamantfisk', regnbage: 'en regnbågsfisk', norrsken: 'en norrskensfisk', storgadda: 'Storgäddan', jattemal: 'Jättemalen', urstor: 'Urstören' };
// { klar, text, nu, mal } för en sak. s = det som behövs ur det sparade spelet (se demo.js)
export function kravFor(sak, s) {
  const k = sak.krav; if (!k) return { klar: true };
  if (k.arter) return { klar: s.arter >= k.arter, text: `Fånga ${k.arter} olika arter`, nu: Math.min(s.arter, k.arter), mal: k.arter };
  if (k.omrade) return { klar: !!s.omraden[k.omrade], text: `Lås upp ${NAMN[k.omrade]}` };
  if (k.sjo) { const [nu, mal] = s.sjoar[k.sjo]; return { klar: nu >= mal, text: k.sjo === 'havet' ? 'Fånga alla arter i Havet' : `Fånga alla arter i ${NAMN[k.sjo]}`, nu, mal }; }
  if (k.look) return { klar: s.utseenden.includes(k.look), text: `Fånga ${NAMN[k.look]}` };
  if (k.boss) return { klar: s.bossar.includes(k.boss), text: `Fånga ${NAMN[k.boss]}` };
  if (k.haj) return { klar: s.haj, text: 'Möt hajen' };
}

// ---------- mönstren, ritade på båtens sida ----------
// Bilden är 2048 x 250: vänster = aktern, höger = fören, överkanten = relingen, nederkanten = under vattnet.
export function ritaSida(x, W, H, farg, monster, original) {
  x.clearRect(0, 0, W, H);
  if (farg.hex) { x.fillStyle = farg.hex; x.fillRect(0, 0, W, H); }
  const m = farg.m || original; x.fillStyle = x.strokeStyle = m; x.lineJoin = x.lineCap = 'round';
  const band = (y, h) => x.fillRect(0, y, W, h);
  switch (monster) {
    case 'rand': band(H * .24, H * .17); break;
    case 'dubbel': band(H * .2, H * .12); band(H * .39, H * .055); break;
    case 'vagor': {
      const vag = (y, a, l, f) => { x.beginPath(); x.moveTo(0, H); for (let i = 0; i <= W; i += 6) x.lineTo(i, y - a * (Math.sin(i / l + f) + .35 * Math.sin(i / l * 2 + f * 2))); x.lineTo(W, H); x.fill(); };
      x.globalAlpha = .45; vag(H * .42, 19, 34, 1.2); x.globalAlpha = 1; vag(H * .6, 17, 34, 0); break;
    }
    case 'rutor': { const s = H * .125; for (let i = 0; i * s < W; i++) for (let j = 0; j < 2; j++) if ((i + j) % 2) x.fillRect(i * s, H * .18 + j * s, s + .5, s + .5); band(H * .18 - 5, 5); band(H * .18 + 2 * s, 5); break; }
    case 'fjall': {
      const r = 34; x.lineWidth = 5.5;
      for (let j = -1; j * r * .78 < H + r; j++) for (let i = -1; i * r * 1.9 < W + r; i++) { const cx = i * r * 1.9 + (j % 2 ? r * .95 : 0), cy = j * r * .78, t = Math.max(0, Math.min(1, (cx / W - .12) / .5)); if (t <= 0) continue; x.globalAlpha = .16 * t; x.beginPath(); x.arc(cx, cy, r, 0, Math.PI); x.fill(); x.globalAlpha = .85 * t; x.beginPath(); x.arc(cx, cy, r, .12, Math.PI - .12); x.stroke(); }
      x.globalAlpha = 1; break;
    }
    case 'blixt': {
      x.beginPath(); const p = [[.97, .30], [.70, .20], [.73, .38], [.46, .24], [.49, .43], [.2, .27], [.23, .45], [.02, .34]], q = [[.02, .39], [.27, .62], [.24, .44], [.54, .60], [.51, .42], [.79, .54], [.76, .37], [.97, .30]];
      [...p, ...q].forEach(([u, v], i) => i ? x.lineTo(u * W, v * H) : x.moveTo(u * W, v * H)); x.fill(); break;
    }
    case 'lagor': {                          // tungor från fören, tre färger ovanpå varandra
      const spets = [[.46, .1], [.27, .37], [.5, .6], [.34, .88]], hak = [[.76, .25], [.68, .5], [.74, .75]];
      for (const [f, k] of [['#b3140f', 1], ['#f0641a', .8], ['#ffd34a', .56]]) {
        const X = u => W * (1 - (1 - u) * k), Y = v => H * (.5 + (v - .5) * (.4 + .6 * k)), kurva = (a, b, c, d, e, g) => x.bezierCurveTo(X(a), Y(b), X(c), Y(d), X(e), Y(g));
        x.fillStyle = f; x.beginPath(); x.moveTo(W, Y(-.06)); let [pu, pv] = [1, -.06];
        spets.forEach(([u, v], i) => {
          kurva(i ? pu - .005 : .9, i ? pv + .12 : -.02, u + .2, v + (i % 2 ? .1 : -.06), u, v);
          const [hu, hv] = hak[i] || [1, 1.06]; kurva(u + .12, v + (i % 2 ? -.02 : .06), hak[i] ? hu - .01 : .85, hv - .11, hu, hv); [pu, pv] = [hu, hv];
        }); x.lineTo(W, Y(1.06)); x.fill();
      }
      break;
    }
    case 'hajgap': {
      const X = u => W * u, Y = v => H * v; x.fillStyle = '#7d1018'; x.strokeStyle = '#14161a'; x.lineWidth = 7;
      const gap = () => { x.beginPath(); x.moveTo(X(1), Y(.44)); x.quadraticCurveTo(X(.86), Y(.46), X(.68), Y(.36)); x.quadraticCurveTo(X(.7), Y(.6), X(.8), Y(.76)); x.quadraticCurveTo(X(.9), Y(.86), X(1), Y(.84)); }; gap(); x.fill();
      x.save(); gap(); x.lineTo(X(1), Y(.44)); x.clip(); x.fillStyle = '#ffffff';
      for (let i = 0; i < 12; i++) { const u = .7 + i * .0262, y = .37 + .085 * Math.min(1, i / 7); x.beginPath(); x.moveTo(X(u - .014), Y(y - .06)); x.lineTo(X(u + .014), Y(y - .04)); x.lineTo(X(u + .002), Y(y + .15)); x.fill(); }
      for (let i = 0; i < 10; i++) { const u = .745 + i * .0262, y = .70 + .15 * Math.sin(Math.min(1, i / 6) * 1.5); x.beginPath(); x.moveTo(X(u - .013), Y(y + .06)); x.lineTo(X(u + .013), Y(y + .08)); x.lineTo(X(u + .001), Y(y - .12)); x.fill(); }
      x.restore(); gap(); x.stroke();
      x.fillStyle = '#ffffff'; x.beginPath(); x.ellipse(X(.80), Y(.2), 34, 21, .12, 0, 7); x.fill(); x.lineWidth = 6; x.stroke(); x.fillStyle = '#14161a'; x.beginPath(); x.arc(X(.804), Y(.205), 12, 0, 7); x.fill();
      x.lineWidth = 6; x.strokeStyle = m; for (const k of [0, 1, 2]) { x.beginPath(); x.moveTo(X(.60 - k * .018), Y(.24)); x.quadraticCurveTo(X(.588 - k * .018), Y(.42), X(.60 - k * .018), Y(.6)); x.stroke(); }
      break;
    }
  }
  x.globalAlpha = 1;
}
