/* Assessment: one question at a time, then scoring and redirect to the result. */
(function () {
  'use strict';

  var user = HT.requireUser();
  if (!user) return;

  var questions = HT.assessmentQuestions();
  var state = { index: 0, answers: {} };

  var els = {
    pill: document.getElementById('attempt-pill'),
    step: document.getElementById('step-label'),
    cat: document.getElementById('cat-label'),
    challenge: document.getElementById('challenge-label'),
    question: document.getElementById('question-text'),
    options: document.getElementById('options'),
    bar: document.getElementById('bar'),
    progress: document.getElementById('progress'),
    back: document.getElementById('back-btn'),
    next: document.getElementById('next-btn'),
    hint: document.getElementById('hint')
  };

  if (!questions.length) {
    els.question.textContent = 'No questions are loaded.';
    els.next.disabled = true;
    return;
  }

  els.pill.textContent = 'Attempt started ' + UI.formatDate(HT.dayKey(new Date()));

  function challengeFor(id) {
    return HT.db().challenges.filter(function (c) { return c.challengeId === id; })[0];
  }

  function render() {
    var q = questions[state.index];
    var options = HT.answersFor(q.questionId);
    var challenge = challengeFor(q.challengeId);
    var chosen = state.answers[q.questionId];
    var isLast = state.index === questions.length - 1;

    els.step.textContent = 'Question ' + (state.index + 1) + ' of ' + questions.length;
    els.cat.textContent = HT.categoryName(q.categoryId);
    els.challenge.textContent = challenge ? challenge.title + ' · ' + challenge.difficulty : HT.categoryName(q.categoryId);
    els.question.textContent = q.questionText;
    els.bar.style.width = Math.round(((state.index + 1) / questions.length) * 100) + '%';
    els.progress.setAttribute('aria-valuenow', String(state.index + 1));

    els.options.innerHTML = options.map(function (a) {
      return '<label class="opt">' +
        '<input type="radio" name="answer" value="' + a.answerId + '"' + (chosen === a.answerId ? ' checked' : '') + '>' +
        '<span class="opt__mark" aria-hidden="true"></span>' +
        '<span class="opt__text">' + UI.esc(a.answerText) + '</span>' +
        '</label>';
    }).join('');

    els.next.textContent = isLast ? 'Finish and see result' : 'Next';
    els.next.disabled = !chosen;
    els.back.disabled = state.index === 0;
    els.hint.textContent = isLast
      ? 'One last one. After this the result is scored.'
      : 'Pick the answer closest to what you would actually do.';

    var radios = els.options.querySelectorAll('input[type="radio"]');
    Array.prototype.forEach.call(radios, function (radio) {
      radio.addEventListener('change', function () {
        state.answers[q.questionId] = radio.value;
        els.next.disabled = false;
      });
    });

    var first = els.options.querySelector('input[type="radio"]');
    if (chosen && els.options.querySelector('input[type="radio"]:checked')) {
      els.options.querySelector('input[type="radio"]:checked').focus({ preventScroll: true });
    } else if (first) {
      first.focus({ preventScroll: true });
    }
  }

  function finish() {
    els.next.disabled = true;
    els.back.disabled = true;
    els.next.textContent = 'Scoring…';
    els.hint.textContent = 'Scoring your answers.';
    setTimeout(function () {
      var outcome = HT.completeAssessment(user.userId, state.answers);
      location.href = 'result.html?attempt=' + encodeURIComponent(outcome.attemptId);
    }, 380);
  }

  els.next.addEventListener('click', function () {
    if (els.next.disabled) return;
    if (state.index === questions.length - 1) { finish(); return; }
    state.index += 1;
    render();
    els.question.scrollIntoView({ block: 'center', behavior: 'smooth' });
  });

  els.back.addEventListener('click', function () {
    if (state.index === 0) return;
    state.index -= 1;
    render();
  });

  els.options.addEventListener('keydown', function (event) {
    if (event.key === 'Enter' && !els.next.disabled) {
      event.preventDefault();
      els.next.click();
    }
  });

  render();
  UI.fillIcons();
})();
