/** The door of the engine: each in a file of its own, asked for when it is needed. */
export const story = () => import('./story.jsx');
export const scene = () => import('./scene.jsx');
export const figure = () => import('./figure.jsx');
export const lookup = () => import('./lookup.jsx');
export const specimen = () => import('./specimen.jsx');
