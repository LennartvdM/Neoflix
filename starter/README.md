# Your site

A website and the Studio, its editor. The words are edited at `/studio/`;
nobody has to touch this repository for that.

- **Whose site it is** (name, address, contact): `website/site.config.js`
- **Its pages, and what can be edited on them:** `website/site.pages.js`
- **The bar at the top and the dock on phones:** `website/site.nav.js`
- **The homepage:** `website/pages/home/`
- **What is particular to this site on the privacy page:** `website/pages/privacy/ours.js`
- **The toolbox:** `docs-content/`, ordered by `docs-content/SUMMARY.md`

Try it on your own computer:

```bash
cd website && npm install && npm run studio
```

`bash build.sh` makes the whole site in `dist/` and checks it. How the
Studio works and how to set up signing in is in `STUDIO.md`; how to take
everything into your own accounts, in `MOVING-OUT.md`.
