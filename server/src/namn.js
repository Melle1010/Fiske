// Namnen är självvalda och syns för andra spelare. Här städas de, och fula namn och telefonnummer byts mot "Fiskare".
// Filtret är enkelt: det stoppar det vanligaste, inte allt. Spelaren själv ser alltid sitt eget namn.
export const RESERV = 'Fiskare';
const MAX = 16;
// ord som inte får finnas någonstans i namnet
const DELAR = ['fitta', 'fittor', 'kuk', 'knull', 'porr', 'porn', 'penis', 'vagina', 'slampa', 'bögjäv', 'jävla', 'javla', 'jävel', 'javel',
  'neger', 'nigger', 'nigga', 'blatte', 'svartskalle', 'nazi', 'hitler', 'siegheil', 'pedofil', 'våldtä', 'mongo', 'fuck', 'bitch', 'whore',
  'cunt', 'faggot', 'asshole', 'dildo', 'runka', 'arsle', 'rövhål', 'självmord', 'terrorist'];
// ord som finns inne i vanliga ord (kanal, Thora, sexton, bog) och därför bara stoppas när de står för sig själva
const ORD = ['hora', 'horor', 'bög', 'bögar', 'fag', 'anal', 'anus', 'sex', 'cock', 'rape', 'luder', 'röv', 'cp', 'kkk', 'tits', 'bajs'];
const SIFFROR = { 0: 'o', 1: 'i', 3: 'e', 4: 'a', 5: 's', 7: 't', '@': 'a', $: 's', '!': 'i' };

export function rentNamn(text) {
  if (typeof text !== 'string') return RESERV;
  const namn = [...text.slice(0, 100).normalize('NFC').replace(/[^\p{L}\p{N}\p{Emoji_Presentation} _'!?&-]/gu, '').replace(/\s+/g, ' ').trim()].slice(0, MAX).join('').trim();
  if (!/[\p{L}\p{N}]/u.test(namn) || (namn.match(/\p{N}/gu) || []).length > 6) return RESERV;
  const byt = t => t.toLowerCase().replace(/[013457@$!]/g, c => SIFFROR[c]);
  const bokstaver = t => t.replace(/[^\p{L}]/gu, '');
  const ihop = bokstaver(byt(namn)), former = [ihop, bokstaver(namn.toLowerCase()), ihop.replace(/(.)\1{2,}/gu, '$1'), ihop.replace(/(.)\1{2,}/gu, '$1$1')];
  if (DELAR.some(d => former.some(f => f.includes(d)))) return RESERV;
  const ord = namn.replace(/(\p{Ll})(?=\p{Lu})/gu, '$1 ').split(/[^\p{L}\p{N}@$!]+/u).flatMap(o => [bokstaver(byt(o)), bokstaver(o.toLowerCase())]);
  if (ord.some(o => ORD.includes(o)) || ORD.includes(ihop)) return RESERV;
  return namn;
}
