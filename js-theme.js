(function () {
  'use strict';
  var key = 'z5meta-theme';
  function preferred() {
    try { var saved = localStorage.getItem(key); if (saved === 'dark' || saved === 'light') return saved; } catch (e) {}
    return 'dark';
  }
  function apply(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', theme === 'light' ? '#f4f7fc' : '#080d19');
  }
  apply(preferred());
  document.addEventListener('DOMContentLoaded', function () {
    document.querySelectorAll('.theme-toggle').forEach(function (button) {
      button.addEventListener('click', function () {
        var next = document.documentElement.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
        apply(next);
        try { localStorage.setItem(key, next); } catch (e) {}
      });
    });
  });
})();
