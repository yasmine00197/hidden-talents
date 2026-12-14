/* Admin: gate on an admin account, then overview, users, content and reports. */
(function () {
  'use strict';

  var esc = UI.esc;
  var gate = document.getElementById('admin-gate');
  var panel = document.getElementById('admin-panel');
  var lead = document.getElementById('admin-lead');
  var gateForm = document.getElementById('admin-form');
  var gateError = document.getElementById('gate-error');
  var gateErrorText = document.getElementById('gate-error-text');
  var userSearch = '';

  function isAdmin() {
    var user = HT.currentUser();
    return user && user.role === 'admin' ? user : null;
  }

  /* ---- gate -------------------------------------------------------------- */
  document.getElementById('admin-quick').addEventListener('click', function () {
    gateError.hidden = true;
    var result = HT.login('admin@hiddentalents.app', 'admin123');
    if (!result.ok || result.user.role !== 'admin') {
      if (result.ok) HT.logout();
      gateErrorText.textContent = 'The seeded admin password has been changed in this browser. Sign in below with the current one.';
      gateError.hidden = false;
      document.getElementById('admin-password').focus();
      return;
    }
    UI.toast('Signed in as the platform admin');
    location.reload();
  });

  gateForm.addEventListener('submit', function (event) {
    event.preventDefault();
    gateError.hidden = true;
    var email = document.getElementById('admin-email').value.trim().toLowerCase();
    var password = document.getElementById('admin-password').value;
    var user = HT.db().users.filter(function (u) { return u.email.toLowerCase() === email; })[0];

    if (!user || user.password !== password) {
      gateErrorText.textContent = 'That email and password do not match an account.';
      gateError.hidden = false;
      return;
    }
    if (user.role !== 'admin') {
      gateErrorText.textContent = 'That is a student account. Sign in with the admin account to open the dashboard.';
      gateError.hidden = false;
      return;
    }
    HT.session.set(user.userId);
    UI.toast('Signed in as admin');
    location.reload();
  });

  document.getElementById('admin-signout').addEventListener('click', function () {
    HT.logout();
    location.href = 'index.html';
  });

  /* ---- tabs -------------------------------------------------------------- */
  var tabs = Array.prototype.slice.call(document.querySelectorAll('.admin-tab'));
  tabs.forEach(function (tab) {
    tab.addEventListener('click', function () {
      var name = tab.getAttribute('data-tab');
      tabs.forEach(function (other) {
        var selected = other === tab;
        other.setAttribute('aria-selected', selected ? 'true' : 'false');
        document.getElementById('panel-' + other.getAttribute('data-tab')).hidden = !selected;
      });
      if (name === 'overview') renderOverview();
      if (name === 'users') renderUsers();
      if (name === 'content') renderContent();
      if (name === 'reports') renderReports();
    });
  });

  /* ---- overview ---------------------------------------------------------- */
  function renderOverview() {
    var stats = HT.adminStats();
    var recent = HT.recentAttempts(6);
    var host = document.getElementById('panel-overview');

    host.innerHTML =
      '<div class="grid grid--3">' +
      '<div class="stat"><span class="stat__label">Accounts</span><span class="stat__value">' + stats.users + '</span><span class="stat__hint">' + stats.students + ' students, ' + stats.suspended + ' suspended</span></div>' +
      '<div class="stat"><span class="stat__label">Attempts finished</span><span class="stat__value">' + stats.attempts + '</span><span class="stat__hint">average score ' + stats.avgScore + '/100</span></div>' +
      '<div class="stat"><span class="stat__label">Tasks completed</span><span class="stat__value">' + stats.tasksDone + '</span><span class="stat__hint">across every account</span></div>' +
      '<div class="stat"><span class="stat__label">Resources</span><span class="stat__value">' + stats.resources + '</span><span class="stat__hint">published in the library</span></div>' +
      '<div class="stat"><span class="stat__label">Open reports</span><span class="stat__value">' + stats.openReports + '</span><span class="stat__hint">waiting for a decision</span></div>' +
      '<div class="stat"><span class="stat__label">Challenges</span><span class="stat__value">' + HT.challenges().length + '</span><span class="stat__hint">' + HT.questions().length + ' questions in the bank</span></div>' +
      '</div>' +

      '<div class="card mt-24">' +
      '<div class="card__head"><div><p class="kicker">Monitor</p><h2 style="font-size:1.3rem">Recent attempts</h2></div>' +
      '<button class="btn btn--quiet btn--sm" type="button" id="admin-reset">' + UI.icon('refresh') + 'Reset demo data</button></div>' +
      '<div class="table-wrap"><table><thead><tr>' +
      '<th scope="col">User</th><th scope="col">Date</th><th scope="col">Status</th><th scope="col">Score</th>' +
      '</tr></thead><tbody>' +
      (recent.length ? recent.map(function (row) {
        return '<tr><td><span class="strong">' + esc(row.userName) + '</span></td>' +
          '<td>' + esc(UI.formatDate(row.attempt.completedDate || row.attempt.startDate)) + '</td>' +
          '<td><span class="pill ' + (row.attempt.status === 'completed' ? 'pill--ok' : 'pill--neutral') + '">' + esc(row.attempt.status) + '</span></td>' +
          '<td>' + (row.score == null ? '—' : row.score + '/100') + '</td></tr>';
      }).join('') : '<tr><td colspan="4" class="muted">No attempts yet.</td></tr>') +
      '</tbody></table></div></div>';

    var reset = document.getElementById('admin-reset');
    if (reset) {
      reset.addEventListener('click', function () {
        if (!window.confirm('Reset all demo data? Every account, task and attempt goes back to the seeded state.')) return;
        HT.reset();
        UI.toast('Demo data reset');
        setTimeout(function () { location.reload(); }, 500);
      });
    }
  }

  /* ---- users ------------------------------------------------------------- */
  function renderUsers() {
    var host = document.getElementById('panel-users');
    var rows = HT.users().filter(function (u) {
      var haystack = (u.name + ' ' + u.email + ' ' + u.role).toLowerCase();
      return !userSearch || haystack.indexOf(userSearch) > -1;
    });

    host.innerHTML =
      '<div class="card">' +
      '<div class="card__head"><div><p class="kicker">Manage users</p><h2 style="font-size:1.3rem">Accounts</h2>' +
      '<p class="small muted">' + rows.length + ' of ' + HT.users().length + ' accounts</p></div>' +
      '<div class="field" style="max-width:240px;width:100%"><label class="sr-only" for="user-search">Search accounts</label>' +
      '<input class="input" id="user-search" type="search" placeholder="Search name or email" value="' + esc(userSearch) + '"></div>' +
      '</div>' +
      '<div class="table-wrap"><table><thead><tr>' +
      '<th scope="col">Name</th><th scope="col">Email</th><th scope="col">Role</th><th scope="col">Points</th><th scope="col">Status</th><th scope="col" class="td-actions">Actions</th>' +
      '</tr></thead><tbody>' +
      (rows.length ? rows.map(function (u) {
        var p = HT.progressFor(u.userId);
        var isAdminRow = u.role === 'admin';
        return '<tr>' +
          '<td><span class="strong">' + esc(u.name) + '</span></td>' +
          '<td>' + esc(u.email) + '</td>' +
          '<td><span class="pill ' + (isAdminRow ? 'pill--warn' : 'pill--neutral') + '">' + esc(u.role) + '</span></td>' +
          '<td>' + p.totalPoints + '</td>' +
          '<td><span class="pill ' + (u.status === 'active' ? 'pill--ok' : 'pill--danger') + '">' + esc(u.status) + '</span></td>' +
          '<td class="td-actions">' +
          (isAdminRow ? '<span class="small muted">Protected</span>' :
            '<button class="btn btn--quiet btn--sm" type="button" data-user="' + u.userId + '" data-act="' + (u.status === 'active' ? 'suspend' : 'restore') + '">' +
            (u.status === 'active' ? 'Suspend' : 'Restore') + '</button>' +
            '<button class="btn btn--danger btn--sm" type="button" data-user="' + u.userId + '" data-act="delete">Delete</button>') +
          '</td></tr>';
      }).join('') : '<tr><td colspan="6" class="muted">No account matches that search.</td></tr>') +
      '</tbody></table></div></div>';

    var search = document.getElementById('user-search');
    search.addEventListener('input', function () {
      userSearch = search.value.trim().toLowerCase();
      renderUsers();
      var again = document.getElementById('user-search');
      if (again) { again.focus(); again.setSelectionRange(again.value.length, again.value.length); }
    });
  }

  document.getElementById('panel-users').addEventListener('click', function (event) {
    var btn = event.target.closest('[data-user]');
    if (!btn) return;
    var userId = btn.getAttribute('data-user');
    var action = btn.getAttribute('data-act');
    var user = HT.users().filter(function (u) { return u.userId === userId; })[0];
    if (!user) return;

    if (action === 'delete') {
      if (!window.confirm('Delete ' + user.name + ' and everything they did? This cannot be undone.')) return;
      if (HT.deleteUser(userId)) { UI.toast('Account deleted'); renderUsers(); renderOverview(); }
      return;
    }
    var status = action === 'suspend' ? 'suspended' : 'active';
    if (HT.setUserStatus(userId, status)) {
      UI.toast(user.name + (status === 'active' ? ' restored' : ' suspended'));
      renderUsers();
    }
  });

  /* ---- learning content -------------------------------------------------- */
  function renderContent() {
    var host = document.getElementById('panel-content');
    var resources = HT.resources();
    var challenges = HT.challenges();
    var categories = HT.categories();

    host.innerHTML =
      '<div class="card">' +
      '<div class="card__head"><div><p class="kicker">Manage learning content</p><h2 style="font-size:1.3rem">Resources</h2>' +
      '<p class="small muted">' + resources.length + ' published</p></div></div>' +
      '<div class="table-wrap"><table><thead><tr>' +
      '<th scope="col">Title</th><th scope="col">Category</th><th scope="col">Type</th><th scope="col" class="td-actions">Actions</th>' +
      '</tr></thead><tbody>' +
      resources.map(function (r) {
        return '<tr><td><span class="strong">' + esc(r.title) + '</span></td>' +
          '<td>' + esc(HT.categoryName(r.categoryId)) + '</td>' +
          '<td>' + esc(r.type) + '</td>' +
          '<td class="td-actions"><button class="btn btn--danger btn--sm" type="button" data-res="' + r.resourceId + '">Remove</button></td></tr>';
      }).join('') +
      '</tbody></table></div>' +

      '<form id="resource-form" class="mt-24">' +
      '<div class="grid grid--3">' +
      '<div class="field"><label for="res-title">New resource title</label><input class="input" id="res-title" placeholder="Name of the course or article" required></div>' +
      '<div class="field"><label for="res-url">Link</label><input class="input" id="res-url" placeholder="https://example.com/lesson" required></div>' +
      '<div class="field"><label for="res-cat">Category</label><select class="select" id="res-cat">' +
      categories.map(function (c) { return '<option value="' + c.categoryId + '">' + esc(c.name) + '</option>'; }).join('') +
      '</select></div>' +
      '</div>' +
      '<div class="row mt-12"><button class="btn btn--sm" type="submit">Add resource</button>' +
      '<span class="small muted" id="res-note"></span></div>' +
      '</form></div>' +

      '<div class="card mt-24">' +
      '<div class="card__head"><div><p class="kicker">Challenges</p><h2 style="font-size:1.3rem">Assessment challenges</h2>' +
      '<p class="small muted">' + challenges.length + ' in the bank</p></div></div>' +
      '<div class="table-wrap"><table><thead><tr>' +
      '<th scope="col">Challenge</th><th scope="col">Category</th><th scope="col">Difficulty</th><th scope="col">Questions</th><th scope="col" class="td-actions">Actions</th>' +
      '</tr></thead><tbody>' +
      challenges.map(function (c) {
        var count = HT.questions().filter(function (q) { return q.challengeId === c.challengeId; }).length;
        return '<tr><td><span class="strong">' + esc(c.title) + '</span></td>' +
          '<td>' + esc(HT.categoryName(c.categoryId)) + '</td>' +
          '<td><span class="pill pill--outline">' + esc(c.difficulty) + '</span></td>' +
          '<td>' + count + '</td>' +
          '<td class="td-actions"><button class="btn btn--danger btn--sm" type="button" data-chl="' + c.challengeId + '">Remove</button></td></tr>';
      }).join('') +
      '</tbody></table></div>' +

      '<form id="challenge-form" class="mt-24">' +
      '<div class="grid grid--3">' +
      '<div class="field"><label for="chl-title">New challenge title</label><input class="input" id="chl-title" placeholder="Name of the challenge" required></div>' +
      '<div class="field"><label for="chl-cat">Category</label><select class="select" id="chl-cat">' +
      categories.map(function (c) { return '<option value="' + c.categoryId + '">' + esc(c.name) + '</option>'; }).join('') +
      '</select></div>' +
      '<div class="field"><label for="chl-diff">Difficulty</label><select class="select" id="chl-diff">' +
      '<option>Easy</option><option>Medium</option><option>Hard</option></select></div>' +
      '</div>' +
      '<div class="row mt-12"><button class="btn btn--sm" type="submit">Add challenge</button>' +
      '<span class="small muted">A challenge starts with no questions, which is honest about what it is.</span></div>' +
      '</form></div>';

    document.getElementById('resource-form').addEventListener('submit', function (event) {
      event.preventDefault();
      var result = HT.addResource({
        title: document.getElementById('res-title').value,
        url: document.getElementById('res-url').value,
        categoryId: document.getElementById('res-cat').value
      });
      if (!result.ok) { UI.toast(result.error); return; }
      UI.toast('Resource added');
      renderContent();
    });

    document.getElementById('challenge-form').addEventListener('submit', function (event) {
      event.preventDefault();
      var result = HT.addChallenge({
        title: document.getElementById('chl-title').value,
        categoryId: document.getElementById('chl-cat').value,
        difficulty: document.getElementById('chl-diff').value
      });
      if (!result.ok) { UI.toast(result.error); return; }
      UI.toast('Challenge added');
      renderContent();
    });
  }

  document.getElementById('panel-content').addEventListener('click', function (event) {
    var res = event.target.closest('[data-res]');
    var chl = event.target.closest('[data-chl]');
    if (res) {
      if (!window.confirm('Remove this resource from the library?')) return;
      HT.deleteResource(res.getAttribute('data-res'));
      UI.toast('Resource removed');
      renderContent();
      return;
    }
    if (chl) {
      if (!window.confirm('Remove this challenge and its questions?')) return;
      HT.deleteChallenge(chl.getAttribute('data-chl'));
      UI.toast('Challenge removed');
      renderContent();
    }
  });

  /* ---- reports ----------------------------------------------------------- */
  function renderReports() {
    var host = document.getElementById('panel-reports');
    var reports = HT.reports();
    var open = reports.filter(function (r) { return r.status === 'open'; });

    host.innerHTML =
      '<div class="card">' +
      '<div class="card__head"><div><p class="kicker">Review reported content</p><h2 style="font-size:1.3rem">Queue</h2>' +
      '<p class="small muted">' + open.length + ' open of ' + reports.length + ' reports</p></div>' +
      '<span class="pill ' + (open.length ? 'pill--warn' : 'pill--ok') + '">' + (open.length ? 'Needs a decision' : 'All clear') + '</span></div>' +
      '<div class="table-wrap"><table><thead><tr>' +
      '<th scope="col">Reported item</th><th scope="col">Type</th><th scope="col">Reason</th><th scope="col">Reported by</th><th scope="col">Date</th><th scope="col">Status</th><th scope="col" class="td-actions">Actions</th>' +
      '</tr></thead><tbody>' +
      (reports.length ? reports.map(function (r) {
        return '<tr>' +
          '<td><span class="strong">' + esc(r.targetTitle) + '</span></td>' +
          '<td>' + esc(r.targetType) + '</td>' +
          '<td>' + esc(r.reason) + '</td>' +
          '<td>' + esc(r.reporter) + '</td>' +
          '<td>' + esc(UI.formatDate(r.createdAt)) + '</td>' +
          '<td><span class="pill ' + (r.status === 'open' ? 'pill--warn' : 'pill--ok') + '">' + esc(r.status) + '</span></td>' +
          '<td class="td-actions"><button class="btn btn--ghost btn--sm" type="button" data-report="' + r.reportId + '" data-act="' + (r.status === 'open' ? 'resolved' : 'open') + '">' +
          (r.status === 'open' ? 'Mark resolved' : 'Reopen') + '</button></td></tr>';
      }).join('') : '<tr><td colspan="7" class="muted">Nothing has been reported.</td></tr>') +
      '</tbody></table></div></div>';
  }

  document.getElementById('panel-reports').addEventListener('click', function (event) {
    var btn = event.target.closest('[data-report]');
    if (!btn) return;
    HT.resolveReport(btn.getAttribute('data-report'), btn.getAttribute('data-act'));
    UI.toast('Report updated');
    renderReports();
    renderOverview();
  });

  /* ---- boot -------------------------------------------------------------- */
  function render() {
    var admin = isAdmin();
    gate.hidden = !!admin;
    panel.hidden = !admin;
    if (!admin) {
      var user = HT.currentUser();
      document.getElementById('gate-note').textContent = user
        ? 'You are signed in as ' + user.name + ' (student). Sign in with the admin account to open the dashboard.'
        : 'This area is for the platform admin.';
      return;
    }
    lead.textContent = 'Signed in as ' + admin.email + '. Users, content, activity and reports, all from this browser.';
    renderOverview();
    renderUsers();
    renderContent();
    renderReports();
  }

  render();
  UI.fillIcons();
})();
