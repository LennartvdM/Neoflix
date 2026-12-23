# website/shared/

Everything used by more than one page. If something belongs to a single page,
it goes in that page's folder instead.

| | |
|---|---|
| `Navbar.jsx`, `Footer.jsx` | The chrome at the top and bottom of every page. The bar's links are in `../site.nav.js` |
| `MobileDock.jsx` | The bar along the bottom on phones; its links too |
| `routeMeta.js` | Browser tab titles, search snippets and link-preview cards, per page. Adding a route here is what makes the build emit its HTML file and sitemap entry. |
| `pageMeta.js` | How a page's title, description and share image follow from those words |
| `BlogPage.jsx` | The long-form article layout of `/neoflix` (`/publications` has its own since 2026-12) |
| `IllustrationClip.jsx` | The video player used for decorative clips, with the still-image fallback |
| `ErrorBoundary.jsx` | Catches a crash and shows a page instead of a blank screen |
| `motion/` | Page transitions and the scroll-snap machinery |
| `backdrop/` | The video playing behind every route |
| `worldmap/` | The world map, used by the homepage and inside Toolbox pages |
| `fonts.css` | The self-hosted webfonts |
| `cleanHtml.js` | What an editor wrote, as HTML that can only be text. Everything that turns their words into HTML ends in it |
| `cardTones.js` | The colours and marks a Toolbox card may carry. Read by the toolbox compiler (plain Node), the reader and the Studio — so Node-safe, like `routeMeta.js` |

`routeMeta.js` is also read by a build script running in plain Node, so it must
not use any Vite-only syntax.

`motion/` and `backdrop/` are deliberate and heavily commented — read the file
headers before changing how anything moves. `HOME_CELLS` in
`backdrop/BackdropProvider.jsx` mirrors the homepage's slide list by position;
changing one means changing the other.
