# Revenge of the Scientist
Browser-spil i ren HTML/JS uden byggetrin. Svar brugeren på dansk.

- Ret kun i `game/`. Kør derefter `npm run udgiv` i `windows/`, og commit både `game/` og `dist/`. Et push til `main` er en udgivelse: installerede programmer henter `dist/` ved næste start.
- `index.html`: motor (egen WebGL2-tegning, `GLCanvas`), sideværts baner, menu, laboratorium, input. `baner.js`: Mikroskopskibet, Nattevagten og Blodbanen (`SP`). `hjernen.js`: Hjernen. `nerven.js`: Nervebanen (deler skud, fjender og tegning med Hjernen). `koncepter.js`: prøvebaner. `hero*.js` og `hero.webp`: figurbilleder fra Blender.
- `LEVELS` har faste indeks, fordi fremskridt gemmes efter dem. Rækkefølgen styres af `ORDER`. Nye baner tilføjes sidst i `LEVELS`.
- Menuen (`#menu`): `data-k` er situationen (`home`, `pause`, `won`, `brief`) og bestemmer, hvilke knapper der vises. `data-p` er siden (`home`, `baner`, `ind`, `hist`, `styr`, `spg`). Brug `kind()`, `page()`, `menuBack()` og `ask()`. Piletaster og controller deler `navigate()`. `menu-fox*.webp` er tegneseriens lag `2f` og `2fb`, spejlvendt.
- Hæv `SHELL` i både `udgiv.mjs` og `main.js`, hvis spillet kræver et nyere program.
- Sæt `window.TEST_GL=1` før indlæsning for at teste WebGL uden rigtigt grafikkort.

