# Alba Peñas Psicologia · web

Web estàtica multilingüe (CA · ES · EN · FR) de la psicòloga Alba Peñas Pérez (Col. 32512).

- **Manual per a l'Alba:** [`MANUAL-ALBA.md`](MANUAL-ALBA.md)
- **Instruccions per a Claude:** [`CLAUDE.md`](CLAUDE.md)
- **Brandbook:** [`brand/brandbook.html`](brand/brandbook.html) · PDF: [`brand/Brandbook-Alba-Penas.pdf`](brand/Brandbook-Alba-Penas.pdf) · Manual original: [`brand/Manual-de-marca-Alba-original.pdf`](brand/Manual-de-marca-Alba-original.pdf)

```bash
npm install
npm run build        # genera dist/ (Netlify)
npm run preview      # genera dist-preview/ amb enllaços relatius
```

Desplegament: Netlify llegeix `netlify.toml` (build `npm run build`, publish `dist`). El formulari fa servir Netlify Forms (`contacte`).
