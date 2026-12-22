"""Afrikas 240 arter och tio sagofiskar. Här står vad de heter, vad de väger, var de finns, hur sällsynta de är där och när de nappar.
Hur de ser ut står i ciklider.py, sotvatten.py och havet.py (F = {id: ritfält}), sagofiskarna i saga.py och ritmotorn i former.py.
Rad: id | namn | latin | minsta-största vikt i kg | område:sällsynthet ... | när den nappar (n = natt, s = skymning, d = dag)"""
from former import rita
from ciklider import F as CIKLIDER
from sotvatten import F as SOTVATTEN
from havet import F as HAVET
from saga import SAGA

OMR = dict(sa='savannsjon', pa='papyruskarret', vi='viktoriasjon', ni='nilen', fl='flodhastsjon', ok='okavango', za='zambezi', fa='victoriafallen', ma='malawisjon', ta='tanganyikasjon', ko='kongofloden', ro='rodahavet', zz='zanzibar', go='godahoppsudden')
OMRADEN = list(OMR.values()); TID = dict(n='natt', s='skymning', d='dag')
LISTA = '''
niltilapia | Niltilapia | Oreochromis niloticus | .2-5 | sa:v vi:v ni:v fl:v | d
mocambiquetilapia | Moçambiquetilapia | Oreochromis mossambicus | .1-2 | sa:v za:o | d
rendalli | Rödbröstad tilapia | Coptodon rendalli | .1-2 | sa:o ok:o za:o ma:o | d
sparrmanii | Randig tilapia | Tilapia sparrmanii | .03-.4 | sa:o ok:o fa:s | s
almal | Afrikansk ålmal | Clarias gariepinus | .5-50 | sa:v pa:o vi:o fl:v | n
traskbarb | Träskbarb | Enteromius paludinosus | .003-.03 | sa:v pa:v ok:v | s
treflacksbarb | Trefläcksbarb | Enteromius trimaculatus | .005-.05 | sa:o za:o | s
streckbarb | Streckbarb | Enteromius bifrenatus | .001-.005 | sa:o | d
silvertetra | Silvertetra | Micralestes acutidens | .002-.01 | sa:v za:v fa:v ko:o | d
dvargmunruvare | Dvärgmunruvare | Pseudocrenilabrus philander | .005-.04 | sa:o ok:o | s
silvermal | Silvermal | Schilbe intermedius | .05-1.3 | sa:o fl:o ok:o za:v | n
turkoskilli | Turkoskilli | Nothobranchius furzeri | .002-.01 | sa:s | d
rachovii | Rachovs killi | Nothobranchius rachovii | .001-.005 | sa:s | d
lysoga | Johnstons lysöga | Micropanchax johnstoni | .001-.003 | sa:s ok:s | s
imberi | Imberi | Brycinus imberi | .02-.3 | sa:o za:o ma:o | d
lungfisk | Västafrikansk lungfisk | Protopterus annectens | .3-4 | sa:s pa:s za:s | n
aethiopicus | Marmorerad lungfisk | Protopterus aethiopicus | .5-17 | pa:s vi:s fl:s ta:s | n
senegalfengadda | Senegalfengädda | Polypterus senegalus | .05-.8 | pa:s ni:s | n
litenelefant | Liten elefantfisk | Petrocephalus catostoma | .01-.06 | pa:v vi:o ok:o | n
bulldogfisk | Bulldogfisk | Marcusenius macrolepidotus | .03-.5 | pa:v ok:v za:o ma:o | n
klatterfisk | Nilklätterfisk | Ctenopoma muriei | .01-.06 | pa:s ni:s | s
traskalmal | Träskålmal | Clarias alluaudi | .02-.3 | pa:v | n
kerstenii | Rödfläcksbarb | Enteromius kerstenii | .003-.02 | pa:o | d
apleurogramma | Rödfenad dvärgbarb | Enteromius apleurogramma | .001-.005 | pa:o vi:o fl:o | d
egyptiskmunruvare | Egyptisk munruvare | Pseudocrenilabrus multicolor | .003-.02 | pa:o ni:o fl:o | d
leucostictus | Blåprickig tilapia | Oreochromis leucostictus | .1-1.5 | pa:o fl:o | s
knivfisk | Afrikansk knivfisk | Xenomystus nigri | .03-.3 | pa:s ni:s ko:s | n
snackkrossare | Snäckkrossare | Astatoreochromis alluaudi | .02-.3 | pa:o vi:o fl:o | d
nilabborre | Nilabborre | Lates niloticus | 2-200 | vi:m ni:m fl:l | s
dagaa | Dagaa | Rastrineobola argentea | .001-.004 | vi:v | n
nyererei | Nyereres ciklid | Pundamilia nyererei | .01-.05 | vi:o | d
pundamilia | Blå viktoriaciklid | Pundamilia pundamilia | .01-.06 | vi:o | d
rodhuvad | Rödhuvad ciklid | Haplochromis pyrrhocephalus | .005-.02 | vi:v | s
sammetsciklid | Sammetsciklid | Haplochromis nubilus | .01-.04 | vi:o fl:o | s
tjocklapp | Tjockläppad ciklid | Haplochromis chilotes | .02-.12 | vi:s | s
tigerciklid | Tigerbandad ciklid | Haplochromis latifasciatus | .01-.06 | vi:s | d
ngege | Ngege | Oreochromis esculentus | .1-2.5 | vi:s | s
flackpipmal | Fläckig pipmal | Synodontis afrofischeri | .02-.2 | vi:v fl:v | n
semutundu | Semutundu | Bagrus docmak | .5-22 | vi:s ni:s fl:s ta:s | n
ningu | Ningu | Labeo victorianus | .1-2 | vi:o | s
riponbarb | Riponbarb | Labeobarbus altianalis | .5-10 | vi:s fl:s | s
taggal | Afrikansk taggål | Mastacembelus frenatus | .02-.2 | vi:s ta:s | n
elefantsnabel | Elefantsnabelfisk | Mormyrus kannume | .2-6 | pa:s vi:s ni:s | n
slanktigerfisk | Slank tigerfisk | Hydrocynus forskahlii | .5-15 | ni:s | d
elektriskmal | Elektrisk mal | Malapterurus electricus | .3-20 | ni:m fl:m | n
nilbarb | Nilbarb | Labeobarbus bynni | .5-9 | ni:o | d
nilknivfisk | Nilknivfisk | Gymnarchus niloticus | 2-19 | ni:m | n
nilfengadda | Nilfengädda | Polypterus bichir | .5-5 | ni:m | n
arowana | Afrikansk arowana | Heterotis niloticus | .5-10 | ni:s ko:s | d
gaddelefant | Gäddelefantfisk | Mormyrops anguilloides | .5-15 | ni:s za:s ma:s ko:s | n
nilgrasfisk | Nilgräsfisk | Distichodus rostratus | .3-6 | ni:o | s
nilsilverfisk | Nilsilverfisk | Alestes baremoze | .05-.5 | ni:v | d
nilmanfisk | Nilmånfisk | Citharinus citharus | .3-18 | ni:o | s
nillabeo | Nillabeo | Labeo niloticus | .2-3 | ni:o | s
nilpipmal | Nilpipmal | Synodontis schall | .05-1 | ni:v | n
guldmal | Guldmal | Chrysichthys auratus | .02-.4 | ni:v | n
giraffmal | Giraffmal | Auchenoglanis occidentalis | .3-4.5 | ni:s ta:s ko:s | s
nilblasfisk | Nilblåsfisk | Tetraodon lineatus | .1-2.5 | ni:s | s
juvelciklid | Röd juvelciklid | Hemichromis letourneuxi | .01-.1 | ni:s | d
galileatilapia | Galileatilapia | Sarotherodon galilaeus | .1-1.6 | ni:o | s
rodogd | Rödögd labeo | Labeo cylindricus | .05-.9 | fl:v za:o fa:v | d
flodhastputsare | Flodhästputsare | Labeo forskalii | .05-.6 | fl:o | d
svartfenad | Svartfenad ciklid | Haplochromis nigripinnis | .01-.04 | fl:v | d
prickstrecksbarb | Prickstrecksbarb | Enteromius lineomaculatus | .002-.01 | fl:o fa:o | s
sodaciklid | Sodasjöciklid | Alcolapia alcalica | .005-.04 | fl:s | d
svartprickskilli | Svartprickig killi | Nothobranchius melanospilus | .001-.006 | fl:s | s
tigerfisk | Tigerfisk | Hydrocynus vittatus | .5-28 | ok:s za:s ta:m | d
nembwe | Nembwe | Serranochromis jallae | .2-3.5 | ok:o za:o | s
treflackstilapia | Trefläckstilapia | Oreochromis andersonii | .2-4.7 | ok:v za:o fa:o | d
gronhuvad | Grönhuvad tilapia | Oreochromis macrochir | .1-2.6 | ok:o za:o | d
lilakindad | Lilakindad rovciklid | Serranochromis macrocephalus | .1-1.9 | ok:o za:o | s
smalhuvad | Smalhuvad rovciklid | Serranochromis angusticeps | .1-2.5 | ok:s | d
rosaciklid | Rosa storciklid | Sargochromis giardi | .2-2.9 | ok:s za:s | s
gadda | Afrikansk gädda | Hepsetus cuvieri | .1-1.6 | ok:s | s
trubbtand | Trubbtandad ålmal | Clarias ngamensis | .3-4 | ok:o za:o | n
svartprickspipmal | Svartprickig pipmal | Synodontis nigromaculatus | .05-.7 | ok:v fa:o | n
zambezigrymtare | Zambezigrymtare | Parauchenoglanis ngamensis | .05-1.2 | ok:s | n
svansstrecksbarb | Svansstrecksbarb | Enteromius poechii | .005-.03 | ok:o fa:o | d
blabandsbarb | Blåbandad barb | Enteromius fasciolatus | .001-.005 | ok:s fa:s | d
dvargcitharin | Dvärgcitharin | Nannocharax multifasciatus | .001-.003 | ok:s | d
flasknos | Flasknosfisk | Mormyrus lacerda | .1-2 | ok:s | n
strimtetra | Strimtetra | Brycinus lateralis | .005-.03 | ok:v za:v fa:v | d
vundu | Vundu | Heterobranchus longifilis | 5-55 | za:l ko:l | n
chessa | Chessa | Distichodus schenga | .2-4 | za:o | s
nkupe | Nkupe | Distichodus mossambicus | .3-6 | za:s | s
brunpipmal | Brun pipmal | Synodontis zambezensis | .05-.9 | za:v fa:v | n
manyamelabeo | Manyamelabeo | Labeo altivelis | .3-4 | za:o | s
lilalabeo | Lila labeo | Labeo congoro | .2-4.1 | za:s fa:s | d
karibatilapia | Karibatilapia | Oreochromis mortimeri | .2-3.9 | za:o | s
langnos | Långnosfisk | Mormyrus longirostris | .3-10 | za:o ma:o | n
kapenta | Kapenta | Limnothrissa miodon | .003-.02 | za:v ta:v | n
flodkantnal | Flodkantnål | Microphis fluviatilis | .001-.01 | fl:s za:s | d
marmoral | Marmorerad ål | Anguilla labiata | .3-16 | za:s fa:s | n
gulfisk | Storfjällig gulfisk | Labeobarbus marequensis | .2-6 | za:o fa:o | d
flackigkilli | Fläckig killi | Nothobranchius orthonotus | .001-.008 | za:s | s
halvmanelabeo | Halvmånelabeo | Labeo lunatus | .2-2.7 | fa:o | d
zambezigulfisk | Zambezigulfisk | Labeobarbus codringtonii | .2-3 | fa:o | d
sugmal | Liten sugmal | Chiloglanis neumanni | .002-.01 | fa:o | n
bergsmal | Bergsmal | Amphilius uranoscopus | .01-.06 | fa:o | n
stromfisk | Bandad strömfisk | Opsaridium zambezense | .005-.03 | fa:v | d
papegojelefant | Papegojelefantfisk | Cyphomyrus discorhynchus | .02-.25 | fa:s | s
orangebarb | Orangefenad barb | Enteromius eutaenia | .005-.04 | fa:o | d
flodsmorbult | Flodsmörbult | Awaous aeneofuscus | .01-.15 | fa:s | s
forsmal | Bredhuvad forsmal | Clariallabes platyprosopos | .02-.25 | fa:s | n
gronciklid | Grön storciklid | Sargochromis codringtonii | .1-1.5 | fa:s | s
kneria | Kneria | Kneria auriculata | .001-.008 | fa:s | d
stromcitharin | Strömcitharin | Nannocharax macropterus | .001-.005 | fa:s | d
malawizebra | Malawizebra | Maylandia zebra | .02-.1 | ma:v | d
rodzebra | Röd zebraciklid | Maylandia estherae | .02-.09 | ma:o | d
kenyi | Kenyi | Maylandia lombardoi | .02-.1 | ma:s | d
gulmalawi | Gul malawiciklid | Labidochromis caeruleus | .01-.04 | ma:o | d
guldstrimma | Guldstrimmad ciklid | Melanochromis auratus | .01-.05 | ma:o | s
demasoni | Demasoni | Chindongo demasoni | .005-.025 | ma:s | d
tapirciklid | Tapirciklid | Labeotropheus fuelleborni | .03-.15 | ma:o | d
pafagelsciklid | Påfågelsciklid | Aulonocara stuartgranti | .02-.07 | ma:s | s
utaka | Utaka | Copadichromis borleyi | .03-.15 | ma:v | d
delfinciklid | Blå delfinciklid | Cyrtocara moorii | .05-.35 | ma:s | s
giraffciklid | Giraffciklid | Nimbochromis venustus | .08-.5 | ma:s | s
sovarciklid | Sovarciklid | Nimbochromis livingstonii | .08-.5 | ma:s | s
knivciklid | Knivciklid | Dimidiochromis compressiceps | .05-.35 | ma:s | s
eldciklid | Eldciklid | Protomelas taeniolatus | .03-.15 | ma:o | s
elblaciklid | Elektrisk blå ciklid | Sciaenochromis fryeri | .03-.12 | ma:s | d
ncheni | Ncheni | Rhamphochromis esox | .1-1.2 | ma:s | s
kampango | Kampango | Bagrus meridionalis | .5-12 | ma:m | n
usipa | Usipa | Engraulicypris sardella | .001-.01 | ma:v | n
chambo | Chambo | Oreochromis karongae | .1-1.5 | ma:o | s
mpasa | Mpasa | Opsaridium microlepis | .2-4 | ma:s | s
malawipipmal | Malawipipmal | Synodontis njassae | .02-.2 | ma:o | n
flodmunruvare | Östlig munruvare | Astatotilapia calliptera | .01-.05 | ma:v | s
sapuwa | Sapuwa | Bathyclarias nyasensis | 1-30 | ma:m | n
frontosa | Frontosa | Cyphotilapia frontosa | .2-1.5 | ta:m | s
tropheus | Regnbågstropheus | Tropheus moorii | .03-.12 | ta:o | d
duboisi | Vitbandad tropheus | Tropheus duboisi | .02-.1 | ta:s | s
guldjulie | Guldjulie | Julidochromis ornatus | .005-.015 | ta:o | s
kejsarciklid | Kejsarciklid | Boulengerochromis microlepis | .5-4.5 | ta:m | d
tanganyikasardin | Tanganyikasardin | Stolothrissa tanganicae | .001-.005 | ta:v | n
burundiprinsessa | Burundiprinsessa | Neolamprologus brichardi | .005-.015 | ta:v | d
citronciklid | Citronciklid | Neolamprologus leleupi | .005-.02 | ta:s | s
femrandig | Femrandig ciklid | Neolamprologus tretocephalus | .02-.1 | ta:o | d
snackskalsciklid | Snäckskalsciklid | Lamprologus ocellatus | .002-.01 | ta:s | s
parlciklid | Pärlciklid | Altolamprologus calvus | .02-.08 | ta:s | s
sardinciklid | Sardinciklid | Cyprichromis leptosoma | .005-.02 | ta:v | d
fjaderfensciklid | Fjäderfensciklid | Ophthalmotilapia ventralis | .02-.08 | ta:s | s
smorbultsciklid | Smörbultsciklid | Eretmodus cyanostictus | .005-.02 | ta:o | d
mukeke | Mukeke | Lates stappersii | .2-3 | ta:o | n
tanganyikaabborre | Tanganyikaabborre | Lates angustifrons | 2-100 | ta:m | n
gokmal | Gökmal | Synodontis multipunctatus | .02-.2 | ta:s | n
algatare | Vitprickig algätare | Petrochromis trewavasae | .05-.2 | ta:s | d
fjallatare | Fjällätare | Perissodus microlepis | .01-.04 | ta:s | s
burtoni | Burtons munruvare | Astatotilapia burtoni | .01-.06 | ta:o | d
tanganyikatilapia | Tanganyikatilapia | Oreochromis tanganicae | .2-2.5 | ta:o | s
djupciklid | Randig djupciklid | Bathybates fasciatus | .1-.7 | ta:s | n
tanganyikakilli | Tanganyikakilli | Lamprichthys tanganicanus | .01-.04 | ta:s | s
goliattigerfisk | Goliattigerfisk | Hydrocynus goliath | 3-70 | ko:l | d
praktfengadda | Praktfengädda | Polypterus ornatipinnis | .2-1.5 | ko:s | n
bandfengadda | Bandad fengädda | Polypterus delhezi | .05-.4 | ko:s | n
ormfengadda | Ormfengädda | Erpetoichthys calabaricus | .02-.15 | ko:o | n
elefantnos | Elefantnosfisk | Gnathonemus petersii | .03-.2 | ko:o | n
myrslokfisk | Myrslokfisk | Campylomormyrus tamandua | .05-.6 | ko:s | n
sexbandsfisk | Sexbandad gräsfisk | Distichodus sexfasciatus | .3-8 | ko:s | s
langnosgrasfisk | Långnosad gräsfisk | Distichodus lusosso | .1-2 | ko:s | d
fjarilsfisk | Afrikansk fjärilsfisk | Pantodon buchholzi | .005-.02 | ko:s | s
buffelhuvud | Buffelhuvudciklid | Steatocranus casuarius | .01-.06 | ko:o | d
kongotetra | Kongotetra | Phenacogrammus interruptus | .003-.015 | ko:v | d
gultetra | Gul kongotetra | Alestopetersius caudalis | .002-.01 | ko:v | s
jatteblasfisk | Jätteblåsfisk | Tetraodon mbu | .5-6 | ko:m | d
kongoblasfisk | Kongoblåsfisk | Tetraodon miurus | .02-.2 | ko:s | n
anglapipmal | Änglapipmal | Synodontis angelicus | .05-.8 | ko:s | n
uppochnermal | Upp-och-nermal | Synodontis nigriventris | .005-.02 | ko:o | n
leopardbuskfisk | Leopardbuskfisk | Ctenopoma acutirostre | .02-.12 | ko:o | s
kongodvarg | Kongodvärgciklid | Nanochromis parilus | .002-.01 | ko:s | s
ormhuvud | Afrikansk ormhuvudfisk | Parachanna obscura | .1-1.5 | ko:s | s
fenatare | Fenätare | Phago boulengeri | .01-.06 | ko:s | d
grottbarb | Blind grottbarb | Caecobarbus geertsii | .003-.015 | ko:l | n
kongojattemal | Kongojättemal | Chrysichthys cranchii | 5-130 | ko:l | n
kongosill | Kongosill | Potamothrissa obtusirostris | .001-.004 | ko:v | s
glasmal | Strimmig glasmal | Pareutropius debauwi | .002-.008 | ko:v | s
maskfjaril | Maskerad fjärilsfisk | Chaetodon semilarvatus | .05-.3 | ro:o | d
vimpelfisk | Röda havets vimpelfisk | Heniochus intermedius | .05-.25 | ro:o | s
sohalkirurg | Sohalkirurg | Acanthurus sohal | .1-1 | ro:o | d
lilakirurg | Lila kirurgfisk | Zebrasoma xanthurum | .05-.3 | ro:s | s
orkidefisk | Orkidédvärgabborre | Pseudochromis fridmani | .002-.006 | ro:s | s
rodahavsclown | Röda havets clownfisk | Amphiprion bicinctus | .01-.06 | ro:v | d
kvastlappfisk | Kvastläppfisk | Cheilinus lunulatus | .2-2.5 | ro:s | s
klunzinger | Klunzingers läppfisk | Thalassoma rueppellii | .02-.15 | ro:v | d
arabiskkejsare | Arabisk kejsarfisk | Pomacanthus asfur | .1-1 | ro:s | s
halvmanekejsare | Halvmånekejsarfisk | Pomacanthus maculosus | .2-2.5 | ro:s zz:s | s
picassofisk | Arabisk picassofisk | Rhinecanthus assasi | .05-.4 | ro:s | d
korallabborre | Röda havets korallabborre | Plectropomus marisrubri | 1-12 | ro:m | s
papegojfisk | Tvåfärgad papegojfisk | Cetoscarus bicolor | .5-5 | ro:s | d
maskblasfisk | Maskerad blåsfisk | Arothron diadematus | .1-.8 | ro:s | n
koffertfisk | Blåsvansad koffertfisk | Ostracion cyanurus | .02-.15 | ro:s | d
forsskal | Forsskåls mullus | Parupeneus forsskali | .05-.4 | ro:v | s
ficklampsfisk | Ficklampsfisk | Photoblepharon steinitzi | .005-.03 | ro:s zz:s | n
suezfusiljar | Suezfusiljär | Caesio suevica | .05-.4 | ro:v | s
darrocka | Panterdarrocka | Torpedo panthera | .5-8 | ro:s | n
drakfisk | Indisk drakfisk | Pterois miles | .1-1.2 | ro:s zz:s go:s | n
tvabandsbraxen | Tvåbandsbraxen | Acanthopagrus bifasciatus | .2-2 | ro:o zz:o go:s | s
santer | Santer | Cheimerius nufar | .2-6.6 | ro:o zz:o go:v | s
krokodilfisk | Krokodilfisk | Papilloculiceps longiceps | .2-2 | ro:s zz:s | n
prickigsotlapp | Prickig sötläpp | Plectorhinchus gaterinus | .2-1.5 | ro:o zz:o | n
tradgardsal | Röda havets trädgårdsål | Gorgasia sillneri | .05-.2 | ro:s | d
geometriskmurana | Geometrisk muräna | Gymnothorax griseus | .1-.8 | ro:s zz:s | n
afrikanskmane | Afrikansk silvermåne | Monodactylus falciformis | .02-.3 | ro:o zz:v go:v | s
puderkirurg | Puderblå kirurgfisk | Acanthurus leucosternon | .05-.4 | zz:s | d
kaninfisk | Afrikansk kaninfisk | Siganus sutor | .1-2 | zz:v go:s | d
allard | Allards clownfisk | Amphiprion allardi | .01-.06 | zz:v | d
guldbandslappfisk | Guldbandad läppfisk | Thalassoma hebraicum | .02-.2 | zz:v | d
fagellappfisk | Indisk fågelläppfisk | Gomphosus caeruleus | .02-.15 | zz:s | d
vitrandig | Vitrandig sötläpp | Plectorhinchus playfairi | .3-5 | zz:s | n
kvastfening | Kvastfening | Latimeria chalumnae | 20-95 | zz:l go:l | n
drottningmakrill | Drottningmakrill | Scomberomorus plurilineatus | 1-12 | zz:s go:s | d
nashornsfisk | Indisk näshornsfisk | Naso elegans | .2-1.5 | zz:s | s
grymtfisk | Fläckig grymtfisk | Pomadasys commersonnii | .3-9 | zz:o go:o | n
pompano | Prickig pompano | Trachinotus botla | .2-3 | zz:o go:o | s
svartstjart | Svartfläcksbraxen | Diplodus capensis | .2-3 | zz:o go:o | s
marleyi | Kapfjärilsfisk | Chaetodon marleyi | .05-.3 | zz:s go:s | d
knivkaft | Natalknivkäke | Oplegnathus robinsoni | .5-7 | zz:s go:s | s
kapgrouper | Gulbukig havsabborre | Epinephelus marginatus | 1-35 | zz:s go:s | s
galjoen | Galjoen | Dichistius capensis | .5-6.5 | go:s | s
vitsteenbras | Vit steenbras | Lithognathus lithognathus | 2-30 | go:m | n
snoek | Snoek | Thyrsites atun | 1-8 | go:v | d
kingklip | Kingklip | Genypterus capensis | 1-15 | go:s | n
gulstjart | Storgulstjärt | Seriola lalandi | 3-50 | go:s | d
sjuttiofyra | Sjuttiofyran | Polysteganus undulosus | 1-15 | go:m | d
sjugalad | Sjugälad haj | Notorynchus cepedianus | 10-107 | go:l | n
pyjamashaj | Pyjamashaj | Poroderma africanum | 1-9 | go:s | n
puffadderhaj | Puffadderhaj | Haploblepharus edwardsii | .3-1.5 | go:o | n
plognosfisk | Plognosfisk | Callorhinchus capensis | 1-7 | go:m | n
rodroman | Röd roman | Chrysoblephus laticeps | .3-4.2 | go:o | d
rodsteenbras | Röd steenbras | Petrus rupestris | 5-70 | go:l | s
musselknackare | Svart musselknäckare | Cymatoceps nasutus | 3-35 | go:m | d
kabeljou | Kabeljou | Argyrosomus inodorus | 1-35 | go:m | n
kapkummel | Kapkummel | Merluccius capensis | .3-10 | go:v | n
sjohast | Knysnasjöhäst | Hippocampus capensis | .002-.008 | go:m | s
klipfisk | Klipfisk | Clinus superciliosus | .05-.5 | go:v | d
kapknot | Kapknot | Chelidonichthys capensis | .3-3 | go:o | n
stingrocka | Blå stingrocka | Dasyatis chrysonota | 2-25 | go:s | s
gitarrocka | Kapgitarrocka | Acroteriobatus annulatus | .5-10 | go:s | d
zebrabraxen | Zebrabraxen | Diplodus hottentotus | .3-6 | zz:s go:o | d
'''

ARTER = []
for rad in LISTA.strip().split('\n'):
    i, namn, latin, kg, var, tid = [x.strip() for x in rad.split('|')]; a, b = map(float, kg.split('-')); omr = {OMR[o]: r for o, r in (q.split(':') for q in var.split())}
    utseende = {**CIKLIDER, **SOTVATTEN, **HAVET}.get(i)
    if utseende is None: continue
    ARTER.append({'rita': rita, **utseende, 'id': 'af_' + i, 'namn': namn, 'latin': latin, 'min': a, 'max': b, 'omr': omr, 'r': min(omr.values(), key='vosml'.index), 'tid': TID[tid], 'vatten': 'salt' if {'rodahavet', 'zanzibar', 'godahoppsudden'} & set(omr) else 'söt'})
