(function () {
  'use strict';
  document.addEventListener('DOMContentLoaded', function () {
    document.documentElement.classList.add('js');
    var reveals = document.querySelectorAll('.reveal');
    if ('IntersectionObserver' in window && reveals.length) {
      var observer = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) { entry.target.classList.add('is-visible'); observer.unobserve(entry.target); }
        });
      }, { threshold: 0.08, rootMargin: '0px 0px -28px 0px' });
      reveals.forEach(function (el) { observer.observe(el); });
    } else { reveals.forEach(function (el) { el.classList.add('is-visible'); }); }

    var path = window.location.pathname.split('/').pop() || 'index.html';
    document.querySelectorAll('[data-nav-link]').forEach(function (link) {
      var current = link.getAttribute('data-nav-link');
      if (current === path || (path === '' && current === 'index.html')) {
        link.classList.add('is-active');
        link.setAttribute('aria-current', 'page');
      }
    });

    var menuButton = document.querySelector('.menu-toggle');
    var nav = document.getElementById('primary-navigation');
    if (menuButton && nav) {
      menuButton.addEventListener('click', function () {
        var open = nav.classList.toggle('is-open');
        menuButton.setAttribute('aria-expanded', String(open));
        menuButton.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
      });
      nav.querySelectorAll('a').forEach(function (link) {
        link.addEventListener('click', function () {
          nav.classList.remove('is-open');
          menuButton.setAttribute('aria-expanded', 'false');
          menuButton.setAttribute('aria-label', 'Open navigation');
        });
      });
      document.addEventListener('keydown', function (event) {
        if (event.key === 'Escape') { nav.classList.remove('is-open'); menuButton.setAttribute('aria-expanded', 'false'); }
      });
    }

    var year = document.getElementById('current-year');
    if (year) year.textContent = String(new Date().getFullYear());
  });
})();
