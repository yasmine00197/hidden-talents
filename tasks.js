/* Daily tasks: checkboxes, filters, adding a task, live points and streak. */
(function () {
  'use strict';

  var user = HT.requireUser();
  if (!user) return;

  var esc = UI.esc;
  var listEl = document.getElementById('task-list');
  var countEl = document.getElementById('task-count');
  var filtersEl = document.getElementById('filters');
  var formEl = document.getElementById('add-form');
  var inputEl = document.getElementById('new-task');
  var filter = 'all';

  function renderSummary() {
    var progress = HT.progressFor(user.userId);
    var tasks = HT.tasksFor(user.userId);
    var done = tasks.filter(function (t) { return t.isCompleted; }).length;
    var pct = tasks.length ? Math.round((done / tasks.length) * 100) : 0;

    document.getElementById('stat-points').textContent = progress.totalPoints;
    document.getElementById('stat-streak').textContent = progress.streak;
    document.getElementById('stat-done').textContent = done + ' of ' + tasks.length;
    document.getElementById('done-bar').style.width = pct + '%';
  }

  function render() {
    var tasks = HT.tasksFor(user.userId);
    var visible = tasks.filter(function (t) {
      if (filter === 'done') return t.isCompleted;
      if (filter === 'open') return !t.isCompleted;
      return true;
    });

    var done = tasks.filter(function (t) { return t.isCompleted; }).length;
    countEl.textContent = tasks.length
      ? done + ' of ' + tasks.length + ' finished'
      : 'No tasks yet';

    if (!tasks.length) {
      listEl.innerHTML =
        '<div class="empty">' +
        '<div class="floral floral--br" data-floral="cluster" aria-hidden="true"></div>' +
        '<span class="empty__icon" aria-hidden="true">' + UI.icon('checkCircle') + '</span>' +
        '<h3>Nothing on the list</h3>' +
        '<p>Add a task below, or open your plan and pick one from there.</p>' +
        '<a class="btn btn--ghost btn--sm mt-8" href="plan.html">Open the plan</a>' +
        '</div>';
      UI.decorate();
      renderSummary();
      return;
    }

    if (!visible.length) {
      listEl.innerHTML = '<p class="small muted" style="padding:8px 2px">Nothing in this filter. Try “All”.</p>';
      renderSummary();
      return;
    }

    listEl.innerHTML = visible.map(function (t) {
      return '<label class="check' + (t.isCompleted ? ' is-done' : '') + '">' +
        '<input type="checkbox"' + (t.isCompleted ? ' checked' : '') +
        ' data-toggle="' + t.taskId + '" aria-label="' + esc(t.title) + '">' +
        '<span class="check__body">' +
        '<span class="check__title">' + esc(t.title) + '</span>' +
        '<span class="list__meta">Day ' + t.day + ' · ' + t.points + ' points</span>' +
        '</span></label>';
    }).join('');

    renderSummary();
  }

  listEl.addEventListener('change', function (event) {
    var input = event.target.closest('[data-toggle]');
    if (!input) return;
    var outcome = HT.toggleTask(input.getAttribute('data-toggle'));
    if (!outcome) return;
    UI.toast((outcome.delta > 0 ? '+' + outcome.delta : outcome.delta) + ' points · ' +
      (outcome.task.isCompleted ? 'task finished' : 'task reopened'));
    render();
  });

  filtersEl.addEventListener('click', function (event) {
    var chip = event.target.closest('[data-filter]');
    if (!chip) return;
    filter = chip.getAttribute('data-filter');
    Array.prototype.forEach.call(filtersEl.querySelectorAll('[data-filter]'), function (el) {
      el.setAttribute('aria-pressed', el === chip ? 'true' : 'false');
    });
    render();
  });

  formEl.addEventListener('submit', function (event) {
    event.preventDefault();
    var title = inputEl.value.trim();
    if (!title) { inputEl.focus(); return; }
    var task = HT.addTask(user.userId, title, 10);
    if (!task) return;
    inputEl.value = '';
    UI.toast('Task added');
    render();
    inputEl.focus();
  });

  render();
  UI.fillIcons();
})();
