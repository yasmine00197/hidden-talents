/* Registration form: field validation, then a real account that is signed in at once. */
(function () {
  'use strict';

  var form = document.getElementById('register-form');
  if (!form) return;

  var els = {
    name: document.getElementById('name'),
    email: document.getElementById('email'),
    password: document.getElementById('password'),
    confirm: document.getElementById('confirm')
  };
  var formError = document.getElementById('form-error');
  var formErrorText = document.getElementById('form-error-text');

  if (HT.currentUser()) {
    location.replace('index.html');
    return;
  }

  function setError(field, message) {
    var el = document.getElementById(field + '-error');
    if (el) el.textContent = message;
    if (els[field]) {
      if (message) els[field].setAttribute('aria-invalid', 'true');
      else els[field].removeAttribute('aria-invalid');
    }
  }

  function clearErrors() {
    Object.keys(els).forEach(function (f) { setError(f, ''); });
    formError.hidden = true;
  }

  form.addEventListener('submit', function (event) {
    event.preventDefault();
    clearErrors();

    var name = els.name.value.trim();
    var email = els.email.value.trim();
    var password = els.password.value;
    var confirm = els.confirm.value;
    var valid = true;
    var firstBad = null;

    if (!name) { setError('name', 'Add your name.'); valid = false; firstBad = firstBad || els.name; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) { setError('email', 'That does not look like an email address.'); valid = false; firstBad = firstBad || els.email; }
    if (password.length < 8) { setError('password', 'Use at least 8 characters.'); valid = false; firstBad = firstBad || els.password; }
    if (confirm !== password) { setError('confirm', 'The two passwords do not match.'); valid = false; firstBad = firstBad || els.confirm; }

    if (!valid) {
      if (firstBad) firstBad.focus();
      return;
    }

    var result = HT.register({ name: name, email: email, password: password });
    if (!result.ok) {
      if (result.field) setError(result.field, result.error);
      else {
        formErrorText.textContent = result.error;
        formError.hidden = false;
      }
      return;
    }

    UI.toast('Account created. You are signed in, ' + UI.firstName(result.user.name) + '.');
    // The account is stored and the session is open, so land on the first step
    // of the product instead of back on the marketing page.
    location.href = 'assessment.html';
  });

  UI.fillIcons();
})();
