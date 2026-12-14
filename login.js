/* Login form: validation against the stored accounts, redirect back to where you came from. */
(function () {
  'use strict';

  var form = document.getElementById('login-form');
  if (!form) return;

  var emailEl = document.getElementById('email');
  var passEl = document.getElementById('password');
  var formError = document.getElementById('form-error');
  var formErrorText = document.getElementById('form-error-text');

  if (HT.currentUser()) {
    location.replace(UI.afterLoginTarget());
    return;
  }

  function setError(field, message) {
    var el = document.getElementById(field + '-error');
    if (el) el.textContent = message;
    var input = document.getElementById(field);
    if (input) {
      if (message) input.setAttribute('aria-invalid', 'true');
      else input.removeAttribute('aria-invalid');
    }
  }

  function clearErrors() {
    ['email', 'password'].forEach(function (f) { setError(f, ''); });
    formError.hidden = true;
  }

  function showFormError(message) {
    formErrorText.textContent = message;
    formError.hidden = false;
  }

  function landAfterLogin(user) {
    var next = UI.afterLoginTarget();
    // An admin who did not come from a specific page belongs on the dashboard.
    if (next === 'index.html' && user.role === 'admin') return 'admin.html';
    return next;
  }

  form.addEventListener('submit', function (event) {
    event.preventDefault();
    clearErrors();
    var email = emailEl.value.trim();
    var password = passEl.value;
    var valid = true;
    var firstBad = null;

    if (!email) { setError('email', 'Enter your email address.'); valid = false; firstBad = firstBad || emailEl; }
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) { setError('email', 'That does not look like an email address.'); valid = false; firstBad = firstBad || emailEl; }
    if (!password) { setError('password', 'Enter your password.'); valid = false; firstBad = firstBad || passEl; }
    if (!valid) { if (firstBad) firstBad.focus(); return; }

    var result = HT.login(email, password);
    if (!result.ok) {
      showFormError(result.error);
      var onPassword = /password/i.test(result.error);
      if (onPassword) setError('password', 'Check this password.');
      else setError('email', 'Check this email address.');
      (onPassword ? passEl : emailEl).focus();
      passEl.select && passEl.select();
      return;
    }

    UI.toast('Signed in as ' + UI.firstName(result.user.name));
    location.href = landAfterLogin(result.user);
  });

  Array.prototype.forEach.call(document.querySelectorAll('[data-demo]'), function (btn) {
    btn.addEventListener('click', function () {
      var isAdmin = btn.getAttribute('data-demo') === 'admin';
      emailEl.value = isAdmin ? 'admin@hiddentalents.app' : 'yasmine@hiddentalents.app';
      passEl.value = isAdmin ? 'admin123' : 'demo1234';
      form.requestSubmit ? form.requestSubmit() : form.dispatchEvent(new Event('submit', { cancelable: true }));
    });
  });

  UI.fillIcons();
})();
