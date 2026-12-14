/* Result page: score, feedback, per-category skill report, next steps. */
(function () {
  'use strict';

  var user = HT.requireUser();
  if (!user) return;

  var body = document.getElementById('result-body');
  var meta = document.getElementById('result-meta');
  var esc = UI.esc;

  /* ---- score reveal ------------------------------------------------------
     The ring is drawn with a dashed stroke that we pull back to the score,
     while the number counts up beside it. Reduced motion gets the final
     state straight away. */
  var RING_RADIUS = 86;
  var RING_LENGTH = 2 * Math.PI * RING_RADIUS;

  function animateScore(score) {
    var arc = document.getElementById('score-arc');
    var num = document.getElementById('score-num');
    var ring = document.getElementById('score-ring');
    if (!arc || !num || !ring) return;

    var safe = Math.max(0, Math.min(100, score));
    var target = RING_LENGTH * (1 - safe / 100);
    var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    function finish() {
      arc.style.strokeDashoffset = target;
      num.textContent = String(score);
      ring.classList.add('is-done');
    }

    arc.style.strokeDasharray = RING_LENGTH;
    if (reduced || !window.requestAnimationFrame) { finish(); return; }

    arc.style.strokeDashoffset = RING_LENGTH;
    num.textContent = '0';

    var duration = 1500;
    var started = null;
    function frame(now) {
      if (started === null) started = now;
      var t = Math.min(1, (now - started) / duration);
      var eased = 1 - Math.pow(1 - t, 3);
      arc.style.strokeDashoffset = RING_LENGTH - (RING_LENGTH - target) * eased;
      num.textContent = String(Math.round(score * eased));
      if (t < 1) window.requestAnimationFrame(frame);
      else finish();
    }
    window.requestAnimationFrame(frame);
  }

  var params = new URLSearchParams(location.search);
  var wanted = params.get('attempt');
  var data = null;

  if (wanted) {
    var attempt = HT.db().attempts.filter(function (a) {
      return a.attemptId === wanted && a.userId === user.userId;
    })[0];
    if (attempt) {
      var evaluation = HT.evaluationFor(attempt.attemptId);
      if (evaluation) data = { attempt: attempt, evaluation: evaluation, skillReport: HT.reportFor(attempt.attemptId) };
    }
  }
  if (!data) data = HT.latestResult(user.userId);

  if (!data) {
    meta.textContent = 'You have not finished an attempt yet.';
    body.innerHTML =
      '<section class="section">' +
      '<div class="empty">' +
      '<div class="floral floral--br" data-floral="cluster" aria-hidden="true"></div>' +
      '<span class="empty__icon" aria-hidden="true">' + UI.icon('compass') + '</span>' +
      '<h3>No result yet</h3>' +
      '<p>Ten questions, about four minutes. Your result, skill report and plan all start here.</p>' +
      '<a class="btn mt-8" href="assessment.html">Take the assessment</a>' +
      '</div></section>';
    UI.decorate();
    return;
  }

  var score = data.evaluation.score;
  var breakdown = (data.skillReport && data.skillReport.breakdown) || [];
  var rows = breakdown.map(function (row) {
    var category = HT.db().categories.filter(function (c) { return c.categoryId === row.categoryId; })[0];
    return {
      name: category ? category.name : 'Category',
      categoryId: row.categoryId,
      score: row.score,
      max: row.max,
      pct: row.max ? Math.round((row.score / row.max) * 100) : 0
    };
  }).sort(function (a, b) { return b.pct - a.pct; });

  var totalGot = rows.reduce(function (s, r) { return s + r.score; }, 0);
  var totalMax = rows.reduce(function (s, r) { return s + r.max; }, 0);
  var weakest = rows[rows.length - 1];
  var strongest = rows[0];

  var band = score >= 85 ? { title: 'Ready to build', tone: 'ok' }
    : score >= 70 ? { title: 'A solid foundation', tone: 'ok' }
      : score >= 55 ? { title: 'Getting there', tone: 'warn' }
        : { title: 'An honest starting point', tone: 'warn' };

  var finished = data.attempt.completedDate || data.attempt.startDate;
  var progress = HT.progressFor(user.userId);
  meta.innerHTML = 'Attempt finished ' + esc(UI.formatDate(finished)) + '. ' +
    esc(totalGot + ' of ' + totalMax + ' points') + ' across ' + esc(rows.length) + ' categories.';

  var suggestions = HT.resources().filter(function (r) { return r.categoryId === weakest.categoryId; }).slice(0, 2);
  if (!suggestions.length) suggestions = HT.resources().slice(0, 2);

  body.innerHTML =
    '<section class="section section--tight">' +
    '<div class="grid grid--sidebar">' +
    '<div class="stack stack--lg">' +

    '<div class="card card--pad-lg">' +
    '<div class="score-hero">' +
    '<div class="score-hero__figure">' +
    '<div class="score-ring" id="score-ring" role="img" aria-label="Score ' + score + ' out of 100, ' + esc(band.title) + '">' +
    '<svg class="score-ring__svg" viewBox="0 0 200 200" aria-hidden="true" focusable="false">' +
    '<defs><linearGradient id="ht-score-grad" x1="0" y1="0" x2="1" y2="1">' +
    '<stop offset="0" stop-color="#e6a4b8"/><stop offset="0.55" stop-color="#cf6f90"/><stop offset="1" stop-color="#b8496c"/>' +
    '</linearGradient></defs>' +
    '<circle class="score-ring__track" cx="100" cy="100" r="86"/>' +
    '<circle class="score-ring__fill" id="score-arc" cx="100" cy="100" r="86"/>' +
    '</svg>' +
    '<div class="score-ring__center">' +
    '<span class="score-ring__num" id="score-num">0</span>' +
    '<span class="score-ring__of">of 100</span>' +
    '</div></div>' +
    '<span class="pill ' + (band.tone === 'ok' ? 'pill--ok' : 'pill--warn') + ' score-hero__band">' + esc(band.title) + '</span>' +
    '</div>' +
    '<div class="score-hero__copy">' +
    '<p class="kicker">Evaluation</p>' +
    '<h2 style="font-size:1.4rem">What the score says</h2>' +
    '<p>' + esc(data.evaluation.feedback) + '</p>' +
    '</div></div></div>' +

    '<div class="card">' +
    '<div class="card__head"><div><p class="kicker">Skill report</p><h3>Where you stand in each category</h3></div>' +
    '<span class="pill">' + rows.length + ' categories</span></div>' +
    '<p>' + esc(data.skillReport ? data.skillReport.resultSummary : '') + '</p>' +
    '<div class="stack mt-24">' + rows.map(function (r) {
      return '<div class="bar-row">' +
        '<div class="bar-row__top"><span class="bar-row__name">' + esc(r.name) + '</span>' +
        '<span class="bar-row__val">' + r.score + '/' + r.max + ' · ' + r.pct + '%</span></div>' +
        '<div class="bar"><div class="bar__fill" style="width:' + r.pct + '%"></div></div>' +
        '</div>';
    }).join('') + '</div>' +
    '<p class="small muted mt-16">Ten questions, up to three points each, so the maximum is ' + totalMax + '. The score is that total as a percentage.</p>' +
    '</div>' +

    '</div>' +

    '<aside class="stack">' +

    '<div class="card">' +
    '<p class="kicker">What this earned you</p>' +
    '<div class="snap-stats" style="grid-template-columns:repeat(2,minmax(0,1fr))">' +
    '<div class="stat"><span class="stat__label">Total points</span><span class="stat__value">' + progress.totalPoints + '</span><span class="stat__hint">earned so far</span></div>' +
    '<div class="stat"><span class="stat__label">Streak</span><span class="stat__value">' + progress.streak + '</span><span class="stat__hint">days in a row</span></div>' +
    '</div>' +
    '<div class="row mt-16"><a class="btn btn--sm" href="plan.html">Open my plan</a>' +
    '<a class="btn btn--ghost btn--sm" href="progress.html">All progress</a></div>' +
    '</div>' +

    '<div class="card">' +
    '<p class="kicker">Next step</p>' +
    '<h3 class="mt-8">Start with ' + esc(weakest.name) + '</h3>' +
    '<p class="small">At ' + weakest.pct + '% this is the category with the most room. These two are a fair place to start.</p>' +
    '<ul class="list mt-12">' + suggestions.map(function (r) {
      return '<li class="list__item"><div class="list__body">' +
        '<a class="list__title" href="' + esc(r.url) + '" target="_blank" rel="noopener noreferrer">' + esc(r.title) + '</a>' +
        '<span class="list__meta">' + esc(r.type) + ' · ' + esc(HT.categoryName(r.categoryId)) + '</span>' +
        '</div></li>';
    }).join('') + '</ul>' +
    '<a class="btn btn--ghost btn--sm btn--block mt-16" href="resources.html">See all resources</a>' +
    '</div>' +

    '<div class="card card--tint">' +
    '<p class="kicker">Strongest</p>' +
    '<h3 class="mt-8">' + esc(strongest.name) + ', ' + strongest.pct + '%</h3>' +
    '<p class="small">Keep using it. Explaining this to someone else is the fastest way to hold on to it.</p>' +
    '</div>' +

    '</aside>' +
    '</div>' +

    '<div class="row mt-24" style="justify-content:center">' +
    '<a class="btn btn--ghost" href="assessment.html">Retake the assessment</a>' +
    '<a class="btn" href="tasks.html">Go to today\'s tasks</a>' +
    '</div>' +
    '</section>';

  UI.decorate();
  UI.fillIcons();
  animateScore(score);
})();
