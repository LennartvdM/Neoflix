/** news.js — what a newer Studio brings that this one hasn't: `theirs` (server/news.js) without `ours` (news.json). */
export function whatIsNew(theirs, ours) {
  const have = new Set(ours.map((e) => e.id));
  return (theirs || []).filter((e) => !have.has(e.id));
}

/** The page at GitHub with the button (starter/.github/workflows/update.yml). */
export const updatePage = ({ owner, name }) => `https://github.com/${owner}/${name}/actions/workflows/update.yml`;
