/**
 * The editors written for one page, by its id in website/site.pages.js.
 * A page that isn't here is drawn from its description (`edit`, there) by
 * DescribedEditor.jsx; an ordinary page needs nothing more.
 */
import HomeEditor from './HomeEditor.jsx';
import NeoflixEditor from './NeoflixEditor.jsx';
import PublicationsEditor from './PublicationsEditor.jsx';
import SeoEditor from './SeoEditor.jsx';
import DescribedEditor from './DescribedEditor.jsx';

const EDITORS = {
  home: HomeEditor,
  neoflix: NeoflixEditor,
  publications: PublicationsEditor,
  seo: SeoEditor,
};

export const editorFor = (page) => EDITORS[page.id] || DescribedEditor;
