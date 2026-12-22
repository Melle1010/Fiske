"""Alla arter i Korallhavet i den ordning de står i indexet: namn, vikt, sällsynthet, tid och område. Hur de ser ut står i omg1.py–omg8.py.
id | svenskt namn | latin | min kg | max kg | tid (n s d) | områden och sällsynthet där. Vattnet är salt om inget annat står sist på raden."""
KORT = dict(la='lagunen', sa='sandrevlan', ma='mangroven', cl='clownrevet', sj='sjograsangen', at='atollen', ko='koralltorget', vu='vulkanon', sk='skeppsvraket', yt='yttrerevet',
            ha='hajpasset', ba='storabarriaren', bl='blahalet', op='oppnahavet', br='djuphavsbranten', gr='djuphavsgraven')
OMRADEN = list(KORT.values())
RADER = '''
gronfroken | Blågrön frökenfisk | Chromis viridis | .005 | .03 | d | la:v cl:v ko:v
sergeant | Sergeantfisk | Abudefduf vaigiensis | .05 | .35 | d | la:v at:o sk:v
trebandad | Trebandad frökenfisk | Dascyllus aruanus | .005 | .04 | d | la:v cl:o
citronfroken | Citronfrökenfisk | Pomacentrus moluccensis | .005 | .03 | d | la:o cl:o
safirfroken | Safirfrökenfisk | Chrysiptera cyanea | .004 | .025 | d | la:o
blamulte | Blåfläckig multe | Crenimugil seheli | .2 | 4 | s | la:v sa:o ma:o | salt & bräckt
mojarra | Lagunmojarra | Gerres oyena | .02 | .4 | s | la:v sa:v
silversida | Lagunsilversida | Atherinomorus lacunosus | .005 | .06 | n | la:v sj:v
gulmullus | Gulstrimmig mullus | Mulloidichthys flavolineatus | .1 | 1.2 | n | la:v sa:v at:o
treflackig | Trefläckig läppfisk | Halichoeres trimaculatus | .04 | .4 | d | la:o sa:o
rodaxlad | Rödaxlad läppfisk | Stethojulis bandanensis | .01 | .09 | d | la:o
picasso | Picassofisk | Rhinecanthus aculeatus | .05 | .6 | d | la:o at:o
juvelblasfisk | Juvelblåsfisk | Canthigaster solandri | .01 | .07 | s | la:s cl:o
tradfjaril | Trådfjärilsfisk | Chaetodon auriga | .04 | .3 | s | la:s ko:o
epaletthaj | Epåletthaj | Hemiscyllium ocellatum | .5 | 4 | n | la:s at:s
stenfisk | Stenfisk | Synanceia verrucosa | .3 | 2.4 | n | la:m vu:m

sillago | Sandsillago | Sillago ciliata | .1 | 1.3 | s | sa:v
flundra | Storfläckig sandflundra | Pseudorhombus arsius | .1 | 1.6 | n | sa:v ma:o
raksmorbult | Gul räksmörbult | Cryptocentrus cinctus | .005 | .03 | d | sa:v
odlefisk | Sandödlefisk | Synodus dermatogenys | .03 | .35 | s | sa:o vu:o
platthuvud | Mörkt platthuvud | Platycephalus fuscus | .4 | 14 | n | sa:s ma:o
leopardvar | Leopardvar | Bothus pantherinus | .1 | 1.2 | n | sa:o at:o
blakind | Blåkindad smörbult | Valenciennea strigata | .01 | .08 | d | sa:s
blatrevally | Blåfenad trevally | Caranx melampygus | .5 | 12 | s | sa:s at:o
guldtrevally | Guldtrevally | Gnathanodon speciosus | .5 | 15 | s | sa:s ha:o
tradgardsal | Fläckig trädgårdsål | Heteroconger hassi | .01 | .07 | d | sa:s
sanddykare | Sanddykare | Trichonotus setiger | .005 | .03 | d | sa:s
rakkniv | Påfågelsrakkniv | Iniistius pavo | .1 | 1.5 | d | sa:s
pafageltunga | Påfågelstunga | Pardachirus pavoninus | .1 | .9 | n | sa:s
maskrocka | Blåfläckig stingrocka | Neotrygon kuhlii | .5 | 5 | n | sa:s sj:s
flygsimpa | Orientalisk flygsimpa | Dactyloptena orientalis | .1 | 1.3 | n | sa:s vu:s
gitarrocka | Vitfläckig gitarrocka | Rhynchobatus australiae | 5 | 220 | n | sa:s ha:s

slamkrypare | Strimmig slamkrypare | Periophthalmus argentilineatus | .005 | .05 | d | ma:v | bräckt & salt
silverfloss | Silverflossfisk | Monodactylus argenteus | .02 | .7 | s | ma:v sj:o | bräckt & salt
argusfisk | Argusfisk | Scatophagus argus | .05 | 1.2 | s | ma:v | bräckt & salt
rutmulte | Fyrkantsmulte | Ellochelon vaigiensis | .3 | 5 | s | ma:o | salt & bräckt
maltavla | Måltavlefisk | Terapon jarbua | .05 | .9 | n | ma:v sa:o | salt & bräckt
glasfisk | Mangroveglasfisk | Ambassis interrupta | .003 | .02 | n | ma:v | bräckt & salt
sprutfisk | Sprutfisk | Toxotes jaculatrix | .05 | .7 | d | ma:o | bräckt & salt
mangrovesnapper | Mangrovesnapper | Lutjanus argentimaculatus | .3 | 15 | n | ma:o | salt & bräckt
slamhoppare | Blåprickig slamkrypare | Boleophthalmus caeruleomaculatus | .02 | .15 | d | ma:s | bräckt & salt
havsruda | Gulfenad havsruda | Acanthopagrus australis | .2 | 4 | n | ma:o sj:o | salt & bräckt
nabbgadda | Fläckstjärtad näbbgädda | Strongylura strongylura | .05 | .6 | s | ma:s | salt & bräckt
barramundi | Barramundi | Lates calcarifer | .5 | 50 | n | ma:s | bräckt, salt & söt
mjolkfisk | Mjölkfisk | Chanos chanos | .5 | 14 | d | ma:s at:s | salt & bräckt
tarpon | Stillahavstarpon | Megalops cyprinoides | .3 | 7 | n | ma:s | salt & bräckt
tradfisk | Blå trådfisk | Eleutheronema tetradactylum | .5 | 40 | s | ma:s | salt & bräckt
sagrocka | Grön sågrocka | Pristis zijsron | 20 | 350 | n | ma:l | salt & bräckt

clownfisk | Clownfisk | Amphiprion ocellaris | .005 | .04 | d | cl:v
trepunkt | Trefläckig frökenfisk | Dascyllus trimaculatus | .01 | .06 | d | cl:v
gulstjart | Gulstjärtad frökenfisk | Chrysiptera parasema | .003 | .015 | d | cl:v
neonfroken | Neonfrökenfisk | Pomacentrus coelestis | .004 | .02 | d | cl:v ba:v
putsarfisk | Putsarfisk | Labroides dimidiatus | .004 | .02 | d | cl:o ko:o
percula | Perculaclownfisk | Amphiprion percula | .005 | .04 | d | cl:o
eldclown | Eldclownfisk | Amphiprion melanopus | .01 | .07 | d | cl:o
clarks | Clarks clownfisk | Amphiprion clarkii | .01 | .08 | d | cl:o
rosaclown | Rosa clownfisk | Amphiprion perideraion | .005 | .05 | s | cl:s
barriarclown | Barriärclownfisk | Amphiprion akindynos | .01 | .07 | d | cl:s ba:o
guldfroken | Guldfrökenfisk | Amblyglyphidodon aureus | .01 | .06 | d | cl:o yt:o
kungsdvarg | Kunglig dvärgabborre | Pictichromis paccagnellae | .003 | .015 | s | cl:o
huggslem | Gulstjärtad slemfisk | Meiacanthus atrodorsalis | .005 | .02 | d | cl:o
vinclown | Vinröd clownfisk | Amphiprion biaculeatus | .01 | .12 | s | cl:s
sadelclown | Sadelclownfisk | Amphiprion polymnus | .01 | .09 | s | cl:s
banggai | Banggaikardinal | Pterapogon kauderni | .003 | .015 | n | cl:s
harlekinfil | Harlekinfilfisk | Oxymonacanthus longirostris | .005 | .03 | d | cl:s ko:s
clowngrodfisk | Clowngrodfisk | Antennarius maculatus | .02 | .15 | n | cl:m

natkantnal | Nätkantnål | Corythoichthys intestinalis | .001 | .008 | d | sj:v
sjograskanin | Sjögräskaninfisk | Siganus fuscescens | .05 | .9 | n | sj:v
sjograspapegoj | Sjögräspapegojfisk | Leptoscarus vaigiensis | .05 | .7 | d | sj:v
halvnabb | Kortnosad halvnäbb | Hyporhamphus quoyi | .02 | .25 | s | sj:v ma:o
trumpetare | Fyrstrimmig trumpetare | Pelates quadrilineatus | .03 | .4 | n | sj:o
korallmal | Korallmal | Plotosus lineatus | .02 | .4 | n | sj:o cl:o
kejsarbrax | Tumavtrycksbrax | Lethrinus harak | .1 | 2 | s | sj:o
guldkanin | Guldfläckig kaninfisk | Siganus guttatus | .1 | 1.4 | n | sj:s ma:s
blakanin | Blåstrimmig kaninfisk | Siganus doliatus | .05 | .6 | d | sj:o ko:o
borstfil | Borstfilfisk | Acreichthys tomentosus | .01 | .06 | s | sj:s
cigarrlapp | Cigarrläppfisk | Cheilio inermis | .05 | .8 | d | sj:s
sjohast | Gul sjöhäst | Hippocampus kuda | .005 | .04 | d | sj:s
taggsjohast | Taggig sjöhäst | Hippocampus histrix | .003 | .02 | s | sj:s vu:s
alligatornal | Alligatorkantnål | Syngnathoides biaculeatus | .005 | .04 | s | sj:s
rakfisk | Räkfisk | Aeoliscus strigatus | .002 | .012 | d | sj:s cl:s
kohorn | Kohornsfisk | Lactoria cornuta | .05 | .9 | d | sj:s
dvargsjohast | Dvärgsjöhäst | Hippocampus bargibanti | .0002 | .001 | s | sj:m ba:m
spokkantnal | Spökkantnål | Solenostomus paradoxus | .001 | .01 | n | sj:m vu:m

blasnapper | Blåstrimmig snapper | Lutjanus kasmira | .05 | .7 | n | at:v sk:o
fangkirurg | Fångkirurgfisk | Acanthurus triostegus | .03 | .3 | d | at:v vu:v
storogtagg | Storögd taggmakrill | Selar crumenophthalmus | .05 | .7 | n | at:v ha:v op:v
bikaka | Bikakshavsabborre | Epinephelus merra | .05 | .6 | n | at:v vu:o
tvaflack | Tvåfläckig snapper | Lutjanus bohar | .5 | 14 | n | at:o ha:o yt:o
puckelsnapper | Puckelsnapper | Lutjanus gibbus | .2 | 3 | n | at:o
storogbrax | Storögd kejsarbrax | Monotaxis grandoculis | .2 | 5.5 | n | at:o yt:o
enhorning | Blåtaggig enhörningsfisk | Naso unicornis | .3 | 7 | d | at:o yt:o
svartfenshaj | Svartfenad revhaj | Carcharhinus melanopterus | 2 | 24 | s | at:s ha:s
jattetrevally | Jättetrevally | Caranx ignobilis | 2 | 80 | s | at:s ha:s yt:s
svarttrevally | Svart trevally | Caranx lugubris | .5 | 17 | s | at:s bl:s
bonefish | Atollbonefish | Albula glossodonta | .5 | 9 | s | at:s
titantryckar | Titantryckarfisk | Balistoides viridescens | .5 | 10 | d | at:s
vitprick | Vitprickig blåsfisk | Arothron hispidus | .1 | 3 | n | at:s sj:s
napoleon | Napoleonfisk | Cheilinus undulatus | 2 | 190 | d | at:m ba:m yt:m
buffelpapegoj | Buffelpapegojfisk | Bolbometopon muricatum | 5 | 75 | d | at:m ba:m

vagabond | Vagabondfjärilsfisk | Chaetodon vagabundus | .03 | .2 | d | ko:v
tvafargad | Tvåfärgad kejsarfisk | Centropyge bicolor | .01 | .08 | d | ko:v ba:o
kulhuvud | Kulhuvudpapegojfisk | Chlorurus spilurus | .1 | 1.5 | d | ko:v at:o ba:v
palettkirurg | Palettkirurgfisk | Paracanthurus hepatus | .05 | .6 | d | ko:o cl:s
strimkirurg | Blåstrimmig kirurgfisk | Acanthurus lineatus | .1 | .8 | d | ko:o vu:o
citronkirurg | Citronkirurgfisk | Zebrasoma flavescens | .03 | .3 | d | ko:o
segelkirurg | Segelkirurgfisk | Zebrasoma velifer | .05 | .8 | d | ko:s
tvattbjorn | Tvättbjörnsfjärilsfisk | Chaetodon lunula | .03 | .25 | n | ko:s sk:s
pincettfisk | Pincettfisk | Chelmon rostratus | .02 | .2 | d | ko:o ba:o
gulpincett | Gul pincettfisk | Forcipiger flavissimus | .02 | .2 | d | ko:o yt:o
vimpelfisk | Vimpelfisk | Heniochus acuminatus | .05 | .5 | s | ko:o sk:o
strimtryckar | Orangestrimmig tryckarfisk | Balistapus undulatus | .05 | .8 | d | ko:o yt:o
sadelfjaril | Sadelfjärilsfisk | Chaetodon ephippium | .04 | .3 | s | ko:s
ravfisk | Rävfisk | Siganus vulpinus | .05 | .4 | s | ko:s
kejsarfisk | Kejsarfisk | Pomacanthus imperator | .1 | 1.4 | d | ko:s ba:s
pafagelkejsar | Påfågelskejsarfisk | Pygoplites diacanthus | .05 | .5 | s | ko:s yt:s
koran | Korankejsarfisk | Pomacanthus semicirculatus | .1 | 1.4 | s | ko:s
blamask | Blåmaskad kejsarfisk | Pomacanthus xanthometopon | .1 | 1.4 | s | ko:s
apelsinkirurg | Apelsintaggig kirurgfisk | Naso lituratus | .1 | 1.4 | d | ko:s
tvafargspapegoj | Tvåfärgad papegojfisk | Cetoscarus ocellatus | .5 | 10 | d | ko:s
clowntryckar | Clowntryckarfisk | Balistoides conspicillum | .1 | 2.2 | d | ko:s yt:s
morisk | Morisk idol | Zanclus cornutus | .03 | .3 | s | ko:s vu:s
koffertfisk | Gul koffertfisk | Ostracion cubicum | .02 | 1.2 | s | ko:s
mandarinfisk | Mandarinfisk | Synchiropus splendidus | .003 | .02 | s | ko:m

juvelfan | Juvelfanabborre | Pseudanthias squamipinnis | .01 | .07 | d | vu:v yt:v
kronhusar | Kronhusar | Sargocentron diadema | .02 | .15 | n | vu:v
neonfusiljar | Neonfusiljär | Pterocaesio tile | .05 | .4 | d | vu:v yt:o
purpurfan | Purpurfanabborre | Pseudanthias tuka | .01 | .05 | d | vu:o yt:o
eldsmorbult | Eldsmörbult | Nemateleotris magnifica | .002 | .01 | d | vu:s
juvelabborre | Juvelhavsabborre | Cephalopholis miniata | .1 | 2.5 | s | vu:s sk:s
zebradrak | Zebradrakfisk | Dendrochirus zebra | .02 | .3 | n | vu:s sk:s
lovskorpion | Lövskorpionfisk | Taenianotus triacanthus | .003 | .02 | n | vu:s
djavulsfisk | Djävulsfisk | Inimicus didactylus | .05 | .5 | n | vu:s
pegasus | Pegasusfisk | Eurypegasus draconis | .002 | .01 | s | vu:s
eldhok | Eldhökfisk | Neocirrhites armatus | .005 | .03 | s | vu:s
noshok | Långnosad hökfisk | Oxycirrhites typus | .005 | .04 | d | vu:s bl:s
flamkejsar | Flamkejsarfisk | Centropyge loricula | .01 | .08 | d | vu:s
akilles | Akilleskirurgfisk | Acanthurus achilles | .05 | .5 | d | vu:s
rhinopias | Algdrakhuvud | Rhinopias frondosa | .05 | .5 | n | vu:m

fusiljar | Gulstjärtad fusiljär | Caesio cuning | .1 | 1.4 | d | sk:v ha:v yt:v
strimkardinal | Femstrimmig kardinalfisk | Cheilodipterus quinquelineatus | .005 | .03 | n | sk:v bl:v
storoga | Månstjärtad storöga | Priacanthus hamrur | .1 | 2.5 | n | sk:o bl:o
drakfisk | Drakfisk | Pterois volitans | .1 | 1.4 | s | sk:o
snoflinga | Snöflingemuräna | Echidna nebulosa | .1 | 1 | n | sk:o
batfisk | Långfenad fladdermusfisk | Platax teira | .3 | 6 | d | sk:o
sotlapp | Strimmig sötläpp | Plectorhinchus vittatus | .3 | 5 | n | sk:o
trumpetfisk | Trumpetfisk | Aulostomus chinensis | .05 | 1.2 | s | sk:o yt:o
pyjamas | Pyjamaskardinal | Sphaeramia nematoptera | .003 | .02 | n | sk:o cl:o
barracuda | Chevronbarracuda | Sphyraena qenie | 1 | 15 | s | sk:s ha:v
antenndrak | Antenndrakfisk | Pterois antennata | .03 | .3 | n | sk:s
jattemurana | Jättemuräna | Gymnothorax javanicus | 2 | 30 | n | sk:s bl:s
zebramurana | Zebramuräna | Gymnomuraena zebra | .5 | 6 | n | sk:s vu:s
bandmurana | Blå bandmuräna | Rhinomuraena quaesita | .05 | .4 | s | sk:s
potatis | Potatishavsabborre | Epinephelus tukula | 3 | 100 | s | sk:s
rodkant | Rödkantad fladdermusfisk | Platax pinnatus | .1 | 3.5 | s | sk:s
harlekinlapp | Harlekinsötläpp | Plectorhinchus chaetodonoides | .3 | 7 | n | sk:s
igelkott | Fläckig igelkottsfisk | Diodon liturosus | .2 | 4 | n | sk:s
jatteabborre | Jättehavsabborre | Epinephelus lanceolatus | 20 | 400 | s | sk:l ba:l

pyramid | Pyramidfjärilsfisk | Hemitaurichthys polylepis | .03 | .2 | d | yt:v
manlapp | Månläppfisk | Thalassoma lunare | .04 | .4 | d | yt:v ba:v
fagellapp | Fågelläppfisk | Gomphosus varius | .03 | .35 | d | yt:o ko:o
regnbagsmakrill | Regnbågsmakrill | Elagatis bipinnulata | .5 | 15 | d | yt:o op:o ha:o
kungsmakrill | Smalbandad kungsmakrill | Scomberomorus commerson | 2 | 60 | s | yt:s ha:o
jobfisk | Grön jobfisk | Aprion virescens | .5 | 15 | s | yt:s
manabborre | Månstjärtad havsabborre | Variola louti | .3 | 12 | s | yt:s bl:s
svartvit | Svartvit snapper | Macolor niger | .3 | 5 | n | yt:s
segelsnapper | Segelfenad snapper | Symphorichthys spilurus | .5 | 9 | s | yt:s
slangkaft | Slangkäft | Epibulus insidiator | .1 | 2 | d | yt:s ko:s
draklapp | Drakläppfisk | Novaculichthys taeniourus | .05 | .6 | d | yt:s vu:s
hundtand | Hundtandstonfisk | Gymnosarda unicolor | 5 | 130 | s | yt:s ha:s
ornrocka | Fläckig örnrocka | Aetobatus ocellatus | 5 | 200 | s | yt:s at:s ha:s

sugfisk | Hajsugfisk | Echeneis naucrates | .1 | 2.3 | d | ha:v op:o
storogtrevally | Storögd trevally | Caranx sexfasciatus | .5 | 18 | n | ha:v sk:v
lotsfisk | Lotsfisk | Naucrates ductor | .05 | .5 | d | ha:o op:o
grarevhaj | Grå revhaj | Carcharhinus amblyrhynchos | 5 | 34 | s | ha:o yt:s
vitfenshaj | Vitfenad revhaj | Triaenodon obesus | 3 | 20 | n | ha:o bl:s
silverspets | Silverspetshaj | Carcharhinus albimarginatus | 10 | 160 | s | ha:s bl:s
hammarhaj | Tandad hammarhaj | Sphyrna lewini | 15 | 150 | n | ha:s bl:s
citronhaj | Stillahavscitronhaj | Negaprion acutidens | 10 | 200 | n | ha:s
zebrahaj | Zebrahaj | Stegostoma tigrinum | 5 | 40 | n | ha:s sa:s
skoterskehaj | Brun sköterskehaj | Nebrius ferrugineus | 10 | 150 | n | ha:s
tjurhaj | Tjurhaj | Carcharhinus leucas | 20 | 300 | s | ha:m ma:m
tigerhaj | Tigerhaj | Galeocerdo cuvier | 40 | 800 | n | ha:m op:m
vinghuvud | Vinghuvudhaj | Eusphyra blochii | 2 | 25 | s | ha:m
hajrocka | Hajrocka | Rhina ancylostomus | 10 | 135 | n | ha:m

taggfroken | Taggig frökenfisk | Acanthochromis polyacanthus | .01 | .06 | d | ba:v
guldsnapper | Guldstrimmig snapper | Lutjanus carponotatus | .1 | 1.6 | n | ba:v
monokel | Tvåstrimmig monokelbrax | Scolopsis bilineata | .03 | .3 | d | ba:v
korallring | Korallöring | Plectropomus leopardus | .5 | 23 | s | ba:o
strimpapegoj | Strimkindad papegojfisk | Scarus rivulatus | .2 | 2.2 | d | ba:o
trubbpapegoj | Trubbnosad papegojfisk | Chlorurus microrhinos | .5 | 7 | d | ba:o
tjocklapp | Tjockläppad läppfisk | Hemigymnus melapterus | .1 | 3 | d | ba:s
rodbrost | Rödbröstad läppfisk | Cheilinus fasciatus | .1 | 2 | d | ba:o
rodstrupe | Rödstrupig kejsarbrax | Lethrinus miniatus | .5 | 8 | n | ba:o
rainford | Rainfords fjärilsfisk | Chaetodon rainfordi | .02 | .15 | s | ba:o
tandlapp | Svartfläckig tandläppfisk | Choerodon schoenleinii | .5 | 14 | d | ba:s sj:s
harlekintand | Harlekinläppfisk | Choerodon fasciatus | .1 | .9 | d | ba:s
sadeloring | Sadelkorallöring | Plectropomus laevis | 1 | 24 | s | ba:s
kejsarsnapper | Kejsarsnapper | Lutjanus sebae | .5 | 30 | n | ba:s sk:s
sexband | Sexbandad kejsarfisk | Pomacanthus sexstriatus | .2 | 2.5 | s | ba:s
sapabborre | Sexstrimmig såpabborre | Grammistes sexlineatus | .03 | .4 | n | ba:s bl:s
skriftfil | Skriftfilfisk | Aluterus scriptus | .2 | 2.5 | d | ba:s
panter | Panterhavsabborre | Cromileptes altivelis | .3 | 7 | n | ba:m bl:m

blixtfisk | Blixtfisk | Anomalops katoptron | .01 | .2 | n | bl:v
soldatfisk | Storfjällig soldatfisk | Myripristis berndti | .05 | .6 | n | bl:v vu:o sk:o
blodhusar | Blodfläckig husarfisk | Neoniphon sammara | .03 | .3 | n | bl:v
svepare | Guldsvepare | Parapriacanthus ransonneti | .002 | .01 | n | bl:o sk:o
assessor | Blå assessor | Assessor macneilli | .002 | .01 | s | bl:o
mustaschal | Mustaschål | Conger cinereus | .2 | 5 | n | bl:s
brotula | Skäggbrotula | Brotula multibarbata | .1 | 3 | n | bl:o
kometfisk | Kometfisk | Calloplesiops altivelis | .02 | .15 | n | bl:s
zebranal | Zebrakantnål | Dunckerocampus dactyliophorus | .001 | .008 | s | bl:s sk:s
flerband | Flerbandad kejsarfisk | Paracentropyge multifasciata | .01 | .07 | s | bl:s
pilspets | Pilspetsabborre | Belonoperca chabanaudi | .01 | .09 | n | bl:s
flamsnapper | Långstjärtad flamsnapper | Etelis coruscans | .5 | 20 | n | bl:s br:o
djupsnapper | Bandad djupsnapper | Pristipomoides zonatus | .2 | 2 | n | bl:s
drakmurana | Drakmuräna | Enchelycore pardalis | .5 | 4 | n | bl:s
kakelfisk | Blåhuvad kakelfisk | Hoplolatilus starcki | .01 | .1 | d | bl:s
tjurhuvudhaj | Zebratjurhuvudhaj | Heterodontus zebra | 1 | 12 | n | bl:s
ravhaj | Stillahavsrävhaj | Alopias pelagicus | 10 | 88 | s | bl:s

bonit | Bonit | Katsuwonus pelamis | 1 | 18 | d | op:v
flygfisk | Flygfisk | Exocoetus volitans | .03 | .3 | n | op:v
havstagg | Havstaggmakrill | Decapterus macarellus | .05 | .8 | n | op:v
havstryckar | Havstryckarfisk | Canthidermis maculata | .2 | 2.5 | d | op:o
gulfena | Gulfenad tonfisk | Thunnus albacares | 3 | 190 | d | op:o
guldmakrill | Guldmakrill | Coryphaena hippurus | 1 | 38 | d | op:o
silkeshaj | Silkeshaj | Carcharhinus falciformis | 10 | 280 | s | op:s
blahaj | Blåhaj | Prionace glauca | 10 | 200 | s | op:s
storogtonfisk | Storögd tonfisk | Thunnus obesus | 5 | 180 | n | op:s
albacora | Långfenad tonfisk | Thunnus alalunga | 3 | 60 | s | op:s
wahoo | Wahoo | Acanthocybium solandri | 3 | 80 | d | op:s
segelfisk | Segelfisk | Istiophorus platypterus | 10 | 100 | d | op:s ha:s
strimmarlin | Strimmig marlin | Kajikia audax | 20 | 220 | d | op:s
svardfisk | Svärdfisk | Xiphias gladius | 20 | 530 | n | op:s
slankklump | Slank klumpfisk | Ranzania laevis | 1 | 14 | d | op:s
glansfisk | Glansfisk | Lampris guttatus | 10 | 160 | s | op:s
arfenhaj | Årfenhaj | Carcharhinus longimanus | 15 | 170 | s | op:s
makohaj | Makohaj | Isurus oxyrinchus | 20 | 500 | s | op:s
orlogsfisk | Örlogsmansfisk | Nomeus gronovii | .005 | .1 | d | op:s
cigarrhaj | Cigarrhaj | Isistius brasiliensis | .2 | 1.5 | n | op:s br:s gr:s
blamarlin | Blå marlin | Makaira nigricans | 50 | 620 | d | op:m
manta | Manta | Mobula birostris | 100 | 1800 | d | op:m
klumpfisk | Spetsstjärtad klumpfisk | Masturus lanceolatus | 50 | 1500 | d | op:m
svartmarlin | Svart marlin | Istiompax indica | 60 | 700 | s | op:l
valhaj | Valhaj | Rhincodon typus | 500 | 18000 | s | op:l ha:l

alfonsino | Alfonsino | Beryx splendens | .2 | 4 | n | br:v
yxfisk | Silveryxfisk | Argyropelecus aculeatus | .003 | .02 | s | br:v gr:v
lanternfisk | Sträv lanternfisk | Myctophum asperum | .003 | .015 | n | br:v gr:v
borstmun | Blek borstmun | Cyclothone pallida | .0005 | .002 | d | br:v gr:v
skolast | Avgrundsskoläst | Coryphaenoides armatus | .2 | 4.5 | d | br:o gr:v
stralkastare | Strålkastarfisk | Diaphus effulgens | .005 | .04 | n | br:o gr:o
kardinal | Teleskopabborre | Epigonus telescopus | .1 | 3 | s | br:o
orangeruff | Atlantisk soldatfisk | Hoplostethus atlanticus | .3 | 7 | s | br:o
oreo | Svart oreo | Allocyttus niger | .3 | 2 | d | br:o
lykthaj | Lysande lykthaj | Etmopterus lucifer | .1 | 1 | n | br:o
spegelpers | Spegelpersfisk | Zenopsis nebulosa | .3 | 3 | s | br:s
huggorm | Huggormsfisk | Chauliodus sloani | .01 | .05 | n | br:s gr:o
svartdrake | Svart djuphavsdrake | Idiacanthus fasciola | .01 | .06 | n | br:s gr:o
stoppljus | Stoppljuskäft | Malacosteus niger | .02 | .15 | s | br:s gr:s
huggtand | Huggtandsfisk | Anoplogaster cornuta | .02 | .15 | d | br:s gr:o
svaljare | Svart sväljare | Chiasmodon niger | .01 | .1 | d | br:s gr:s
tripod | Tripodfisk | Bathypterois grallator | .05 | .25 | d | br:s gr:s
tradal | Trådål | Nemichthys scolopaceus | .02 | .15 | s | br:s gr:s
havsmus | Långnosad havsmus | Rhinochimaera pacifica | 1 | 8 | s | br:s gr:s
valfisk | Röd valfisk | Rondeletia loricata | .01 | .06 | d | br:s gr:s
piskmarulk | Piskspömarulk | Gigantactis vanhoeffeni | .1 | .7 | n | br:s gr:s
trippelmarulk | Trevårtig lyktfisk | Cryptopsaras couesii | .1 | 3 | n | br:s gr:o
snigelfisk | Djuphavssnigelfisk | Notoliparis kermadecensis | .05 | .3 | d | br:s gr:o
kraghaj | Kråshaj | Chlamydoselachus anguineus | 2 | 15 | n | br:m gr:m
blobfisk | Blobfisk | Psychrolutes microporos | .5 | 9 | d | br:m
sillkung | Sillkung | Regalecus glesne | 20 | 270 | s | br:l
trollhaj | Trollhaj | Mitsukurina owstoni | 30 | 210 | n | br:l gr:l
storgap | Storgapshaj | Megachasma pelagios | 100 | 1200 | n | br:l
djupmarulk | Djuphavsmarulk | Melanocetus johnsonii | .05 | .8 | n | gr:m
fotbollsfisk | Fotbollsfisk | Himantolophus sagamius | .5 | 11 | n | gr:m
fanfena | Solfjädersmarulk | Caulophryne jordani | .05 | .7 | n | gr:m
pelikanal | Pelikanål | Eurypharynx pelecanoides | .05 | .6 | s | gr:m
tunnoga | Tunnögonfisk | Opisthoproctus soleatus | .01 | .05 | s | gr:m
teleskop | Teleskopfisk | Gigantura chuni | .01 | .07 | d | gr:m
marianer | Marianersnigelfisk | Pseudoliparis swirei | .05 | .2 | d | gr:l
'''
TID = dict(n='natt', s='skymning', d='dag')


def tabell():
    ut = []
    for rad in RADER.strip().splitlines():
        if not rad.strip(): continue
        d = [x.strip() for x in rad.split('|')]; omr = {KORT[o]: r for o, r in (x.split(':') for x in d[6].split())}
        ut.append(dict(id='ko_' + d[0], namn=d[1], latin=d[2], min=float(d[3]), max=float(d[4]), tid=TID[d[5]], omr=omr, r=min(omr.values(), key='vosml'.index), vatten=d[7] if len(d) > 7 else 'salt'))
    return ut
