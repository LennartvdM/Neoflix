/** The editor for each page in website/site.pages.js, by its id. */
import HomeEditor from './HomeEditor.jsx';
import NeoflixEditor from './NeoflixEditor.jsx';
import PublicationsEditor from './PublicationsEditor.jsx';
import SeoEditor from './SeoEditor.jsx';

export const EDITORS = {
  home: HomeEditor,
  neoflix: NeoflixEditor,
  publications: PublicationsEditor,
  seo: SeoEditor,
};
