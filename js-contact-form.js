(function () {
  'use strict';
  var recipient = 'frosternx@gmail.com';
  document.addEventListener('DOMContentLoaded', function () {
    var form = document.getElementById('contact-form');
    if (!form) return;
    form.addEventListener('submit', function (event) {
      event.preventDefault();
      if (!form.reportValidity()) return;
      var name = form.elements.namedItem('name').value.trim();
      var email = form.elements.namedItem('email').value.trim();
      var message = form.elements.namedItem('message').value.trim();
      var subject = encodeURIComponent('Z5META website enquiry from ' + name);
      var body = encodeURIComponent(message + '\n\n—\n' + name + '\n' + email);
      window.location.href = 'mailto:' + recipient + '?subject=' + subject + '&body=' + body;
    });
  });
})();