## Aftalt med brugeren
- Kameraet følger kun figuren, aldrig sigtekornet.
- Grafikken skal være skarp, ikke grynet, og passe til 3440 x 1440.
- Sværhedsgraden stiger gennem banerne, og hvert våben har sit formål.
- Våben (`CELLS`, vist i rækkefølgen `SLOT`): Pipetten (uendelig), Spredepipetten, Kolbekasteren og Elektroden. De findes i banerne og opgraderes i tre trin for skåle og våbendele (`UPS` med `w`). Numrene er faste, for afbræksbanerne bruger dem: 1 er strøm, 2 er sprængning.
- Evner er adskilt fra våben (`gear`): knoglebro (`doBro`), nervepuls (`doPuls`), jetpipette og dash.
- Hovedbanerne (`MAIN`) ses fra siden. De andre er korte afbræk. Hovedbaner skal være lange, sammenhængende, have én stil og højst 3-4 slags monstre med hver sin adfærd.
- `game/laboratoriet.js` er hovedbane 1: bane, monstre, opgaver, kort (`LAB`). Døre, kontakter og flags ligger i index.html (`door`, `sw`, `flags`, `EFFECT`). Et hop når 3 felter op, men byg højst 2 på den vej, man skal. Kortsiden ligger i `kort/`.
- `game/tarmen.js` er hovedbane 2 (`GUT`): bane, monstre, dronningeormen, syrens tidevand, bølger og gas (`winds`) og vævets udseende. Den bruger `LAB` til kort, mål og værksted gennem `LEVELS[1].areas/goals/points/keys/work` og krogene `m`, `paint`, `tile` og `raft`. En ny stor bane laves på samme måde. Sæt `GUT.calm=true` i tests, hvor robotten ikke kender bølgerne. `v` i `LEVELS` tælles op, når en bane bygges om, så gamle gem af den bane kasseres. Kortsiden ligger i `kort-tarmen/`.
- `game/leveren.js` er hovedbane 3 (`LIV`, `LEVELS[9]`), bygget som Tarmen. Den er formet som en leverlobulus: blodet skubber ind mod midten, galden ud. Særligt: felt 11 er levervæv, der skydes væk og vokser ud igen (`shot`, `grown`), felt 13 er sien (`pores`), `tanks` er afgiftningen i to trin (ADH, så ALDH med puls), og `acid`/`acidC` på banen giver syren navn og farve. `LIV.calm=true` slår strømme, si og væv fra til robottest. Kortet ligger i `kort-leveren/`.
- `game/hjertet.js` er hovedbane 4 (`HJE`, `LEVELS[10]`), bygget som Leveren. Spilleren har en gnist (`sp`, to efter AV-knuden), som nervepuls-tasten kaster og kalder tilbage (`L.m.puls`). Knudepunkter (`sock`) giver strøm til løftere (`lift`), klapper (`valve`) og knusere (`crush`); `keep` betyder, at musklen slår videre selv. Uden gnist er der koldt (`cold`): ingen flyvning, og varmen falder. Flagene `vågen0`-`vågen9` gør et område rødt og varmt og smelter isen. Felt 14 er is, felt 11 er arvævsnet. `HJE.calm=true` slår kulde, takt og AV-kampen fra til robottest. En tidligere prøve, hvor man løb rundt i et rundt rum, blev droppet, fordi den ikke var sjov. Kortet ligger i `kort-hjertet/`.
- Spillet gemmer midt i en hovedbane ved hvert gemmepunkt (`saveRun`, `openRun`). Biokuplen og Rumstationen er endnu ikke bygget om; de har kun fået færre monstre (`map` i `LEVELS`).
- Hop-tasten: tryk er hop, nyt tryk i luften er dobbelthop (når det er låst op), hold inde er flyvning.
- Ingen autosigte: skud går lige ud eller derhen, spilleren sigter. Det gælder alle våben.
- Blodbanen (`surf` i baner.js) ses fra siden. `srf(x)` er blodets overflade, `cl(x)` årens midte, `wall(x,top)` væggen. Forhindringer med `up` hænger fra loftet (dyk), ellers står de på bunden (spring). `mode.hop` gør, at hop-knappen ikke også er TURBO.
- Sigtekornet har fast afstand på controller og touch (`AIML`).
- Knoglebroen lægges i sigteretningen, aldrig længere væk end et hop (`boneSpot`).
- Sværhedsgrader ligger i `MODES`. De gælder fra banens start.
- Mus og tastatur, controller og touch skal alle virke. Taster (`binds`) og controllerknapper (`padBinds`) kan ændres hver for sig.
- Historien: Dr. Neidermann (Reviewer 2) afviser Dr. Foxenfields artikel. Hun bygger en skrumpemaskine, og et uheld får kulturerne i Laboratoriet til at vokse. Bagefter lander hun i hans kaffe og nedkæmper hans onde organer ét for ét, til sidst parasitten i hjernen. Slutning: artiklen bliver godkendt. Rumstationen og Nattevagten er endnu ikke bygget om til organer.
- Næste opdatering: al tekst på engelsk med mulighed for at skifte til dansk. Læg ikke tekst ind i billederne.
- Historien vises som tegneseriesider (`game/tegneserie.js` + `.css`). Billederne `t<side>-<lag>.webp` laves med `blender/tegneserie.py`. `game/` må ikke have undermapper. `FOER` siger, hvilken side der vises før hvilken bane. Side 4-9 er turen gennem kroppen: 4 før Tarmen, 5 før Blodbanen, 6 Leveren, 7 Hjertet, 8 efter Hjertet, 9 før lungerne (Biokuplen). Side 8 og 9 vises samlet før Biokuplen. Brugeren tænker over, hvad der sker efter lungerne.
- `FRIT=true` i index.html holder alle baner åbne, mens brugeren tester. Sæt den til false, før spillet er færdigt. Uden den låses banerne op i rækkefølge (`toGo`, `mayPlay`), og en klaret bane kan altid spilles igen. Hver hovedbane har sit eget gemte punkt (`saves`, `enter`).
- Hvad der er fundet, ligger i `rec`, `lab.gold` og `lab.parts`. `progress(i)` giver procent og tal til menuen. `TOT` er antallet i hver bane og skal svare til `tally()`, når en bane ændres.
- Der må ikke være synlige rullebjælker. Menuen skal kunne være på 1280 x 720.
- `game/hjernen.js` er banen Hjernen (`SP.modes.brain`). Højdeformlen findes både i JavaScript (`terr`) og i grafikkortets program (`T`); ret dem sammen. Figuren bagfra (`hero3.js`) laves med `blender/bagfra.py`.
- Fundne evner (`gear`: knoglebro, nervepuls, jetpipette) gemmes i `lab.gear` og beholdes, når bane 1 spilles igen (`owned`). Kun `newGame` fjerner dem.
