/* Progress: points, seven day chart, attempt history, badges. */
(function () {
  'use strict';

  var user = HT.requireUser();
  if (!user) return;

  var esc = UI.esc;
  var progress = HT.progressFor(user.userId);
  var badges = HT.badges(user.userId);
  var earned = badges.filter(function (b) { return b.earned; });
  var attempts = HT.attemptsFor(user.userId);
  var week = HT.weekActivity(user.userId);
  var weekTotal = week.reduce(function (s, d) { return s + d.points; }, 0);

  /* stats */
  document.getElementById('stat-row').innerHTML =
    '<div class="stat"><span class="stat__label">Total points</span><span class="stat__value">' + progress.totalPoints + '</span><span class="stat__hint">across tasks and assessments</span></div>' +
    '<div class="stat"><span class="stat__label">Streak</span><span class="stat__value">' + progress.streak + '</span><span class="stat__hint">longest ' + progress.longestStreak + ' days</span></div>' +
    '<div class="stat"><span class="stat__label">Attempts</span><span class="stat__value">' + attempts.filter(function (a) { return a.status === 'completed'; }).length + '</span><span class="stat__hint">assessments finished</span></div>' +
    '<div class="stat"><span class="stat__label">Badges</span><span class="stat__value">' + earned.length + '</span><span class="stat__hint">of ' + badges.length + ' available</span></div>';

  /* week chart */
  var max = Math.max.apply(null, week.map(function (d) { return d.points; }).concat([10]));
  var DAY = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  document.getElementById('week-total').textContent = weekTotal + ' points';
  document.getElementById('week').innerHTML = week.map(function (d) {
    var h = Math.round((d.points / max) * 92) + 4;
    var label = DAY[new Date(d.date + 'T00:00:00').getDay()];
    return '<div class="week__col">' +
      '<span class="week__val">' + (d.points || '') + '</span>' +
      '<div class="week__bar' + (d.points ? '' : ' week__bar--empty') + '" style="height:' + (d.points ? h : 4) + 'px"></div>' +
      '<span class="week__day">' + label + '</span>' +
      '</div>';
  }).join('');

  /* streak note */
  var today = HT.dayKey(new Date());
  var note;
  if (progress.lastActiveDate === today) note = 'Today already counts. Anything else you finish is a bonus.';
  else if (progress.lastActiveDate === HT.daysAgo(1)) note = 'One task today keeps the run alive.';
  else if (!progress.lastActiveDate) note = 'Finish one task and the count starts at 1.';
  else note = 'The run paused on ' + UI.formatDate(progress.lastActiveDate) + '. One task restarts it at 1.';
  document.getElementById('streak-note').textContent = note;
  document.getElementById('streak-value').textContent = progress.streak;

  /* next badge */
  var next = badges.filter(function (b) { return !b.earned; })[0];
  var nextHost = document.getElementById('next-badge');
  if (next) {
    nextHost.innerHTML =
      '<span class="badge-card__medal" aria-hidden="true">' + UI.icon(next.icon) + '</span>' +
      '<div><div class="badge-card__name">' + esc(next.name) + '</div>' +
      '<div class="badge-card__desc">' + esc(next.description) + '</div></div>';
  } else {
    nextHost.innerHTML = '<div><div class="badge-card__name">All badges earned</div><div class="badge-card__desc">Nothing left to unlock. Set a harder goal.</div></div>';
  }

  /* badges grid */
  document.getElementById('badge-count').textContent = earned.length + ' of ' + badges.length;
  document.getElementById('badge-grid').innerHTML = badges.map(function (b) {
    return '<div class="badge-card' + (b.earned ? '' : ' badge-card--locked') + '">' +
      '<span class="badge-card__medal" aria-hidden="true">' + UI.icon(b.icon) + '</span>' +
      '<span class="badge-card__name">' + esc(b.name) + '</span>' +
      '<span class="badge-card__desc">' + esc(b.description) + '</span>' +
      '<span class="pill ' + (b.earned ? 'pill--ok' : 'pill--neutral') + '">' + (b.earned ? 'Earned' : 'Locked') + '</span>' +
      '</div>';
  }).join('');

  /* attempt history */
  var host = document.getElementById('attempt-list');
  if (!attempts.length) {
    host.innerHTML = '<div class="empty" style="border:0;background:transparent;padding:14px 0">' +
      '<span class="empty__icon" aria-hidden="true">' + UI.icon('compass') + '</span>' +
      '<h3>No attempts yet</h3><p>Your first attempt appears here with its score.</p>' +
      '<a class="btn btn--ghost btn--sm mt-8" href="assessment.html">Take the assessment</a></div>';
  } else {
    host.innerHTML = '<ul class="list">' + attempts.map(function (a) {
      var evaluation = HT.evaluationFor(a.attemptId);
      return '<li class="list__item">' +
        '<div class="list__body">' +
        '<span class="list__title">Attempt ' + esc(UI.formatDate(a.completedDate || a.startDate)) + '</span>' +
        '<span class="list__meta">' + esc(a.status === 'completed' ? 'Completed' : 'In progress') + '</span>' +
        '</div>' +
        (evaluation
          ? '<span class="pill ' + (evaluation.score >= 70 ? 'pill--ok' : 'pill--warn') + '">' + evaluation.score + '/100</span>' +
          '<a class="link small" href="result.html?attempt=' + encodeURIComponent(a.attemptId) + '">Open</a>'
          : '<span class="pill pill--neutral">No score</span>') +
        '</li>';
    }).join('') + '</ul>';
  }

  UI.fillIcons();
})();
