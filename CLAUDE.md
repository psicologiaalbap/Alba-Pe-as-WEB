# Web d'Alba Peñas Psicologia: instruccions per a Claude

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
| Logo | El logo és el nom «Alba Peñas» en cursiva (Courgette amb la L de Kaushan). El bambú l'acompanya a la capçalera, al peu i a l'eyebrow de cada secció (canvia de color sol segons el fons): `src/assets/img/logo/` (`simbol-tija.svg` color, `simbol-invers.svg` sobre verd, `simbol-mono.svg` una tinta, `favicon.svg`) |
| Manual de marca d'Alba (la referència que mana) | `brand/Manual-de-marca-Alba-original.pdf` |
| Generador | `build.js` |
| Brandbook web + PDF | `brand/brandbook.template.html` → `python3 brand/build-brandbook.py` (HTML) i `node brand/build-pdf.js` (PDF) |

## Regles que no es poden trencar
1. **Mai no publiquis preus** ni l'adreça del centre. Alba és *col·laboradora* al centre Psicoparlem de Gavà; escriu-ho sempre així.
2. **Tot canvi de text va als 4 idiomes**, amb ortografia revisada: l·l i apòstrofs en català, accents i «» en castellà, espais abans de `: ; ? !` en francès, anglès britànic. Lenguatge inclusiu, com diu el manual d'Alba («cansat/da», «sol o sola»); mai arroves.
3. **Res no es publica directament.** Treballa sempre en una branca nova i obre una pull request. Netlify crea una *Deploy Preview* perquè Alba i l'Alba Acedo ho revisin. Només es fusiona a `main` quan elles ho aprovin.
4. Sense dades de salut de pacients, sense testimonis nous sense consentiment escrit i sense promeses de resultats («curar», «garantit»). Codi Deontològic del COPC.
5. **Marca (manual d'Alba):**
   - Colors: matcha `#A7BF7E` (protagonista), pistatxo `#B3C98F`, verd pàl·lid `#EDF3E2`, crema `#FBF8F2`, cafè amb llet `#D9C3A5`, sorra `#E6D6BB`, ametlla `#E9D9C4`, blanc només per al marc de les fotos. Text: ink `#3A4632`, oliva `#56712F` (nom i paraules destacades, només sobre crema i verd pàl·lid), muted `#6B7363`, torrat `#7A6443`.
   - Mai text blanc ni crema sobre els verds. Sense degradats, sense ombres marcades i sense emojis als dissenys.
   - Lletres: Atkinson Hyperlegible (400/700) per a tot el que es llegeix; cursiva Courgette (amb la L de Kaushan) només per al nom i **una paraula destacada per títol**. Als textos, aquesta paraula s'escriu entre asteriscs: `"Un espai per parlar amb *calma*"`.
   - Targetes 12 px, fotos 20 px amb marc blanc fi, botons rodons en matcha amb text ink.
   - Imatges reals (Unsplash amb llicència o fotos pròpies), verdes i càlides, sense aspecte d'IA. Converteix-les a WebP (800 i 1600 px d'amplada).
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
