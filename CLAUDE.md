# Web d'Alba Peñas Psicologia: instruccions per a Claude

> **Important (desembre 2026):** la web publicada ara és la carpeta `site/`, amb l'HTML ja generat i adaptat al manual de marca (verds matcha, oliva i pàl·lid). Netlify publica `site/` directament, sense `npm run build`. Els canvis de text i fotos es fan directament als HTML de `site/` (els 4 idiomes: `site/index.html` en català, `site/es/`, `site/en/`, `site/fr/`), i els estils a `site/assets/css/style.css`. El generador antic (`build.js`, `content/`, `src/`) ja no reflecteix la web actual i es conserva només com a referència.

Web estàtica i multilingüe (català per defecte, castellà, anglès i francès) per a la psicòloga **Alba Peñas Pérez** (Psicòloga General Sanitària, Col. 32512, COPC). Es publica a **Netlify** a partir d'aquest repositori. Alba et donarà instruccions en castellà o en català: respon-li en el mateix idioma, amb paraules senzilles i sense tecnicismes.

## Ordres
- `npm install`: només la primera vegada.
- `npm run build`: genera `dist/`, que és el que publica Netlify.
- `npm run preview`: genera `dist-preview/` amb enllaços relatius, per veure-la sense servidor o publicar-la com a maqueta.
- Per veure-la en local: `npm run build && python3 -m http.server 4321 -d dist`.

## On és cada cosa
| Què | On |
|---|---|
| Dades generals (correu, Instagram, NIF, foto, URL del domini) | `content/site.json` |
| Textos de la pàgina principal, un fitxer per idioma | `content/i18n/{ca,es,en,fr}.json` |
| Articles del blog | `content/blog/<NN-nom>/meta.json` + `ca.md`, `es.md`, `en.md`, `fr.md` |
| Textos legals | `content/legal/{legal,privacy,cookies}.<idioma>.md` |
| Estils (colors, tipografies) | `src/assets/css/style.css` (variables a `:root`) |
| Interaccions | `src/assets/js/main.js` |
| Fotos | `src/assets/img/photos/<nom>-800.webp` i `<nom>-1600.webp` |
| Logo (bambú; també surt a l'eyebrow de cada secció) | `src/assets/img/logo/`: `simbol-tija.svg` (color, el que es fa servir), `simbol-invers.svg` (fons fosc), `simbol-mono.svg` (una tinta), `favicon.svg` |
| Generador | `build.js` |
| Brandbook (adaptat del manual d'Alba) | `brand/brandbook.template.html` → `python3 brand/build-brandbook.py` (HTML) i `node brand/build-pdf.js` (PDF). Fa servir les seves pròpies lletres i logos de `brand/fonts/` i `brand/logo/` |
| Manual de marca original d'Alba | `brand/Manual-de-marca-Alba-original.pdf` |

## Regles que no es poden trencar
1. **Mai no publiquis preus** ni l'adreça del centre. Alba és *col·laboradora* al centre Psicoparlem de Gavà; escriu-ho sempre així.
2. **Tot canvi de text va als 4 idiomes**, amb ortografia revisada: l·l i apòstrofs en català, accents i «» en castellà, espais abans de `: ; ? !` en francès, anglès britànic. Lenguatge inclusiu i natural («sol o sola», «escoltat o escoltada»), mai amb barres ni arroves en el text corrent.
3. **Res no es publica directament.** Treballa sempre en una branca nova i obre una pull request. Netlify crea una *Deploy Preview* perquè Alba i l'Alba Acedo ho revisin. Només es fusiona a `main` quan elles ho aprovin.
4. Sense dades de salut de pacients, sense testimonis nous sense consentiment escrit i sense promeses de resultats («curar», «garantit»). Codi Deontològic del COPC.
5. Les imatges han de ser reals (Unsplash amb llicència, o fotos pròpies), amb tons verds i càlids. Sense rosa, taronja ni neó, i sense imatges que semblin fetes amb IA. Converteix-les a WebP (800 i 1600 px d'amplada).
6. SEO: cada article necessita `title` (fins a uns 60 caràcters), `description` (entre 140 i 160 caràcters), un `slug` traduït sense accents i un `alt` descriptiu.
7. Abans d'obrir la PR, executa `npm run build` i comprova que no hi ha errors.

## Com afegir un article al blog
1. Crea `content/blog/NN-tema/` (NN = número següent).
2. `meta.json`: `{ "date": "AAAA-MM-DD", "image": "nom-foto", "minutes": 4 }`. Afegeix `"draft": true` per amagar-lo.
3. Un `.md` per idioma, amb aquesta capçalera:
   ```
   ---
   title: Títol de l'article
   slug: titol-de-l-article
   description: Resum de 140 a 160 caràcters.
   alt: Descripció de la imatge
   ---
   ```
   Cos de 350 a 700 paraules, en to proper (de tu), amb subtítols `##`, alguna llista i una nota final si dona pautes («no substitueix una avaluació professional»).
4. Si cal una foto nova: descarrega-la d'Unsplash i converteix-la amb `convert foto.jpg -resize 800x -quality 74 src/assets/img/photos/nom-800.webp` (i el mateix amb 1600).
5. Executa `npm run build`, crea la branca `blog/<tema>` i obre la PR amb un resum per a Alba.

## Tasques pendents conegudes
- Foto d'Alba: guarda-la com a `src/assets/img/alba.webp` i posa `"photoAlba": "/assets/img/alba.webp"` a `site.json`.
- NIF a `site.json` (ara surt `[NIF PENDENT]` als textos legals).
- Domini: quan es compri, canvia `siteUrl` a `site.json`.
- Número de registre sanitari del centre Psicoparlem (`centreRegistry`), si el centre vol que hi aparegui.
- Feed d'Instagram: crea un feed a behold.so i posa'n l'ID a `beholdFeedId`.

## Notes de disseny recents
- La portada fa servir la foto del camí del bosc (`hero-bosc`), amb una capa fosca suau només on hi ha el text. Es va provar un vídeo i Alba va preferir aquesta foto.
- Alba va demanar (desembre 2026) que les fotos de la consulta NO estiguin difuminades: es fan servir les originals.
- Foto d'Alba a «Sobre mi»: `site/assets/img/alba/alba-retrat-*.webp`, retallada just on comencen els dits, cantonades suaus (20 px).
- El menú no mostra fotos ni la frase del bambú. El peu no porta frase sota el nom.
- No facis servir fotos de persones que es puguin confondre amb Alba.
- Contacte: no facis servir «Parlem?» ni «¿Hablamos?» (és la frase del centre).
