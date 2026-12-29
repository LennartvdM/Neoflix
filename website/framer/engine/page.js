/**
 * The page as something that scrolls. On the site a page has a scroll of its own (`.trv-pg__scroll`), and the figures one reads along with measure
 * and move that. In Framer it is the window that scrolls. So they get this: a real element as large as the window, out of sight and out of reach, that
 * answers for the window where it is about scrolling.
 */
let it = null;
export function pageScroll() {
  if (it?.isConnected) return it;
  const page = () => document.scrollingElement || document.documentElement;
  it = document.createElement('div');
  it.setAttribute('aria-hidden', 'true');
  it.dataset.neoflix = 'scroll';
  Object.assign(it.style, { position: 'fixed', inset: '0', visibility: 'hidden', pointerEvents: 'none', zIndex: '-1' });
  const own = (name, value) => Object.defineProperty(it, name, { configurable: true, ...value });
  own('scrollTop', { get: () => window.scrollY, set: (y) => window.scrollTo({ top: y, behavior: 'instant' }) });
  own('scrollHeight', { get: () => page().scrollHeight });
  own('firstElementChild', { get: () => document.body });
  own('scrollTo', { value: (...to) => window.scrollTo(...to) });
  own('scrollBy', { value: (...by) => window.scrollBy(...by) });
  own('contains', { value: (el) => document.body.contains(el) });
  own('querySelector', { value: (what) => document.querySelector(what) });
  own('querySelectorAll', { value: (what) => document.querySelectorAll(what) });
  own('addEventListener', { value: (...on) => window.addEventListener(...on) });
  own('removeEventListener', { value: (...on) => window.removeEventListener(...on) });
  document.body.append(it);
  return it;
}
