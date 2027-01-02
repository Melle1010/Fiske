// Spelets text på engelska: 'svenska': 'English'. Hur det fungerar står överst i sprak.js, och arternas namn ligger i en-arter.js.
// {} är värdena i tur och ordning, {1} det andra (när ordningen är en annan) och {0?fish|fishes} väljer ord efter om det första är 1.
// node test/sprak.js säger till om något saknas eller inte används längre.
SPRAK.lagg({
  // ---------- flikarna och sidorna (index.html) ----------
  'Båt': 'Boat', 'Butik': 'Shop', 'Hinken': 'Bucket', 'Akvarium': 'Aquarium', 'Index': 'Index',
  'En stor karta med sjöar, åar och hav sedd uppifrån, med din båt. Tryck på vattnet så åker båten dit, eller håll inne för att styra.': 'A large map of lakes, rivers and sea seen from above, with your boat. Tap the water and the boat goes there, or hold to steer.',
  'Ditt akvarium med fiskar som simmar': 'Your aquarium with fish swimming in it',
  'Spön': 'Rods', 'Beten': 'Baits', 'Båtar': 'Boats', 'Tom': 'Empty', 'Sälj alla': 'Sell all', 'Fiskar': 'Fish', 'Troféer': 'Trophies', 'Fiskeindex': 'Fish index',
  'Språk': 'Language',
  '0 av 8 platser': '0 of 8 spaces', '0 av 124 arter': '0 of 124 species', '0 %': '0%',

  // ---------- att fiska ----------
  'Kasta': 'Cast', 'Vänta': 'Wait', 'Dra upp': 'Reel in', 'Sluta fiska': 'Stop fishing', 'Tillbaka': 'Back', 'Sluta autofiska': 'Stop auto-fishing',
  '{} fisk': '{} fish', '{} fiskar': '{} fish',
  'Något otroligt nappar…': 'Something incredible is biting…', 'Något stort nappar…': 'Something big is biting…', 'Något ovanligt nappar…': 'Something unusual is biting…',

  // ---------- fångstkortet ----------
  'NY ART!': 'NEW SPECIES!', 'Ny art i fiskeindexet!': 'New species in the fish index!', 'Fångst': 'Catch',
  'Vanlig fångst': 'Common catch', 'Ovanlig fångst!': 'Uncommon catch!', 'Sällsynt fångst!': 'Rare catch!', 'Mycket sällsynt!': 'Very rare!', 'EPISK FÅNGST!': 'EPIC CATCH!', 'LEGENDARISK!': 'LEGENDARY!', 'JACKPOTT!!!': 'JACKPOT!!!',
  'Vanligt byte': 'Common trade', 'Ovanligt byte!': 'Uncommon trade!', 'Sällsynt byte!': 'Rare trade!', 'EPISKT BYTE!': 'EPIC TRADE!', 'LEGENDARISKT!': 'LEGENDARY!',
  'SAGOFISK!': 'FABLED FISH!', 'NIVÅ {}-BOSS FÅNGAD!': 'LEVEL {} BOSS CAUGHT!', 'BOSSEN ÄR FÅNGAD!': 'BOSS CAUGHT!', 'NÄSTAN OMÖJLIG!!!': 'NEARLY IMPOSSIBLE!!!',
  'Du fick {}!': 'You got {}!', 'Ny i indexet!': 'New in the index!', 'Ny kombination!': 'New combination!', 'NY': 'NEW',
  'Din största hittills!': 'Your biggest yet!', 'Din största {} hittills!': 'Your biggest {} yet!', 'Förra rekordet: {}': 'Previous record: {}',
  'Vikt': 'Weight', 'Värd': 'Worth', 'Behåll': 'Keep', 'Sälj': 'Sell', '{} ton': '{} tonnes',
  '{} procent mer för en ny art': '{} percent more for a new species', '{} procent mer för en boss': '{} percent more for a boss', '{} procent mer för att det är Lyckopriser': '{} percent more because of Lucky prices',
  '{} procent mer för vattnet den fångades i': '{} percent more for the water it was caught in', '{} procent mer för dina pokaler': '{} percent more for your trophies', '{} procent mer för att det regnade': '{} percent more because it was raining',
  '{} procent mer sammanlagt': '{} percent more in total', '{} procent mer för dina spön, beten och båtar': '{} percent more for your rods, baits and boats', 'All fisk är värd {} mer': 'All fish are worth {} more',

  // ---------- sällsynthet och varianter (app.js) ----------
  'Vanlig art': 'Common species', 'Ovanlig art': 'Uncommon species', 'Sällsynt art': 'Rare species', 'Mycket sällsynt art': 'Very rare species', 'Legendarisk art': 'Legendary species',
  'Vanlig här': 'Common here', 'Ovanlig här': 'Uncommon here', 'Sällsynt här': 'Rare here', 'Mycket sällsynt här': 'Very rare here', 'Legendarisk här': 'Legendary here',
  'Liten': 'Small', 'Normal': 'Normal', 'Stor': 'Large', 'Gigantisk': 'Gigantic', 'Kolossal': 'Colossal', 'Astronomisk': 'Astronomical', 'Galaktisk': 'Galactic',
  'Vanlig': 'Common', 'Mörk': 'Dark', 'Albino': 'Albino', 'Silvrig': 'Silvery', 'Fläckig': 'Spotted', 'Glittrig': 'Glittery', 'Kristall': 'Crystal', 'Guldig': 'Golden', 'Glödande': 'Glowing', 'Regnbåge': 'Rainbow', 'Diamant': 'Diamond', 'Norrsken': 'Northern lights',
  'Vild': 'Wild', 'Djuphavs': 'Deep-sea', 'Frusen': 'Frozen', 'Spöklik': 'Ghostly', 'Uråldrig': 'Ancient', 'Månfisk': 'Moonlit', 'Stormfödd': 'Stormborn', 'Mytisk': 'Mythical', 'Kunglig': 'Royal', 'Gudomlig': 'Divine',

  // ---------- Hinken ----------
  '{} fisk {} {}': '{} fish {} {}', '{} fiskar {} {}': '{} fish {} {}', 'Ångra': 'Undo', 'Fullt': 'Full', 'Inga fiskar än': 'No fish yet', 'Hinken är tom': 'The bucket is empty', 'Här hamnar fiskarna du behåller.': 'The fish you keep end up here.',
  'Åk ut med båten och tryck\u00a0på\u00a0Kasta.': 'Take the boat out and tap\u00a0Cast.', 'Till akvariet': 'To aquarium',

  // ---------- Index och Statistik ----------
  '{} av {} arter': '{} of {} species', '{} av {}': '{} of {}', 'av {}': 'of {}', '{} arter': '{} species', 'Sagofiskar': 'Fabled fish', 'Sagofisk': 'Fabled fish', 'Okänd sagofisk': 'Unknown fabled fish', 'Stäng': 'Close', 'Låst': 'Locked',
  'Statistik': 'Statistics', '{} arter kvar att fånga här': '{} species left to catch here', 'Dina största': 'Your biggest', 'Okänd fisk': 'Unknown fish', 'Varianter du har hittat': 'Variants you have found', 'Största fisken': 'Biggest fish', 'Mest värdefulla': 'Most valuable', 'Fångade fiskar': 'Fish caught', 'Totalt {}': '{} in total', 'Mest fångad': 'Most caught', '{} st': '{} caught',
  'Guldiga arter': 'Golden species', 'Alla kombinationer': 'All combinations', 'Kombinationer': 'Combinations',
  'Fångade': 'Caught', 'Tyngsta': 'Heaviest', 'Bästa värde': 'Best value', 'Först fångad': 'First caught', 'Varianter': 'Variants', 'Storlek': 'Size', 'Utseende': 'Look', 'Ursprung': 'Origin', 'Nr {}': 'No. {}',
  'Du har inte fångat den här sagofisken än.': 'You haven’t caught this fabled fish yet.', 'Du har inte fångat den här arten än.': 'You haven’t caught this species yet.', 'Här finns den': 'Where to find it',
  'Guldig! Du har fångat alla kombinationer.': 'Golden! You have caught every combination.', 'Komplett! Du har hittat alla varianter.': 'Complete! You have found every variant.',
  'Tryck på en variant du har hittat för att se hur den ser ut.': 'Tap a variant you have found to see what it looks like.',
  'söt vatten': 'Freshwater', 'salt vatten': 'Saltwater', 'bräckt vatten': 'Brackish water', 'söt & bräckt vatten': 'Fresh & brackish water', 'bräckt & söt vatten': 'Brackish & fresh water', 'salt & bräckt vatten': 'Salt & brackish water', 'bräckt & salt vatten': 'Brackish & salt water',
  'salt & söt vatten': 'Salt & fresh water', 'söt & salt vatten': 'Fresh & salt water', 'söt, bräckt & salt vatten': 'Fresh, brackish & salt water', 'bräckt, salt & söt vatten': 'Brackish, salt & fresh water', 'salt, bräckt & söt vatten': 'Salt, brackish & fresh water',
  'söt & bräckt (inplanterad) vatten': 'Fresh & brackish water (introduced)', 'söt (inplanterad) vatten': 'Freshwater (introduced)', 'salt, bräckt & söt (mycket sällsynt) vatten': 'Salt, brackish & fresh water (very rare)', 'salt & bräckt (sällsynt) vatten': 'Salt & brackish water (rare)',
  'salt (sällsynt) vatten': 'Saltwater (rare)', 'bräckt & salt (invasiv) vatten': 'Brackish & salt water (invasive)',

  // ---------- troféer (samlingar.js) ----------
  'Dina troféer': 'Your trophies', '{} av {} sjöar klara': '{} of {} lakes complete',
  'Fånga alla arter i en sjö så får du sjöns pokal, och alla fiskar du fångar{} blir värda {} mer.': 'Catch every species in a lake to win its trophy, and all fish you catch{} will be worth {} more.',
  'Du har alla troféer!': 'You have every trophy!', 'Alla fiskar du fångar{} är värda {} mer.': 'All fish you catch{} are worth {} more.', 'Varje ny pokal ger {} till.': 'Each new trophy adds another {}.', 'Alla fiskar värda {} mer': 'All fish worth {} more',
  'Diplom': 'Diploma', '{} har fångat {}alla {} arter {}': '{} has caught {}all {} species {}',
  'Bara {} kvar': 'Only {} left', 'Alla {} arter fångade': 'All {} species caught', 'Alla {} arter fångade!': 'All {} species caught!', 'Hela {}': 'All of {}', 'All fisk i alla världar är värd {} mer': 'All fish in every world are worth {} more', 'Alla arter ger {} mer i alla världar': 'Every species caught gives {} more in all worlds',
  'Du är här': 'You are here', 'Åk dit': 'Go there', 'Pokalen gör alla fiskar du fångar värda {} mer, för alltid.': 'The trophy makes all fish you catch worth {} more, forever.', 'Fånga alla så får du pokalen, och alla fiskar du fångar blir värda {} mer.': 'Catch them all to win the trophy, and all fish you catch will be worth {} more.',
  '{} av {} i {}': '{} of {} in {}', '{} är klar': '{} is complete', 'Alla fiskar i alla världar är nu {}värda {} mer, för alltid.': 'All fish in every world{}are now worth {} more, forever.', 'Alla fiskar du fångar{} blir nu {}värda {} mer, för alltid.': 'All fish you catch{}{}are now worth {} more, forever.', 'Härligt!': 'Lovely!',

  // ---------- Akvarium ----------
  'Akvariet är fullt ({} fiskar)': 'The aquarium is full ({} fish)', '{} av {} platser': '{} of {} spaces', '{} i timmen': '{} an hour', 'Ger {} i timmen': 'Earns {} an hour', 'Till hinken': 'To bucket', 'Akvariet är tomt': 'The aquarium is empty',
  'Gå till Hinken och tryck på': 'Go to the Bucket and tap', '"Till akvariet" på en fisk du vill spara.': '“To aquarium” on a fish you want to keep.', 'Samlar pengar …': 'Saving up …', 'Hämta {} kr': 'Collect {} kr',

  // ---------- Butik ----------
  'Större fiskar': 'Bigger fish', 'Sällsynta': 'Rare fish', 'Snabbare napp': 'Faster bites', 'Fart': 'Speed', 'Stannar snabbt': 'Stops quickly', 'Fiskar per kast': 'Fish per cast', 'upp till {}': 'up to {}', 'Flera fiskar': 'Extra fish', 'lite oftare': 'a bit more often',
  'All fisk värd': 'All fish worth', '{} i alla världar': '{} in all worlds', 'Du har nu': 'You have now', 'Så mycket bättre': 'How much better', 'Vanligt pris': 'Normal price', 'Låst. Köp {} först.': 'Locked. Buy the {} first.', 'Låst · {}': 'Locked · {}',
  'Du har det bästa spöet': 'You have the best rod', 'Du har det bästa betet': 'You have the best bait', 'Du har den bästa båten': 'You have the best boat',
  '1 spö till väntar': '1 more rod to come', '{} spön till väntar': '{} more rods to come', '1 bete till väntar': '1 more bait to come', '{} beten till väntar': '{} more baits to come', '1 båt till väntar': '1 more boat to come', '{} båtar till väntar': '{} more boats to come',
  'Ändra utseende': 'Change look', 'Används nu': 'In use', 'Använd': 'Use', 'Köp för {}': 'Buy for {}', 'Du köpte {}!': 'You bought the {}!',

  // spön
  'Bambuspö': 'Bamboo rod', 'Ett enkelt spö att börja med.': 'A simple rod to start with.',
  'Glasfiberspö': 'Fibreglass rod', 'Lite större fiskar och lite snabbare napp.': 'Slightly bigger fish and slightly faster bites.',
  'Kastspö med rulle': 'Casting rod with reel', 'Kastar längre. Större fiskar och fler ovanliga.': 'Casts further. Bigger fish and more uncommon ones.',
  'Haspelspö': 'Spinning rod', 'Smidig rulle som aldrig trasslar. Snabbare napp.': 'A smooth reel that never tangles. Faster bites.',
  'Kolfiberspö': 'Carbon rod', 'Lätt och känsligt. Mycket fler sällsynta fiskar.': 'Light and sensitive. Many more rare fish.',
  'Havsspö': 'Sea rod', 'Grovt och starkt. Någon gång får du två fiskar på en gång.': 'Tough and strong. Now and then you get two fish at once.',
  'Trollingspö': 'Trolling rod', 'Två krokar på samma lina. Ibland två fiskar åt gången.': 'Two hooks on one line. Sometimes two fish at a time.',
  'Mästarspöet': 'Master’s rod', 'Byggt för proffs. Fler sällsynta fiskar och ibland flera på kroken.': 'Built for pros. More rare fish, and sometimes several on the hook.',
  'Stormspöet': 'Storm rod', 'Klarar vilka fiskar som helst. Ibland tre fiskar åt gången.': 'Handles any fish at all. Sometimes three fish at a time.',
  'Guldspöet': 'Golden rod', 'Ett spö av rent guld. Allt blir lite magiskt.': 'A rod of solid gold. Everything gets a little magical.',
  'Legendspöet': 'Legend rod', 'Det bästa spöet som finns. Med tur upp till fem fiskar på en gång!': 'The best rod there is. With luck, up to five fish at once!',
  // beten
  'Mask': 'Worm', 'En vanlig mask. Fungerar på det mesta.': 'An ordinary worm. Works on most fish.',
  'Majs': 'Sweetcorn', 'Lite bättre än mask. Fiskarna nappar lite fortare.': 'A little better than worms. Fish bite a little faster.',
  'Fluglarver': 'Maggots', 'Små larver som fiskarna älskar.': 'Little grubs that fish love.',
  'Spinnare': 'Spinner', 'Blänker i vattnet och lockar fler fiskar.': 'Flashes in the water and attracts more fish.',
  'Fluga': 'Fly', 'Lätt och fin. Fler ovanliga fiskar.': 'Light and delicate. More uncommon fish.',
  'Nattkrypare': 'Nightcrawler', 'Stor och saftig daggmask. Lockar större fiskar.': 'A big, juicy earthworm. Attracts bigger fish.',
  'Räkor': 'Prawns', 'Doftar gott. Ibland nappar två fiskar samtidigt.': 'Smells delicious. Sometimes two fish bite at once.',
  'Wobbler': 'Plug', 'Simmar som en riktig fisk.': 'Swims like a real fish.',
  'Pirk': 'Pirk', 'Tung blank metallbit som syns långt.': 'A heavy, shiny piece of metal that can be seen from afar.',
  'Sillbit': 'Herring strip', 'Doftar starkt. Lockar de riktigt stora fiskarna.': 'Smells strong. Attracts the really big fish.',
  'Bläckfisk': 'Squid', 'Lockar konstiga och vackra fiskar från djupet.': 'Attracts strange and beautiful fish from the deep.',
  'Lysande bete': 'Glowing lure', 'Det bästa betet som finns. Lyser i mörkret.': 'The best bait there is. Glows in the dark.',
  // båtar
  'Träeka': 'Rowing boat', 'En stadig roddbåt. Lugn och tyst.': 'A steady rowing boat. Calm and quiet.',
  'Plastbåt': 'Plastic boat', 'Liten motor. Klarar forsen upp till Långsjön.': 'Small engine. Can handle the rapids up to Long Lake.',
  'Aluminiumbåt': 'Aluminium boat', 'Stor motor. Klarar strömmarna ut mot skärgården.': 'Big engine. Can handle the currents out to the archipelago.',
  'Snabbåt': 'Speedboat', 'Snabb och stadig. Tål vågorna ute på havet.': 'Fast and steady. Can take the waves out at sea.',
  'Fiskebåt': 'Fishing boat', 'En riktig arbetsbåt för långa dagar på sjön.': 'A real workboat for long days on the water.',
  'Mahognybåten': 'Mahogany boat', 'Blank mahogny och stor motor. Den finaste båten som finns.': 'Polished mahogany and a big engine. The finest boat there is.',

  // ---------- områden (karta.js, omraden.js) ----------
  'Hemsjön': 'Home Lake', 'Lugn, grund sjö med vass och näckrosor. Här börjar man.': 'A calm, shallow lake with reeds and water lilies. This is where you start.',
  'Skogstjärnen': 'Forest Tarn', 'Liten brun tjärn mitt i skogen, med en bäck in.': 'A small brown tarn in the middle of the forest, fed by a stream.',
  'Storsjön': 'Big Lake', 'Stor och djup sjö med öar, grund och djupa hålor.': 'A large, deep lake with islands, shallows and deep holes.',
  'Myrtjärnen': 'Bog Tarn', 'Grund, mörk tjärn i myren. Mycket vass.': 'A shallow, dark tarn in the bog. Lots of reeds.',
  'Långsjön': 'Long Lake', 'Lång, klar och kall sjö nedanför fjällen.': 'A long, clear and cold lake below the mountains.',
  'Fjällsjön': 'Mountain Lake', 'Kristallklar, djup sjö högt upp bland fjällen.': 'A crystal-clear, deep lake high up in the mountains.',
  'Skärgården': 'The Archipelago', 'Kobbar, skär och berghällar. Bräckt vatten där sjö möter hav.': 'Skerries, islets and smooth rocks. Brackish water where lake meets sea.',
  'Havet': 'The Sea', 'Öppet, djupt hav bortom skärgården. Här finns de största fiskarna.': 'Open, deep sea beyond the archipelago. This is where the biggest fish live.',
  'Bommen till {}': 'The barrier to {}', 'Bojlinjen ut mot havet': 'The buoy line out to sea', 'Bojlinjen till {}': 'The buoy line to {}', '{} är stängd. Fiskekort för {}': '{} is closed. Fishing permit for {}',
  'Fånga 1 art till som du inte har fått förut.': 'Catch 1 more species that is new to you.', 'Fånga {} arter till som du inte har fått förut.': 'Catch {} more species that are new to you.', 'Köp en {} eller bättre i Butiken.': 'Buy the {} or better in the Shop.', 'Sälj fisk i Hinken så att du får {} till.': 'Sell fish in the Bucket to get {} more.',
  '{} nya arter': '{} new species', '1 ny art': '1 new species', 'fisken är värd mer': 'the fish are worth more', 'Fisken är värd mer': 'The fish are worth more', ', och ': ', and ', 'Köp fiskekort {}': 'Buy permit {}', 'Inte nu': 'Not now',
  'Nytt område!': 'New area!', 'Bommen är öppen. Nu kan du åka till {}!': 'The barrier is open. You can now go to {}!', 'Bojlinjen är borta. Nu kan du åka ut på havet!': 'The buoy line is gone. You can now go out to sea!', 'Bojlinjen är borta. Nu kan du åka till {}!': 'The buoy line is gone. You can now go to {}!',

  // ---------- skeppet och världarna (resa.js, varld.js) ----------
  'Norden': 'The Nordics', 'Nordamerika': 'North America', 'Amazonas': 'The Amazon', 'Afrika': 'Africa', 'Korallhavet': 'The Coral Sea', 'Urtiden': 'Prehistory',
  'i Norden': 'in the Nordics', 'i Nordamerika': 'in North America', 'i Amazonas': 'in the Amazon', 'i Afrika': 'in Africa', 'i Korallhavet': 'in the Coral Sea', 'i Urtiden': 'in Prehistory',
  'Skeppet': 'The ship', 'Vart vill du åka?': 'Where do you want to go?', 'Åk': 'Go', 'Åk hit': 'Go here', 'Åk tillbaka': 'Go back', '{} andra världar': '{} other worlds', ' och ': ' and ',
  '{} nya arter och {} nya saker till båten. Allt börjar om från början': '{} new species and {} new boat items. Everything starts from scratch', '{} nya arter, och allt börjar om från början': '{} new species, and everything starts from scratch',
  'Alla områden': 'All areas', '{} av {} områden': '{} of {} areas', 'Köp biljett {}': 'Buy ticket {}', 'Välkommen till': 'Welcome to',
  'Här finns {} nya arter att fånga och {} nya saker till båten att låsa upp.': 'There are {} new species to catch and {} new boat items to unlock.', 'Här finns {} nya arter att fånga.': 'There are {} new species to catch.', 'Tryck på skeppet när du vill åka hem.': 'Tap the ship when you want to go home.', 'Nu fiskar vi!': 'Let’s fish!',

  // ---------- sagofiskar och bossar ----------
  'Drakgäddan': 'The Dragon Pike', 'Månkarpen': 'The Moon Carp', 'Isdrottningen': 'The Ice Queen', 'Fenixfisken': 'The Phoenix Fish', 'Enhörningslaxen': 'The Unicorn Salmon', 'Trollmalen': 'The Troll Catfish', 'Näckrosfisken': 'The Water Lily Fish', 'Åskhajen': 'The Thunder Shark', 'Sjökungen': 'The Lake King', 'Storsjöodjuret': 'The Great Lake Monster',
  'Storgäddan': 'The Great Pike', 'En jättegädda': 'A giant pike', 'En glödande jättegädda': 'A glowing giant pike', 'En brinnande jättegädda': 'A burning giant pike',
  'Jättemalen': 'The Giant Catfish', 'En jättemal': 'A giant catfish', 'En frostig jättemal': 'A frosty giant catfish', 'En jättemal av is': 'A giant catfish of ice',
  'Urstören': 'The Primeval Sturgeon', 'En uråldrig jättestör': 'An ancient giant sturgeon', 'En elektrisk jättestör': 'An electric giant sturgeon', 'En jättestör full av blixtar': 'A giant sturgeon full of lightning',
  'En sagofisk': 'A fabled fish', '{} har kommit till {}. Åk dit och fånga den.': '{} has come to {}. Go there and catch it.', 'Nivå {}': 'Level {}',

  // ---------- hajen ----------
  'Hajen': 'The shark', 'Den mörka hajen': 'The dark shark', 'Guldhajen tog': 'The gold shark took', '{} tog {}!': '{} took {}!', '{} tog din {}!': '{} took your {}!', 'Guldhajen bet dig!': 'The gold shark bit you!', 'Den mörka hajen bet dig!': 'The dark shark bit you!', 'En vit haj bet dig!': 'A great white shark bit you!',
  'Det var {} % av dina pengar.': 'That was {}% of your money.', 'Du har {} kvar.': 'You have {} left.', 'Du har så lite pengar att hajen inte tog något.': 'You have so little money that the shark took nothing.', 'Det var din dyraste akvariefisk.': 'It was your most valuable aquarium fish.', 'Fisken bodde i ditt akvarium.': 'The fish lived in your aquarium.',
  'Din dyraste akvariefisk är skyddad, så hajen fick ingen fisk.': 'Your most valuable aquarium fish is protected, so the shark got no fish.', 'Akvariet är tomt, så hajen fick ingen fisk.': 'The aquarium is empty, so the shark got no fish.', 'Vit haj': 'Great white shark', 'Mörk haj': 'Dark shark', 'Guldhaj': 'Gold shark', 'Okej': 'OK',

  // ---------- event (live.js, schema.js) ----------
  'Just nu': 'Right now', 'Alla event just nu': 'All events right now', 'Gåva från {}': 'Gift from {}', '{} kvar': '{} left', 'Gäller tills vidare': 'Until further notice', '{} dygn': '{} {0?day|days}', '{} tim': '{} h', '{} gånger': '{} times', '−{} %': '−{}%', '+{} %': '+{}%', '+20 %': '+20%',
  'Fiskefest': 'Fishing festival', 'Skattjakt': 'Treasure hunt', 'Skyfall': 'Downpour', 'Snabbfiske': 'Quick fishing', 'Rekordjakt': 'Record hunt', 'Samlarstund': 'Collector’s hour', 'Sagostund': 'Fable hour', 'Marknad': 'Market day', 'Långtur': 'Long trip',
  'Ut och fiska': 'Go fishing', 'Till butiken': 'To the shop', 'Ut på sjön': 'Out on the water', 'Boss': 'Boss',
  'Extra tur': 'Extra luck', 'Du har {} % mer tur. Då är det lättare att få sällsynta fiskar.': 'You have {}% more luck. Rare fish are easier to catch.',
  'Ovanliga arter': 'Uncommon species', 'Det är lättare att få de ovanliga arterna.': 'Uncommon species are easier to catch.',
  'Nya arter': 'New species', 'Det är lättare att få arter som du inte har fångat än.': 'Species you haven’t caught yet are easier to catch.',
  'Storfiske': 'Big-game fishing', 'Det är lättare att få riktigt stora fiskar.': 'Really big fish are easier to catch.',
  'Vackra fiskar': 'Beautiful fish', 'Det är lättare att få fiskar som ser ovanliga ut.': 'Fish that look unusual are easier to catch.',
  'Stjärnfall': 'Shooting stars', 'Det är lättare att få de allra mest sällsynta fiskarna.': 'The very rarest fish are easier to catch.',
  'Sagofiske': 'Fabled fishing', 'Det är {} så stor chans att en sagofisk nappar.': 'A fabled fish is {} as likely to bite.',
  'Snabba napp': 'Quick bites', 'Fiskarna nappar {} % snabbare.': 'Fish bite {}% faster.',
  'Flera på kroken': 'More on the hook', '+{} fiskar': '+{} fish', '+1 fisk': '+1 fish', 'Du får alltid minst {} fiskar på varje kast.': 'You always get at least {} fish per cast.', 'två': 'two', 'tre': 'three', 'fyra': 'four', 'Ibland får du en fisk till på samma kast.': 'Sometimes you get an extra fish on the same cast.',
  'Guldrush': 'Gold rush', 'Mer guld': 'More gold', 'Nu finns det guldplatser längs stränderna i alla sjöar. Leta upp en och fiska där.': 'There are gold spots along the shores of every lake. Find one and fish there.',
  'Autofiske': 'Auto-fishing', 'Auto': 'Auto', 'Tryck på Kasta en gång, så fortsätter det av sig självt. Alla fiskar hamnar i hinken.': 'Tap Cast once and it carries on by itself. All fish go into the bucket.',
  'Lugnt vatten': 'Calm waters', 'Ingen haj': 'No shark', 'Hajen kommer inte alls just nu.': 'The shark stays away for now.',
  'Bra betalt': 'Good prices', 'Fiskarna du fångar nu är värda {} % mer.': 'Fish you catch now are worth {}% more.',
  'Lyckopriser': 'Lucky prices', 'Överraskning': 'Surprise', 'Varje fisk är värd lite extra, olika mycket varje gång.': 'Every fish is worth a little extra, a different amount each time.',
  'Akvariet tjänar mer': 'Aquarium earns more', 'Fiskarna i akvariet tjänar {} % mer.': 'The fish in your aquarium earn {}% more.',
  'Båtrea': 'Boat sale', 'Alla båtar i butiken är {} % billigare.': 'All boats in the shop are {}% cheaper.', 'Spörea': 'Rod sale', 'Alla spön i butiken är {} % billigare.': 'All rods in the shop are {}% cheaper.', 'Betesrea': 'Bait sale', 'Alla beten i butiken är {} % billigare.': 'All baits in the shop are {}% cheaper.',
  'Billiga fiskekort': 'Cheap permits', 'Fiskekorten till nya områden är {} % billigare.': 'Fishing permits for new areas are {}% cheaper.', 'Rea på allt': 'Sale on everything', 'Allt i butiken och alla fiskekort är {} % billigare.': 'Everything in the shop and all fishing permits are {}% cheaper.',
  'Regn': 'Rain', 'Alla fiskar som du fångar i regnet är värda 20 % mer.': 'All fish you catch in the rain are worth 20% more.', 'Medvind': 'Tailwind', 'Båten åker {} % snabbare.': 'The boat goes {}% faster.',
  'Otur': 'Bad luck', 'Du har {} % mindre tur. Då är det svårare att få sällsynta fiskar.': 'You have {}% less luck. Rare fish are harder to catch.', 'Bara vanliga arter': 'Common species only', 'Det är svårare att få de ovanliga arterna.': 'Uncommon species are harder to catch.',
  'Samma arter igen': 'Same species again', 'Det är svårare att få arter som du inte har fångat än.': 'Species you haven’t caught yet are harder to catch.', 'Småfisk': 'Small fry', 'Fiskarna är mindre än vanligt.': 'The fish are smaller than usual.',
  'Grå fiskar': 'Dull fish', 'Det är svårare att få fiskar som ser ovanliga ut.': 'Fish that look unusual are harder to catch.', 'Trögt fiske': 'Slow fishing', '+{} % väntan': '+{}% waiting', 'Det tar {} % längre tid innan det nappar.': 'It takes {}% longer to get a bite.',
  'Fisken släpper fort': 'Quick to let go', '−{} % tid': '−{}% time', 'Fisken släpper snabbare. Tryck fort när det nappar.': 'Fish let go sooner. Tap quickly when you get a bite.', 'En fisk i taget': 'One fish at a time', 'Högst 1': 'Max 1', 'Du får bara en fisk på varje kast.': 'You only get one fish per cast.',
  'Grumligt vatten': 'Murky water', 'Inget guld': 'No gold', 'Guldplatserna och diamantplatserna är borta just nu.': 'The gold spots and diamond spots are gone for now.', 'Hajvarning': 'Shark warning', 'Fler hajar': 'More sharks', 'Det är gott om hajar i vattnet. De biter oftare än vanligt.': 'There are plenty of sharks in the water. They bite more often than usual.',
  'Dåligt betalt': 'Poor prices', 'Fiskarna du fångar nu är värda {} % mindre.': 'Fish you catch now are worth {}% less.', 'Akvariet tjänar mindre': 'Aquarium earns less', 'Fiskarna i akvariet tjänar {} % mindre.': 'The fish in your aquarium earn {}% less.', 'Långsammare nivåer': 'Slower levels', 'Allt du fångar höjer din nivå {} % mindre.': 'Everything you catch raises your level {}% less.',
  'Motvind': 'Headwind', 'Båten åker {} % långsammare.': 'The boat goes {}% slower.', 'Dyra båtar': 'Expensive boats', 'Alla båtar i butiken är {} % dyrare.': 'All boats in the shop cost {}% more.', 'Dyra spön': 'Expensive rods', 'Alla spön i butiken är {} % dyrare.': 'All rods in the shop cost {}% more.',
  'Dyra beten': 'Expensive baits', 'Alla beten i butiken är {} % dyrare.': 'All baits in the shop cost {}% more.', 'Dyra fiskekort': 'Expensive permits', 'Fiskekorten till nya områden är {} % dyrare.': 'Fishing permits for new areas cost {}% more.', 'Allt är dyrare': 'Everything costs more', 'Allt i butiken och alla fiskekort är {} % dyrare.': 'Everything in the shop and all fishing permits cost {}% more.',

  // ---------- profilen och andra spelare ----------
  'Nybörjare': 'Beginner', 'Hobbyfiskare': 'Hobby angler', 'Van fiskare': 'Keen angler', 'Skicklig fiskare': 'Skilled angler', 'Storfiskare': 'Expert angler', 'Mästerfiskare': 'Master angler', 'Fiskelegend': 'Fishing legend', 'Havens mästare': 'Master of the seas', 'Världsmästare': 'World champion', 'Tidernas fiskare': 'Greatest angler of all time',
  'Profil': 'Profile', 'Speltid': 'Time played', 'Under 1 min': 'Under 1 min', '{} tim {} min': '{} h {} min', 'Började spela': 'Started', 'Områden': 'Areas', 'Byt namn': 'Change name', 'Ditt namn': 'Your name', 'Andra spelare kan se ditt namn': 'Other players can see your name', 'Fiskare': 'Angler',

  // ---------- sidan som Android-telefoner får i stället för spelet (telefon.js, bara-appen.js) ----------
  'Fiske finns som app': 'Fiske is an app', 'Spela i appen': 'Play in the app', 'På telefonen spelar du Fiske i appen från Google Play.': 'On your phone, you play Fiske in the app from Google Play.', 'Hämta appen': 'Get the app',
  'Appen testas just nu, så alla kan inte hämta den än.': 'The app is being tested right now, so not everyone can get it yet.', 'På dator och surfplatta spelar du här på webbplatsen.': 'On a computer or tablet, you play here on the website.',
  'Ditt spel är sparat': 'Your game is saved', 'Logga in i appen med namnet {} och ditt lösenord. Då är allt kvar.': 'Log in to the app with the name {} and your password. Everything will be there.', 'Logga in i appen med ditt namn och lösenord. Då är allt kvar.': 'Log in to the app with your name and password. Everything will be there.', 'Jag har glömt lösenordet': 'I forgot my password',
  'Spara ditt spel först': 'Save your game first', 'Det finns ett spel på den här telefonen. Spara det, så finns allt kvar när du loggar in i appen.': 'There is a game on this phone. Save it, and everything will be there when you log in to the app.', 'Spara mitt spel': 'Save my game', 'Sparar ditt spel …': 'Saving your game …',
  'Det gick inte att spara spelet': 'The game couldn’t be saved', 'Det ligger kvar på telefonen. Kolla att du har internet och försök igen.': 'It is still on your phone. Check that you are online and try again.', 'Försök igen': 'Try again',

  // ---------- kontot (konto.js) ----------
  'Välkommen!': 'Welcome!', 'Välj ett namn och ett lösenord. Då kan du spela på både telefonen och datorn.': 'Choose a name and a password. Then you can play on both phone and computer.', 'Namn': 'Name', 'Lösenord': 'Password', 'Visa': 'Show', 'Dölj': 'Hide', 'Börja fiska': 'Start fishing', 'Jag har redan ett konto': 'I have an account',
  'Logga in': 'Log in', 'Skriv namnet och lösenordet som du har valt.': 'Enter the name and password you chose.', 'Jag har inget konto': 'I don’t have an account', 'Välj ett lösenord': 'Choose a password', 'Då kan du spela vidare på en annan telefon eller dator. Allt du har fångat är kvar.': 'Then you can keep playing on another phone or computer. Everything you have caught is still there.', 'Klar': 'Done', 'Välj namn och lösenord': 'Choose a name and password',
  'Vi som gör spelet kan se lösenordet. Välj ett som du bara har här.': 'We who make the game can see the password. Choose one you only use here.', 'Vi som gör spelet kan se lösenordet om du glömmer det.': 'We who make the game can look up the password if you forget it.', 'Integritetspolicy': 'Privacy policy',
  'Skriv ett namn.': 'Enter a name.', 'Skriv ett lösenord.': 'Enter a password.', 'Lösenordet måste ha minst {} tecken.': 'The password must have at least {} characters.', 'Loggar in …': 'Logging in …', 'Ett ögonblick …': 'One moment …',
  'Fel lösenord. Försök igen.': 'Wrong password. Try again.', 'Det blev fel för många gånger. Vänta en stund och försök igen.': 'Too many wrong attempts. Wait a while and try again.', 'Namnet är upptaget. Välj ett annat, eller logga in om det är ditt.': 'That name is taken. Choose another, or log in if it’s yours.', 'Namnet är upptaget. Välj ett annat.': 'That name is taken. Choose another.', 'Det namnet går inte att ha. Välj ett annat.': 'You can’t use that name. Choose another.',
  'Det går inte att nå servern just nu. Försök igen om en stund.': 'The server can’t be reached right now. Try again in a while.', 'Det finns inget konto som heter {}. Är det du? Tryck på "Jag har inget konto" och gör ett.': 'There is no account called {}. Is that you? Tap “I don’t have an account” and create one.', 'Det går inte att byta namn utan internet.': 'You can’t change your name without internet.',
  'den här telefonen': 'this phone', 'den här plattan': 'this tablet', 'den här datorn': 'this computer', 'Det får inte plats på {}. Ta bort något annat och försök igen.': 'There isn’t enough space on {}. Remove something else and try again.',
  'Välj spel': 'Choose game', 'Det finns redan ett spel här. Vilket vill du fortsätta med?': 'There is already a game here. Which one do you want to continue?', 'Du har spelat på två ställen. Vilket spel vill du fortsätta med?': 'You have played in two places. Which game do you want to continue?', 'Ditt konto': 'Your account', 'Ditt spel': 'Your game', '{}, nivå {}': '{}, level {}', 'Spelades {} {}': 'Played {} {}', 'i dag': 'today', 'Det andra spelet läggs undan. Det försvinner inte.': 'The other game is put aside. It won’t disappear.',
  'Spelet är öppet i ett annat fönster': 'The game is open in another window', 'Du spelar på din {}': 'You are playing on your {}', 'Spelet är öppet på ett annat ställe': 'The game is open somewhere else', 'Allt är sparat. Vill du fortsätta här i stället?': 'Everything is saved. Do you want to continue here instead?', 'Fortsätt här': 'Continue here', 'Hämtar spelet …': 'Loading the game …',
  'Android-telefon': 'Android phone', 'Android-platta': 'Android tablet', 'Windows-dator': 'Windows computer', 'Linux-dator': 'Linux computer',
  'Konto': 'Account', 'Du loggar in med namnet {}.': 'You log in with the name {}.', 'Byt lösenord': 'Change password', 'Nytt lösenord': 'New password', 'Andra telefoner och datorer behöver sedan det nya lösenordet.': 'Other phones and computers will then need the new password.', 'Spara': 'Save', 'Sparar …': 'Saving …',
  'Logga ut': 'Log out', 'Logga ut?': 'Log out?', 'Allt är sparat på kontot {}. Du behöver lösenordet för att logga in igen.': 'Everything is saved to the account {}. You need the password to log in again.', 'Fortsätt spela': 'Keep playing', 'Loggar ut …': 'Logging out …', 'Det går inte att logga ut just nu. Spelet måste sparas på servern först.': 'You can’t log out right now. The game has to be saved to the server first.',
  'Ta bort kontot': 'Delete account', 'Ta bort kontot?': 'Delete account?', 'Då går det inte att logga in med {} längre. Spelet på {} är kvar, men du behöver ett nytt konto för att spela vidare.': 'You will no longer be able to log in as {}. The game on {} stays, but you need a new account to keep playing.', 'Ta bort': 'Delete', 'Behåll kontot': 'Keep account', 'Tar bort …': 'Deleting …',

  // ---------- fiskhandlaren (byte.js, bytesregler.js) ----------
  'Byte': 'Trade', 'Byte {}': 'Trade {}', 'Fiskhandlaren': 'The fishmonger', 'Jag tar {}!': 'I’ll take {}!', '{}! Jag tar alla!': '{}! I’ll take them all!', 'Idag vill jag ha {}!': 'Today I want {}!',
  'Så kan det gå!': 'That’s how it goes!', 'Bättre tur nästa gång!': 'Better luck next time!', 'Hehe, tack för affären!': 'Hehe, nice doing business!', 'Den luktar lite!': 'It smells a bit!', 'Varsågod!': 'Here you are!', 'Den här blir din!': 'This one’s yours!', 'Så där, nu är vi kvitt!': 'There, now we’re even!', 'Hoppas den smakar!': 'Hope it’s tasty!',
  'Den är du värd!': 'You’ve earned it!', 'Den sparade jag åt dig!': 'I saved it for you!', 'Idag är jag snäll!': 'I’m being kind today!', 'Den blir du glad åt!': 'You’ll like this one!', 'Oj! Vilket fynd!': 'Oh! What a find!', 'Dagens finaste fisk!': 'Today’s finest fish!', 'Den hade jag gömt!': 'I had this one hidden!', 'Vilken tur du har!': 'How lucky you are!', 'Titta vad jag hittade!': 'Look what I found!',
  'Oj oj oj! En skatt!': 'Oh my! A treasure!', 'Jag tror inte mina ögon!': 'I can’t believe my eyes!', 'Den har jag aldrig sett!': 'I’ve never seen that one!', 'Hurra! Hurra! Hurra!': 'Hooray! Hooray! Hooray!', 'Vad var det?': 'What was that?', 'Den rör sig!': 'It’s moving!', 'Hörde du?': 'Did you hear that?', 'Va? Den lever!': 'What? It’s alive!',
  'God kväll!': 'Good evening!', 'Är du också vaken?': 'You’re up too?', 'Oj, vad mycket fisk!': 'Oh, so many fish!', 'Gäääsp!': 'Yaaawn!',
  'Titta, nya kläder!': 'Look, new clothes!', 'Nämen, så fin jag blev!': 'Well, don’t I look smart!', 'Titta, en medalj!': 'Look, a medal!', 'Kapten! Det är jag det!': 'Captain! That’s me!', 'Giv akt! Jag är amiral!': 'Attention! I’m an admiral!', 'Oj, två medaljer!': 'Oh, two medals!', 'En krona? Till mig?': 'A crown? For me?', 'Jag är kung!': 'I’m king!',
  'Oj! Det pirrar i mössan!': 'Oh! My hat is tingling!', 'Hoppsan! Vad händer nu?': 'Whoops! What’s happening?', 'Oj! Det kittlar i skägget!': 'Oh! My beard tickles!', 'Nu blir det finare fisk!': 'Finer fish from now on!', 'Nu gör vi riktiga affärer!': 'Now we do real business!', 'Nu ska du få se på byten!': 'Now you’ll see some trades!',
  'Nej, inte den!': 'No, not that one!', 'Den där också!': 'That one too!', 'Och en till!': 'And one more!', 'Vänta, den med!': 'Wait, this one too!', 'Klart!': 'Done!', 'Oj! Vänta!': 'Oh! Wait!', 'Oj oj oj!': 'Oh my!', 'Nej, men titta!': 'Well, look at that!', 'Jösses!': 'Goodness!', 'Hm, jaha!': 'Hm, I see!', 'Aha!': 'Aha!', 'Ser man på!': 'Well, well!',
  'Skepparen hälsar!': 'The skipper says hello!', 'Välkommen ombord!': 'Welcome aboard!', 'Kaptenen är här!': 'The captain is here!', 'Alla man på däck!': 'All hands on deck!', 'Amiralen är här!': 'The admiral is here!', 'Giv akt!': 'Attention!', 'Kungen av fisk är här!': 'The king of fish is here!', 'Välkommen till slottet!': 'Welcome to the castle!',
  'Hej! Ska vi byta?': 'Hello! Shall we trade?', 'Hej! Vad har du där?': 'Hello! What have you got?', 'Välkommen, välkommen!': 'Welcome, welcome!', 'Vilken fin dag!': 'What a lovely day!', 'Fisk! Äntligen!': 'Fish! At last!', 'Jag är så hungrig!': 'I’m so hungry!', 'Vad gott det luktar!': 'That smells so good!',
  'Idag är jag petig.': 'I’m picky today.', 'Bara det bästa idag!': 'Only the best today!', 'Får jag titta lite?': 'May I have a look?', 'Idag är jag tokig!': 'I’m feeling crazy today!', 'Nu kör vi!': 'Here we go!', 'Vad som helst kan hända!': 'Anything can happen!', 'Psst! Kom hit!': 'Psst! Come here!', 'Jag har något åt dig!': 'I’ve got something for you!', 'Säg inget till någon!': 'Don’t tell anyone!',
  'Oj, somnade jag?': 'Oh, did I doze off?', 'Jaha, är det du!': 'Oh, it’s you!', 'Är det redan morgon?': 'Is it morning already?', 'Då gör vi affärer!': 'Let’s do business!', 'Rejäla byten här!': 'Proper trades here!', 'Har du något fint?': 'Got anything nice?',
  'De här blir bra!': 'These will do nicely!', 'Den, och den, och den!': 'That one, and that, and that!', 'Många ska det vara!': 'I want lots of them!', 'Jag tar allihop!': 'I’ll take the lot!', 'Alla ska med!': 'They’re all coming!', 'Hela hinken, tack!': 'The whole bucket, please!', 'Alla utom en!': 'All but one!', 'Den där får du behålla!': 'You can keep that one!',
  'Bara småfisken!': 'Just the small fry!', 'De billiga tar jag!': 'I’ll take the cheap ones!', 'Den fina, och lite till!': 'The nice one, and a bit more!', 'En fin och några små!': 'One nice and a few small!', 'Varannan!': 'Every other one!', 'En till mig, en till dig!': 'One for me, one for you!', 'En av varje sort!': 'One of each kind!', 'Jag samlar på sorter!': 'I collect different kinds!',
  'De tyngsta!': 'The heaviest ones!', 'Stora fiskar, tack!': 'Big fish, please!', 'De allra minsta!': 'The tiniest ones!', 'Så små och söta!': 'So small and cute!', 'De färskaste!': 'The freshest ones!', 'De här är nyfångade!': 'These are freshly caught!', 'Bara vanliga fiskar!': 'Just common fish!', 'Vanlig fisk är godast!': 'Common fish taste best!', 'De ovanliga!': 'The unusual ones!', 'De här ser spännande ut!': 'These look exciting!',
  'De finaste, tack!': 'The finest, please!', 'De där vill jag ha!': 'I want those!', 'Jag blundar och tar!': 'I’ll pick with my eyes shut!', 'Ole dole doff!': 'Eeny, meeny, miny, moe!', 'Bara några stycken.': 'Just a few.', 'Lite lagom!': 'Just the right amount!', 'Bara två!': 'Only two!', 'De här två!': 'These two!',
  'Hinken är tom! Fånga några fiskar först.': 'Your bucket is empty! Catch some fish first.', 'Inga fiskar? Då kan vi inte byta!': 'No fish? Then we can’t trade!', 'Bara en fisk? Jag vill ha minst två!': 'Just one fish? I want at least two!', 'Fånga en till, så byter vi!': 'Catch one more and we’ll trade!', 'Jag kan bara ta en av dem. Fånga en till!': 'I can only take one of them. Catch one more!',
  'Oj! Den är för fin för mig. Behåll den!': 'Oh! It’s too fine for me. Keep it!', 'Så fina fiskar vågar jag inte ta!': 'I daren’t take such fine fish!',

  // ---------- båtens utseende (batvy.js, batstil.js) ----------
  'Båtens utseende': 'Boat look', 'Din båt i 3D. Dra för att vrida den.': 'Your boat in 3D. Drag to turn it.', 'Slumpa': 'Shuffle', 'Färg': 'Colour', 'Mönster': 'Pattern', 'Flagga': 'Flag', 'Prylar': 'Items', 'Båtens färg': 'Boat colour', 'Mönster på sidan': 'Pattern on the side', 'Flagga i aktern': 'Flag at the stern', 'Troféer på båten': 'Trophies on board', 'Prylar på båten': 'Items on board',
  '{} av {} upplåsta': '{} of {} unlocked', 'du har {}': 'you have {}', '{} milj.': '{} M',
  'Original': 'Original', 'Ljusblå': 'Light blue', 'Vit': 'White', 'Grön': 'Green', 'Orange': 'Orange', 'Turkos': 'Turquoise', 'Solgul': 'Sun yellow', 'Röd': 'Red', 'Svart': 'Black', 'Rosa': 'Pink', 'Lila': 'Purple', 'Silver': 'Silver', 'Guld': 'Gold', 'Marinblå': 'Navy blue', 'Pärlemor': 'Mother-of-pearl',
  'Inget': 'None', 'Två ränder': 'Two stripes', 'Vågor': 'Waves', 'Rand': 'Stripe', 'Rutor': 'Checks', 'Fiskfjäll': 'Fish scales', 'Blixt': 'Lightning', 'Lågor': 'Flames', 'Hajgap': 'Shark mouth',
  'Ingen': 'None', 'Sverige': 'Sweden', 'Skåne': 'Scania', 'Norge': 'Norway', 'Finland': 'Finland', 'Pirat': 'Pirate', 'Målflagga': 'Chequered', 'Norrland': 'Norrland', 'Fiskeflaggan': 'Fishing flag', 'Danmark': 'Denmark', 'Guldflagga': 'Gold flag',
  '{}s pokal': '{} trophy', 'Din tyngsta fisk': 'Your heaviest fish', 'Hajkäften': 'Shark jaws', 'Svarta käften': 'Black jaws', 'Guldkäften': 'Golden jaws',
  'Flöte': 'Float', 'Flötet på linan': 'The float on your line', 'Röd och vit': 'Red and white', 'Gul och blå': 'Yellow and blue', 'Grön och vit': 'Green and white', 'Rosa och vit': 'Pink and white', 'Lila och gul': 'Purple and yellow', 'Svart och vit': 'Black and white',
  'Ljusburk': 'Candle jar', 'Lykta': 'Lantern', 'Stormlykta': 'Storm lantern', 'Kräftlykta': 'Crayfish lantern', 'Lanternor': 'Navigation lights', 'Strålkastare': 'Spotlight', 'Ljusslinga': 'String lights', 'Vattenljus': 'Underwater lights', 'Fyrtorn': 'Lighthouse', 'Blomlåda': 'Flower box', 'Fikakorg': 'Picnic basket', 'Livboj': 'Lifebuoy', 'Håv': 'Landing net', 'Fiskmås': 'Seagull', 'Ankare': 'Anchor',
  'HAJEN': 'THE SHARK', 'STORGÄDDAN': 'THE GREAT PIKE', 'JÄTTEMALEN': 'THE GIANT CATFISH', 'URSTÖREN': 'THE PRIMEVAL STURGEON', 'MÖRKA HAJEN': 'THE DARK SHARK', 'GULDHAJEN': 'THE GOLD SHARK', 'DRAKGÄDDAN': 'THE DRAGON PIKE', 'SJÖKUNGEN': 'THE LAKE KING',
  ' {} gånger': ' {} times', 'Fånga {} fiskar': 'Catch {} fish', 'Fånga {} olika arter': 'Catch {} different species', 'Fånga {} kg fisk': 'Catch {} kg of fish', 'Fånga en fisk på minst {} kg': 'Catch a fish of at least {} kg', 'Nå nivå {}': 'Reach level {}', 'Fånga {} fiskar på natten': 'Catch {} fish at night',
  'Möt en haj': 'Meet a shark', 'Möt den mörka hajen': 'Meet the dark shark', 'Möt guldhajen': 'Meet the gold shark', 'Fånga {}': 'Catch {}', 'Fiska i {} olika färgade områden vid stranden': 'Fish in {} different coloured areas along the shore', 'Fånga {} av {} olika arter': 'Catch {} of {} different species', 'Lås upp {}': 'Unlock {}',
  'Fånga alla arter i {}': 'Catch every species in {}', 'Fånga alla arter vid {}': 'Catch every species at {}', 'Fånga alla arter {}': 'Catch every species {}', 'Få pokalen i varje sjö': 'Win the trophy in every lake', 'Köp alla spön, beten och båtar': 'Buy every rod, bait and boat', 'Går att köpa när du har alla spön, beten och båtar': 'Can be bought when you have every rod, bait and boat', 'Kostar {} kr': 'Costs {} kr', 'Går att köpa när du är {}': 'Can be bought when you are {}',
  'en harr': 'a grayling', 'harrar': 'grayling', 'en gädda': 'a pike', 'gäddor': 'pike', 'en gös': 'a zander', 'gösar': 'zander', 'en röding': 'an Arctic char', 'rödingar': 'Arctic char', 'en lax': 'a salmon', 'laxar': 'salmon', 'en rödspätta': 'a plaice', 'rödspättor': 'plaice',
  'en glödande fisk': 'a glowing fish', 'glödande fiskar': 'glowing fish', 'en diamantfisk': 'a diamond fish', 'diamantfiskar': 'diamond fish', 'en regnbågsfisk': 'a rainbow fish', 'regnbågsfiskar': 'rainbow fish', 'en norrskensfisk': 'a northern lights fish', 'norrskensfiskar': 'northern lights fish', 'en stormfödd fisk': 'a stormborn fish', 'stormfödda fiskar': 'stormborn fish',
});
