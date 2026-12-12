/* Learning plan: editable goal, tasks grouped by day, ideas taken from the result. */
(function () {
  'use strict';

  var user = HT.requireUser();
  if (!user) return;

  var esc = UI.esc;
  var goalForm = document.getElementById('goal-form');
  var goalInput = document.getElementById('goal');
  var daysEl = document.getElementById('plan-days');
  var planMeta = document.getElementById('plan-meta');

  var plan = HT.plansFor(user.userId)[0];
  if (!plan) plan = HT.setGoal(user.userId, 'Find the skill I should build first');
  goalInput.value = plan.goal || '';
  planMeta.textContent = plan.createdAt ? 'Created ' + UI.formatDate(plan.createdAt) : 'New plan';

  var DAY_LABELS = {
    1: 'Set the ground',
    2: 'Look closely',
    3: 'Make it usable',
    4: 'Say it out loud'
  };

  var IDEAS = {
    'cat-prog': ['Rebuild one page from a screenshot, without copying code', 'Read the MDN page for the last CSS property you used'],
    'cat-design': ['Copy a screen you like in HTML and CSS, then change three things', 'Check the contrast of one text colour on your own page'],
    'cat-comm': ['Explain your last finished task out loud in 60 seconds', 'Write a five-line summary of something you read today'],
    'cat-prob': ['Break one assignment into five steps before writing any code', 'Time yourself on three small logic puzzles'],
    'cat-data': ['Read a small dataset and write three things it cannot tell you', 'Write five SQL queries against one table']
  };

  function taskRow(task) {
    return '<label class="check' + (task.isCompleted ? ' is-done' : '') + '">' +
      '<input type="checkbox"' + (task.isCompleted ? ' checked' : '') + ' data-toggle="' + task.taskId + '" aria-label="' + esc(task.title) + '">' +
      '<span class="check__body">' +
      '<span class="check__title">' + esc(task.title) + '</span>' +
      '<span class="list__meta">' + task.points + ' points</span>' +
      '</span></label>';
  }

  function renderDays() {
    var tasks = HT.tasksFor(user.userId);
    var byDay = {};
    tasks.forEach(function (t) {
      var key = String(t.day || 1);
      if (!byDay[key]) byDay[key] = [];
      byDay[key].push(t);
    });
    var keys = Object.keys(byDay).sort(function (a, b) { return Number(a) - Number(b); });

    var done = tasks.filter(function (t) { return t.isCompleted; }).length;
    document.getElementById('plan-done').textContent = done + ' of ' + tasks.length;
    document.getElementById('plan-bar').style.width = (tasks.length ? Math.round((done / tasks.length) * 100) : 0) + '%';

    if (!keys.length) {
      daysEl.innerHTML =
        '<div class="card"><div class="empty" style="border:0;background:transparent;padding:18px 0">' +
        '<span class="empty__icon" aria-hidden="true">' + UI.icon('calendar') + '</span>' +
        '<h3>The plan has no tasks yet</h3>' +
        '<p>Add one from the daily tasks page and it appears here, grouped by day.</p>' +
        '<a class="btn btn--ghost btn--sm mt-8" href="tasks.html">Add a task</a>' +
        '</div></div>';
      return;
    }

    daysEl.innerHTML = keys.map(function (key) {
      var dayTasks = byDay[key];
      var dayDone = dayTasks.filter(function (t) { return t.isCompleted; }).length;
      return '<div class="card">' +
        '<div class="card__head">' +
        '<div><p class="kicker">Day ' + esc(key) + '</p><h3>' + esc(DAY_LABELS[key] || 'Keep going') + '</h3></div>' +
        '<span class="pill ' + (dayDone === dayTasks.length ? 'pill--ok' : 'pill--neutral') + '">' + dayDone + '/' + dayTasks.length + '</span>' +
        '</div>' +
        '<div class="stack stack--sm">' + dayTasks.map(taskRow).join('') + '</div>' +
        '</div>';
    }).join('');
  }

  function renderIdeas() {
    var card = document.getElementById('ideas-card');
    var list = document.getElementById('ideas-list');
    var title = document.getElementById('ideas-title');
    var text = document.getElementById('ideas-text');
    var result = HT.latestResult(user.userId);

    var categoryId = null;
    if (result && result.skillReport && result.skillReport.breakdown && result.skillReport.breakdown.length) {
      var rows = result.skillReport.breakdown.slice().sort(function (a, b) {
        var pa = a.max ? a.score / a.max : 0;
        var pb = b.max ? b.score / b.max : 0;
        return pa - pb;
      });
      categoryId = rows[0].categoryId;
    }

    var ideas = categoryId ? IDEAS[categoryId] : null;
    if (!ideas) {
      card.hidden = true;
      return;
    }
    card.hidden = false;
    title.textContent = 'Add one for ' + HT.categoryName(categoryId);
    text.textContent = 'Your last result put ' + HT.categoryName(categoryId) + ' lowest. These two tasks are small enough to do today.';
    list.innerHTML = ideas.map(function (idea) {
      return '<div class="row" style="gap:8px;align-items:flex-start">' +
        '<button class="chip" type="button" data-idea="' + esc(idea) + '">' + UI.icon('plus') + 'Add</button>' +
        '<span class="small" style="flex:1 1 140px;min-width:0">' + esc(idea) + '</span>' +
        '</div>';
    }).join('');
  }

  goalForm.addEventListener('submit', function (event) {
    event.preventDefault();
    var goal = goalInput.value.trim();
    if (!goal) { goalInput.focus(); return; }
    HT.setGoal(user.userId, goal);
    planMeta.textContent = 'Goal saved';
    UI.toast('Goal saved');
  });

  daysEl.addEventListener('change', function (event) {
    var input = event.target.closest('[data-toggle]');
    if (!input) return;
    var outcome = HT.toggleTask(input.getAttribute('data-toggle'));
    if (!outcome) return;
    UI.toast((outcome.delta > 0 ? '+' + outcome.delta : outcome.delta) + ' points');
    renderDays();
  });

  document.getElementById('ideas-list').addEventListener('click', function (event) {
    var btn = event.target.closest('[data-idea]');
    if (!btn) return;
    var task = HT.addTask(user.userId, btn.getAttribute('data-idea'), 10);
    if (!task) return;
    UI.toast('Task added to your plan');
    renderDays();
  });

  renderDays();
  renderIdeas();
  UI.fillIcons();
})();
