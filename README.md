# Revenge of the Scientist

Et actionspil med Dr. Foxenfield, otte baner, fem slags celler at skyde med og en boss på hver bane. Spilles med mus og tastatur, Xbox- eller PlayStation-controller eller fingrene på mobil.

## Hent spillet til Windows
Gå til [den nyeste udgave](../../releases/latest), hent zip-filen, pak den ud, og start `Revenge of the Scientist.exe`. Programmet leder selv efter en ny udgave, når det starter. Det kræver, at dette repository er offentligt.

## Mapper
| Mappe | Indhold |
|---|---|
| `game/` | Selve spillet. Åbn `game/index.html` i en browser for at prøve det |
| `dist/` | Den udgave, programmet henter. Laves automatisk, så ret ikke i den |
| `windows/` | Windows-programmet, opdateringen og testen |
| `blender/` | 3D-modellen af Dr. Foxenfield og scripts til at lave billederne |

## Udgiv en ændring
Kræver [Node.js](https://nodejs.org).
```
cd windows
npm ci --ignore-scripts
npm run udgiv
```
Læg derefter ændringerne op på `main`. Så henter programmet den nye udgave ved næste start, og GitHub bygger og tester en ny zip-fil under Releases.
