# Revenge of the Scientist
Browser-spil i ren HTML/JS uden byggetrin. Svar brugeren på dansk.

- Ret kun i `game/`. Kør derefter `npm run udgiv` i `windows/`, og commit både `game/` og `dist/`. Et push til `main` er en udgivelse: installerede programmer henter `dist/` ved næste start.
- `index.html`: motor (egen WebGL2-tegning, `GLCanvas`), sideværts baner, menu, laboratorium, input. `baner.js`: Mikroskopskibet, Nattevagten og Blodbanen (`SP`). `hjernen.js`: Hjernen. `nerven.js`: Nervebanen (deler skud, fjender og tegning med Hjernen). `koncepter.js`: prøvebaner. `hero*.js` og `hero.webp`: figurbilleder fra Blender.
- `LEVELS` har faste indeks, fordi fremskridt gemmes efter dem. Rækkefølgen styres af `ORDER`. Nye baner tilføjes sidst i `LEVELS`.
- Hæv `SHELL` i både `udgiv.mjs` og `main.js`, hvis spillet kræver et nyere program.
- Sæt `window.TEST_GL=1` før indlæsning for at teste WebGL uden rigtigt grafikkort.

## Aftalt med brugeren
- Kameraet følger kun figuren, aldrig sigtekornet.
- Grafikken skal være skarp, ikke grynet, og passe til 3440 x 1440.
- Sværhedsgraden stiger gennem banerne, og hvert våben har sit formål.
- Stamceller har uendelige skud. De andre våben løber tør og lader selv op.
- Hop-tasten: tryk er hop, nyt tryk i luften er dobbelthop (når det er låst op), hold inde er flyvning.
- Ingen autosigte: skud går lige ud eller derhen, spilleren sigter. Kun T-celler søger selv, for det er deres evne.
- Blodbanens væg tegnes af en shader (`Vein` i index.html). Kurven dér skal svare til `tube.cv` og `tube.pro` i baner.js. `tube.wall` er reserven uden grafikkort.
- Sigtekornet har fast afstand på controller og touch (`AIML`). Kun i Blodbanen flyttes det frit.
- Knoglebroen lægges i sigteretningen, aldrig længere væk end et hop (`boneSpot`).
- Sværhedsgrader ligger i `MODES`. De gælder fra banens start.
- Mus og tastatur, controller og touch skal alle virke. Taster (`binds`) og controllerknapper (`padBinds`) kan ændres hver for sig.
- Historien vises som tegneseriesider (`game/tegneserie.js` + `.css`). Billederne `t<side>-<lag>.webp` laves med `blender/tegneserie.py`. `game/` må ikke have undermapper.
- Banerne spilles i rækkefølge (`toGo`, `mayPlay`). Først når spillet er gennemført (`finished`), kan de vælges frit.
- `game/hjernen.js` er banen Hjernen (`SP.modes.brain`). Højdeformlen findes både i JavaScript (`terr`) og i grafikkortets program (`T`); ret dem sammen. Figuren bagfra (`hero3.js`) laves med `blender/bagfra.py`.
