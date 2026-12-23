# Your site

A website and the Studio, its editor. The words are edited at `/studio/`;
nobody has to touch this repository for that.

## Putting it online

In the browser, with an account at [GitHub](https://github.com) and one at
[Netlify](https://www.netlify.com), both free to make. You need this
repository in your own GitHub account; if it isn't there yet, *Use this
template* at the top of this page makes one there.

1. At Netlify, choose **Add new project**, then **Import a Git repository**,
   then GitHub. It asks to be allowed in: give it only this repository.
2. Change nothing in the settings it shows, and publish. A few minutes later
   the site is up, at an address Netlify made up.
3. Open that address with `/studio/` behind it. The Studio takes it from
   there: first how to let people sign in, step by step, then what to write.

Is the site in Dutch? Say so in the Studio, under *Site details*: the buttons, forms
and privacy page the site brings itself follow, and one click there puts the example
texts you haven't changed yet in Dutch too. Other languages than English and Dutch
aren't there yet.

An address of your own comes later, at Netlify under **Domain management**.
The site follows it by itself with the next deploy, but Google has to know the
new address too: add it where the old one stands, under *Clients*.

## What is where

- **Whose site it is** (name, language, address, contact): `website/site.config.js`
- **Its pages, and what can be edited on them:** `website/site.pages.js`
- **The bar at the top and the dock on phones:** `website/site.nav.js`
- **The first steps on the Studio's overview:** `website/site.start.js`
- **What visitors can send in:** `website/site.contributions.js`. There is a page
  for stories, which is off; you switch it on in the Studio, under *Site details*
- **Your papers:** `/publications`, off until you switch it on there too. Add them
  in the Studio, by DOI; `website/pages/publications/` holds the words and records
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
in `MOVING-OUT.md`.
