/**
 * Homepage strings that exist in one place on purpose.
 *
 * TAGLINE is the hero subtitle. It used to be pasted in three files
 * (IntroSection's prop plus two component defaults), which meant a
 * "change the tagline" edit could hit any one of them and miss the
 * others. Import it — never retype it.
 *
 * WHERE THE REST OF THE HOMEPAGE COPY LIVES (two surfaces, edit BOTH):
 *   Desktop headlines/copy → components/sections/medical/MedicalSection.data.js
 *   Mobile panels (same sentences, different shape)
 *                         → components/mobile/MobileHome.jsx (MOBILE_PANELS)
 * The desktop and mobile homepages are separate trees. A copy change
 * made in only one of them ships a site that says different things on
 * phone and laptop.
 *
 * SEO title/description for the homepage → data/routeMeta.js ('/').
 */
export let TAGLINE = 'Improve patient care through video reflection.';
// `let`, and this setter, only so the Studio's preview can show her
// working tagline (pages/draftContent.js). Nothing else calls it.
export function setTagline(value) {
  TAGLINE = value;
}

/**
 * The footer (shared/Footer.jsx), at the end of the homepage on laptops and
 * tablets. The site's name and contact address in it are site.config.js's;
 * the last year of the copyright is always this one. An empty `maker` or
 * `supporter` leaves that line out.
 */
export const FOOTER = {
  line: 'Revolutionizing reflection in medical care.',
  since: 2024,
  maker: 'Veerle Heesters',
  supportedBy: 'Supported by the',
  supporter: 'KNAW Van Walree Fund',
  supporterLink: 'https://www.knaw.nl/en/funds-and-prizes/knaw-van-walree-fund',
};
