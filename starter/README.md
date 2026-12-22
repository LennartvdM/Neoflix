# Your site

A website and the Studio, its editor. The words are edited at `/studio/`;
nobody has to touch this repository for that.

- **Whose site it is** (name, address, contact): `website/site.config.js`
- **Its pages, and what can be edited on them:** `website/site.pages.js`
- **The bar at the top and the dock on phones:** `website/site.nav.js`
- **The first steps on the Studio's overview:** `website/site.start.js`
- **What visitors can send in:** `website/site.contributions.js`. There is a page
  for stories, which is off; you switch it on in the Studio, under *Site details*
- **The homepage:** `website/pages/home/`
- **What is particular to this site on the privacy page:** `website/pages/privacy/ours.js`
- **The toolbox:** `docs-content/`, ordered by `docs-content/SUMMARY.md`

Try it on your own computer:

```bash
cd website && npm install && npm run studio
```

New versions of the Studio don't come by themselves, and the site works
without them. To get one: **Actions** at the top of this page, *Get the newest
Studio*, *Run workflow*. It builds your site with the new version, tests it,
and gives you a link to look before anything changes. Your own files and
changes are left alone. In a terminal, `node website/scripts/update.mjs` does
the same.

Changing more than words? Read `CLAUDE.md` first, or let your AI assistant
do so: it has the rules of this code and room for your own.

`bash build.sh` makes the whole site in `dist/` and checks it. How the
Studio works is in `STUDIO.md`; how to take everything into your own accounts,
in `MOVING-OUT.md`. Setting up signing in is the first thing the Studio shows
you, at `/studio/`.
