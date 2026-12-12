/* Login form: validation, demo shortcuts, redirect back to where you came from. */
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

  form.addEventListener('submit', function (event) {
    event.preventDefault();
    clearErrors();
    var email = emailEl.value.trim();
    var password = passEl.value;
    var valid = true;

    if (!email) { setError('email', 'Enter your email address.'); valid = false; }
    if (!password) { setError('password', 'Enter your password.'); valid = false; }
    if (!valid) { (email ? passEl : emailEl).focus(); return; }

    var result = HT.login(email, password);
    if (!result.ok) {
      showFormError(result.error);
      setError('password', result.error.indexOf('password') > -1 ? 'Check this password.' : '');
      passEl.focus();
      return;
    }
    UI.toast('Signed in as ' + UI.firstName(result.user.name));
    location.href = UI.afterLoginTarget();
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
