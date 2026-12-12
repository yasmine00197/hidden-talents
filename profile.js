/* Profile: edit name and email, change password, sign out. */
(function () {
  'use strict';

  var user = HT.requireUser();
  if (!user) return;

  var esc = UI.esc;
  var progress = HT.progressFor(user.userId);
  var tasks = HT.tasksFor(user.userId);
  var attempts = HT.attemptsFor(user.userId);

  function paintHeader() {
    var current = HT.currentUser() || user;
    document.getElementById('profile-avatar').textContent = UI.initials(current.name);
    document.getElementById('profile-name').textContent = current.name;
    document.getElementById('profile-email').textContent = current.email;
    document.getElementById('profile-role').textContent = current.role === 'admin' ? 'Admin' : 'Student';
    document.getElementById('profile-joined').textContent = 'Joined ' + UI.formatDate(current.joinedAt);
    document.getElementById('p-name').value = current.name;
    document.getElementById('p-email').value = current.email;
    document.getElementById('session-note').textContent =
      'Signed in as ' + current.email + '. Signing out keeps your data on this device.';
  }

  document.getElementById('p-points').textContent = progress.totalPoints;
  document.getElementById('p-streak').textContent = progress.streak;
  document.getElementById('p-tasks').textContent = tasks.filter(function (t) { return t.isCompleted; }).length + '/' + tasks.length;
  document.getElementById('p-attempts').textContent = attempts.length;

  paintHeader();

  function setFieldError(field, message) {
    var el = document.getElementById(field + '-error');
    if (el) el.textContent = message;
    var input = document.getElementById(field);
    if (input) {
      if (message) input.setAttribute('aria-invalid', 'true');
      else input.removeAttribute('aria-invalid');
    }
  }

  /* profile form */
  document.getElementById('profile-form').addEventListener('submit', function (event) {
    event.preventDefault();
    setFieldError('p-name', '');
    setFieldError('p-email', '');
    document.getElementById('profile-ok').hidden = true;

    var name = document.getElementById('p-name').value.trim();
    var email = document.getElementById('p-email').value.trim();
    if (!name) { setFieldError('p-name', 'Add your name.'); return; }

    var result = HT.updateUser(user.userId, { name: name, email: email });
    if (!result.ok) {
      setFieldError('p-email', result.error);
      return;
    }
    paintHeader();
    document.getElementById('profile-ok').hidden = false;
    UI.toast('Profile saved');
  });

  /* password form */
  document.getElementById('password-form').addEventListener('submit', function (event) {
    event.preventDefault();
    ['p-current', 'p-next', 'p-confirm'].forEach(function (f) { setFieldError(f, ''); });
    document.getElementById('pw-error').hidden = true;

    var current = document.getElementById('p-current').value;
    var next = document.getElementById('p-next').value;
    var confirm = document.getElementById('p-confirm').value;

    if (next.length < 8) { setFieldError('p-next', 'Use at least 8 characters.'); return; }
    if (next !== confirm) { setFieldError('p-confirm', 'The two new passwords do not match.'); return; }

    var result = HT.changePassword(user.userId, current, next);
    if (!result.ok) {
      if (result.field === 'current') setFieldError('p-current', result.error);
      else {
        document.getElementById('pw-error-text').textContent = result.error;
        document.getElementById('pw-error').hidden = false;
      }
      return;
    }
    document.getElementById('password-form').reset();
    UI.toast('Password updated');
  });

  /* sign out */
  document.getElementById('sign-out').addEventListener('click', function () {
    HT.logout();
    location.href = 'index.html';
  });

  UI.fillIcons();
})();
