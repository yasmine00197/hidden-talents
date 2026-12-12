/* Landing page: signed-in snapshot and the class-diagram map. */
(function () {
  'use strict';

  var esc = UI.esc;
  var user = HT.currentUser();
  var host = document.getElementById('snapshot');

  if (host) {
    if (user) {
      var progress = HT.progressFor(user.userId);
      var badges = HT.badges(user.userId);
      var earned = badges.filter(function (b) { return b.earned; }).length;
      var result = HT.latestResult(user.userId);
      var tasks = HT.tasksFor(user.userId);
      var next = tasks.filter(function (t) { return !t.isCompleted; })[0];

      host.innerHTML =
        '<div class="card card--pad-lg">' +
        '<div class="snap-head">' +
        '<span class="avatar avatar--lg" aria-hidden="true">' + esc(UI.initials(user.name)) + '</span>' +
        '<div class="snap-head__meta">' +
        '<span class="kicker">Welcome back</span>' +
        '<span class="snap-name">' + esc(user.name) + '</span>' +
        '<span class="snap-mail">' + esc(user.email) + '</span>' +
        '</div></div>' +
        '<div class="snap-stats">' +
        '<div class="stat"><span class="stat__label">Points</span><span class="stat__value">' + progress.totalPoints + '</span><span class="stat__hint">earned so far</span></div>' +
        '<div class="stat"><span class="stat__label">Streak</span><span class="stat__value">' + progress.streak + '</span><span class="stat__hint">days in a row</span></div>' +
        '<div class="stat"><span class="stat__label">Badges</span><span class="stat__value">' + earned + '</span><span class="stat__hint">of ' + badges.length + ' available</span></div>' +
        '<div class="stat"><span class="stat__label">Last score</span><span class="stat__value">' + (result ? result.evaluation.score : '—') + '</span><span class="stat__hint">' + (result ? 'out of 100' : 'no attempt yet') + '</span></div>' +
        '</div>' +
        '<div class="snap-next">' +
        '<span class="stat__label">Next task</span>' +
        (next
          ? '<span class="small">' + esc(next.title) + '</span>'
          : '<span class="small muted">Everything in your plan is done. Set a new goal.</span>') +
        '</div>' +
        '<div class="row mt-16">' +
        '<a class="btn btn--sm" href="' + (next ? 'tasks.html' : 'plan.html') + '">' + (next ? 'Open today' : 'Open plan') + '</a>' +
        '<a class="btn btn--ghost btn--sm" href="result.html">My result</a>' +
        '</div>' +
        '</div>';
    } else {
      host.innerHTML =
        '<div class="card card--pad-lg">' +
        '<p class="kicker">Demo accounts</p>' +
        '<h3 class="mt-8">Try it in ten seconds</h3>' +
        '<div class="demo-box mt-12">' +
        '<div class="demo-row"><span class="demo-label">Student</span><code>yasmine@hiddentalents.app</code><code>demo1234</code></div>' +
        '<div class="demo-row"><span class="demo-label">Admin</span><code>admin@hiddentalents.app</code><code>admin123</code></div>' +
        '</div>' +
        '<div class="row mt-16">' +
        '<a class="btn btn--sm" href="login.html">Sign in</a>' +
        '<a class="btn btn--ghost btn--sm" href="register.html">Create account</a>' +
        '</div>' +
        '<p class="small muted mt-12">Nothing leaves this browser. All data is stored locally and you can reset it from the footer.</p>' +
        '</div>';
    }
  }

  var CLASSES = [
    ['User', 'userId, name, email', 'password, role, status'],
    ['Progress', 'progressId, totalPoints', 'streak, longestStreak'],
    ['AssessmentAttempt', 'attemptId, startDate, status', 'completedDate'],
    ['Evaluation', 'evaluationId, score, feedback', 'attemptId'],
    ['SkillReport', 'reportId, resultSummary', 'breakdown'],
    ['LearningPlan', 'planId, goal', 'createdAt'],
    ['LearningTask', 'taskId, title, isCompleted', 'day, points'],
    ['Resource', 'resourceId, title, url', 'categoryId, type'],
    ['SkillCategory', 'categoryId, name', 'blurb'],
    ['Challenge', 'challengeId, title, difficulty', 'categoryId'],
    ['Question', 'questionId, questionText', 'challengeId'],
    ['Answer', 'answerId, answerText', 'points']
  ];

  var map = document.getElementById('class-map');
  if (map) {
    map.innerHTML = CLASSES.map(function (row) {
      return '<div class="class-card">' +
        '<span class="class-card__name">' + esc(row[0]) + '</span>' +
        '<span class="class-card__fields">' + esc(row[1]) + '</span>' +
        '<span class="class-card__fields muted">' + esc(row[2]) + '</span>' +
        '</div>';
    }).join('');
  }

  UI.fillIcons();
})();
