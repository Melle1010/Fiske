# Fiske som Android-app

Appen på Google Play. Den visar spelet på https://melle1010.github.io/Fiske/ i helskärm. Allt som ändras i spelet kommer in i appen av sig själv
när det läggs ut, så en ny fil behöver bara laddas upp i Play Console när något i den här mappen ändras.

| Fil | Vad |
| --- | --- |
| `app/src/main/java/com/molfie/fiske/MainActivity.java` | Hela appen: helskärm, startbild, bakåtknappen, tangentbordet och rutan "Inget internet". |
| `../prototyp/appen.js` | Spelets del: säger till när kartan är ritad, håller skärmen tänd och stänger det som är öppet när man trycker bakåt. |
| `ikon.py` | Gör ikonen i lager och startbilden, av samma ritning som `app-ikon/`. |
| `app/build.gradle` | Namn, version och vilken Android den är gjord för. |

- Appens id är `com.molfie.fiske`. Det går aldrig att byta när appen har laddats upp.
- Fungerar på Android 8 och nyare. `targetSdk` är 36, som Google Play kräver för nya appar sedan 2026-08-31.
- Spelet i appen har ett eget lager, skilt från Chrome. Den som har spelat i Chrome loggar in på sitt konto i appen och fortsätter.
- Appen är med flit inte märkt som spel (`android:appCategory="game"`): då kan Android 15 och nyare sänka den till 60 bilder i sekunden, och en del märken drar ner
  processorn för spel. Den ber också om skärmens högsta hastighet (`snabbSkarm`). Kategorin i butiken väljs i Play Console och påverkas inte.
- Hur fort kartan går på riktiga telefoner, i appen och i webbläsaren, skriver spelet i loggen (`matFart` i `prototyp/bat.js`, sorten `grafik`).
- `allowBackup` är av, eftersom kontot på servern sköter det sparade spelet.

## Nyckeln

Repot är offentligt, så nyckeln ligger aldrig här. Den ligger i projektets filer: `android/nyckel/fiske-uppladdning.jks` och `nyckel.properties`
(lösenordet). Varje ny version måste signeras med samma nyckel. Skulle den försvinna går det att begära en ny i Play Console
(Appintegritet, uppladdningsnyckel), eftersom Google har den riktiga appnyckeln.

## Bygga en ny version

Behöver JDK 17 eller nyare, Gradle 8.14 och Android SDK (`platforms;android-36`, `build-tools;36.0.0`), med `sdk.dir=...` i `android/local.properties`.

1. Höj `versionCode` med 1 i `app/build.gradle` (och `versionName` om du vill).
2. `cd android && gradle :app:bundleRelease -Pnyckel=/sökväg/till/nyckel.properties`
3. Filen att ladda upp: `app/build/outputs/bundle/release/app-release.aab`

GitHub bygger och provkör appen i tre Android-versioner varje gång den här mappen ändras (`.github/workflows/android-prov.yml`, `prov/prova.mjs`), med skärmbilder.
Prova mot spelet på den egna datorn i en emulator: `gradle :app:installDebug -Pstart=http://10.0.2.2:8080/`. Spelets del provas med `node test/appen.js`.
