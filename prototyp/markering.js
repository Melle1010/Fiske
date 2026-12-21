// Som ett vanligt spel: ingen markering av text, ingen meny vid långtryck
// eller högerklick och inga bilder som går att dra iväg.
// Själva markeringen stängs av i style.css (user-select).
for (const typ of ['selectstart', 'contextmenu', 'dragstart'])
  addEventListener(typ, e => e.preventDefault(), true);
