// ================= LYCKOPRISER: liveeventet där varje fisk får sin egen bonus =================
// Melvin 2026-12-23: det ska vara slump i hur mycket mer fiskarna är värda. Under liveeventet Lyckopriser (live.js) lottas därför bonusen för varje
// fisk: oftast lite och någon gång dubbelt upp. Styrkan på eventet är hur mycket det blir i genomsnitt. Aldrig mindre än +5 %.
// Melvin samma dag: Lyckopriser ska vara mycket mindre bra. Det var 40–100 % i snitt och upp till 2 000 %, nu är det 10–25 % (schema.js) och högst 205 %.
//
//   ge(fiskar, slump)  lägger på bonusen när fiskarna är uppe (bat.js). f.lycka = vad fisken var värd innan. Saknas det var det inget event, så gamla
//                      sparade spel påverkas inte. slump = egen slump (bossarna), så att det inte går att ladda om spelet och få en ny bonus
//   folj(el, f)        guldlappen bredvid ordet Värd på fångstkortet (app.js visaFangst): priset räknas upp till f.lycka, lappen slår ner och priset hoppar
//   bonus(mer, slump)  lottar en bonus. mer = genomsnittet, båda som andel (.2 = 20 %). balans/simulera.js räknar med samma
(() => {
const SPRIDNING = 1.6, SNITT = 1.4296, HOGST = 10, MINST = .05;      // SNITT = genomsnittet av (-ln u) ^ 1,6
const bonus = (mer, slump = Math.random) => MINST + Math.max(0, mer - MINST) * Math.min(HOGST, (-Math.log(1 - slump())) ** SPRIDNING / SNITT);
function ge(fiskar, slump) {
  const mer = window.LIVE ? window.LIVE.mer('lycka') - 1 : 0; if (!(mer > 0)) return;
  for (const f of fiskar) { f.lycka = f.pris; f.pris = Math.max(f.pris + 1, Math.round(f.pris * (1 + bonus(mer, slump)))); }
}
const GULD = ['#ffffff', '#fff1a8', '#f7c948', '#e5a910'];
function folj(el, f) {
  if (!(f.lycka > 0) || f.lycka >= f.pris) return null;
  const p = Math.round((f.pris / f.lycka - 1) * 100), text = `+${p.toLocaleString('sv-SE')}\u00a0%`, stor = p >= 100;
  const { rad, plats } = window.Regnbonus.lapp(el, text, `${p} procent mer för att det är Lyckopriser`, 'ly-lapp');
  let nar = null, klar = false;
  function landa(rorelse) {
    if (klar || !el.isConnected) return;
    klar = true; rad.classList.add('rb-pa', 'rb-klar'); if (!rorelse) return;
    plats.animate([{ transform: 'scale(2.4) rotate(-14deg)', opacity: 0 }, { transform: 'scale(.86) rotate(-3deg)', opacity: 1, offset: .45 }, { transform: `scale(${stor ? 1.3 : 1.12}) rotate(-2deg)`, offset: .7 }, { transform: 'none' }], { duration: stor ? 620 : 420, easing: 'ease-out' });
    const r = plats.getBoundingClientRect(); window.SPEL.burst(r.left + r.width / 2, r.top + r.height / 2, stor ? 34 : 12, { farger: GULD, form: 'stjarna', fart: stor ? 9 : 5.5, g: .12, st: stor ? 9 : 6.5, liv: stor ? 60 : 36 });
  }
  return {
    grund: f.lycka, antal: 1,
    droppe: () => nar ||= new Promise(r => setTimeout(() => { landa(true); r(); }, 380)),
    klar: () => landa(false),
  };
}
window.Lycka = { bonus, ge, folj };
})();
