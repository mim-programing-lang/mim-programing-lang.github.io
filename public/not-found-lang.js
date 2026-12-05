// GitHub Pages serves 404.html for every missing address. The English pages used to live under /en/; the site is now
// English at the root, so an old /en/... address that has no redirect page of its own goes to the same path without /en.
// Loaded in 404.html only (src/content/docs/404.md), before the page is drawn.
(function () {
  try {
    var path = location.pathname;
    if (path === '/en' || path.indexOf('/en/') === 0) location.replace(path.replace(/^\/en(\/|$)/, '/') + location.search + location.hash);
  } catch (e) {
    // the page stays as it is
  }
})();
