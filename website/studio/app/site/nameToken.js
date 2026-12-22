/** The site's name as it stands in a text of the code, and as the Studio shows it. */
export const NAME_TOKEN = '${SITE_NAME}';
export const CHIP = '{site name}';

/** TextField's `display` and `store` for a text that has it. */
export const NAME_CHIP = { display: (v) => v.split(NAME_TOKEN).join(CHIP), store: (v) => v.split(CHIP).join(NAME_TOKEN) };
