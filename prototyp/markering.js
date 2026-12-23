// Som ett vanligt spel: ingen markering av text, ingen meny vid långtryck
// eller högerklick och inga bilder som går att dra iväg.
// Själva markeringen stängs av i style.css (user-select).
for (const typ of ['selectstart', 'contextmenu', 'dragstart'])
  addEventListener(typ, e => { if (!(e.target instanceof Element && e.target.closest('input'))) e.preventDefault(); }, true);      // utom i ett fält man skriver i
