// The first seconds of /travelling are a video (travelling/film/Opening.jsx). It is asked for here, before the page's own code:
// it has to be there first, and it is small. For who opens it on the first slide, and wants motion and has the data for it.
(function () {
  if (!/[?&](q|at|s|read)=/.test(location.search)) document.documentElement.classList.add('trv-begins'); // (its first sentence stands in the page: travelling/first.js)
  var c = navigator.connection;
  if (/[?&](q|at|s|read)=/.test(location.search) || matchMedia('(prefers-reduced-motion: reduce)').matches || (c && c.saveData) || navigator.deviceMemory < 4) return;
  var here = document.currentScript, video = document.createElement('video');
  video.muted = video.playsInline = true;
  video.preload = 'auto';
  video.src = ((here && here.getAttribute('data-base')) || '/') + 'videos/opening/' + (matchMedia('(pointer: coarse)').matches ? 'phone' : 'wide') + '.webm';
  window.__OPENING = video;
})();
