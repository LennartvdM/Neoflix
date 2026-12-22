# website/pages/neoflix/

`/neoflix` — the long-form article about the programme. `/contact` renders the
same page, scrolled to the contact section.

| | |
|---|---|
| `NeoflixPage.jsx` | Picks the surface; the laptop version renders through `../../shared/BlogPage.jsx` |
| `NeoflixPhone.jsx` | The phone version |
| `content.js` | All the section prose and titles — shared by both surfaces |
| `backdrop.js` | Which backdrop video plays behind each section |

Unlike the homepage, both surfaces read their prose from the same
`content.js`, so a wording change here only has to be made once. What only
phones open with is `PHONE_INTRO` in that file.
