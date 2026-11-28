(function () {
  'use strict';
  // Content is visible without GSAP. Only the catalogue heading enters, once.
  if (!window.gsap) return;
  var media = gsap.matchMedia();
  media.add('(prefers-reduced-motion: no-preference)', function () {
    var intro = gsap.timeline({ defaults: { duration: .38, ease: 'power2.out' } });
    intro.from('.catalog-page .page-hero h1', { y: 12, opacity: .65, clearProps: 'all' })
      .from('.catalog-tools', { y: 6, opacity: .75, clearProps: 'all' }, .1);
    function visibility() { if (document.hidden) intro.pause(); else intro.resume(); }
    document.addEventListener('visibilitychange', visibility);
    return function () { document.removeEventListener('visibilitychange', visibility); };
  });
})();
