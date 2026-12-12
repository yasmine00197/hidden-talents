/* AI coach: scripted replies built from the user's own plan, tasks and result. */
(function () {
  'use strict';

  var user = HT.requireUser();
  if (!user) return;

  var esc = UI.esc;
  var log = document.getElementById('chat-log');
  var form = document.getElementById('chat-form');
  var input = document.getElementById('chat-input');
  var quick = document.getElementById('chat-quick');

  HT.markCoachChat(user.userId);

  function clock() {
    var d = new Date();
    var h = d.getHours();
    var m = d.getMinutes();
    var suffix = h >= 12 ? 'pm' : 'am';
    h = h % 12 || 12;
    return h + ':' + (m < 10 ? '0' + m : m) + ' ' + suffix;
  }

  function push(role, text) {
    var el = document.createElement('div');
    el.className = 'msg msg--' + role;
    var avatar = role === 'coach' ? 'AI' : esc(UI.initials(user.name));
    var body = text.split('\n\n').map(function (p) { return '<p>' + esc(p) + '</p>'; }).join('');
    el.innerHTML =
      '<span class="msg__avatar" aria-hidden="true">' + avatar + '</span>' +
      '<div class="msg__bubble">' + body + '<span class="msg__time">' + clock() + '</span></div>';
    log.appendChild(el);
    log.scrollTop = log.scrollHeight;
    return el;
  }

  function typing() {
    var el = document.createElement('div');
    el.className = 'msg msg--coach';
    el.id = 'coach-typing';
    el.innerHTML = '<span class="msg__avatar" aria-hidden="true">AI</span>' +
      '<div class="msg__bubble"><span class="typing" aria-label="The coach is typing"><i></i><i></i><i></i></span></div>';
    log.appendChild(el);
    log.scrollTop = log.scrollHeight;
  }

  function stopTyping() {
    var el = document.getElementById('coach-typing');
    if (el) el.remove();
  }

  function weakestCategoryId() {
    var result = HT.latestResult(user.userId);
    if (!result || !result.skillReport || !result.skillReport.breakdown) return null;
    var rows = result.skillReport.breakdown.slice().sort(function (a, b) {
      return (a.max ? a.score / a.max : 0) - (b.max ? b.score / b.max : 0);
    });
    return rows.length ? rows[0].categoryId : null;
  }

  function answer(raw) {
    var t = ' ' + raw.toLowerCase().replace(/[’']/g, '') + ' ';
    var p = HT.progressFor(user.userId);
    var tasks = HT.tasksFor(user.userId);
    var open = tasks.filter(function (x) { return !x.isCompleted; });
    var next = open[0];
    var result = HT.latestResult(user.userId);
    var plan = HT.plansFor(user.userId)[0];
    var badges = HT.badges(user.userId);
    var earned = badges.filter(function (b) { return b.earned; });
    var today = HT.dayKey(new Date());

    var wantsGreeting = /\b(hi|hey|hello|salam|good morning|good evening)\b/.test(t) || /ازيك|سلام/.test(t);
    var wantsNext = /next|what should i do|where do i start|start with|ايه اعمل|أعمل|ابدأ/.test(t);
    var wantsStreak = /streak|ستريك|سلسلة/.test(t);
    var wantsResult = /result|score|evaluation|skill report|نتيجة|درجة/.test(t);
    var wantsPlan = /plan|goal|هدف|خطة/.test(t);
    var wantsResource = /resource|course|learn|book|اتعلم|مصدر/.test(t);
    var wantsProgress = /progress|points|نقاط|تقدم/.test(t);
    var wantsBadge = /badge|badges|شارة/.test(t);
    var wantsHelp = /help|what can you do|who are you|مين انت/.test(t);
    var wantsThanks = /thanks|thank you|شكرا/.test(t);

    if (wantsThanks && t.trim().split(/\s+/).length <= 4) {
      return 'Anytime. Keep the next task small and finish it today, even if it takes ten minutes.';
    }

    if (wantsStreak) {
      var countedToday = p.lastActiveDate === today;
      return 'You are on a ' + p.streak + '-day streak, and your longest run so far is ' + p.longestStreak + ' ' + (p.longestStreak === 1 ? 'day' : 'days') + '.\n\n' +
        'A day counts once you finish at least one task. ' +
        (countedToday
          ? 'Today already counts, so anything more you finish is a bonus.'
          : 'Today does not count yet. One task and the streak survives.') +
        '\n\nIf a day goes by with nothing finished, the streak starts again at 1. That is the whole rule.';
    }

    if (wantsResult) {
      if (!result) {
        return 'You have not finished an assessment yet, so there is no result to explain.\n\nTen questions, about four minutes. The result gives you a score, written feedback and a bar for each of the five categories.';
      }
      var breakdown = result.skillReport ? result.skillReport.breakdown.slice() : [];
      breakdown.sort(function (a, b) { return (b.max ? b.score / b.max : 0) - (a.max ? a.score / a.max : 0); });
      var best = breakdown[0];
      var worst = breakdown[breakdown.length - 1];
      var bestName = best ? HT.categoryName(best.categoryId) : 'your strongest category';
      var worstName = worst ? HT.categoryName(worst.categoryId) : 'your weakest category';
      return 'Your last attempt scored ' + result.evaluation.score + ' out of 100, on ' + UI.formatDate(result.attempt.completedDate || result.attempt.startDate) + '.\n\n' +
        (result.skillReport ? result.skillReport.resultSummary : result.evaluation.feedback) +
        '\n\nRead it this way: ' + bestName + ' is carrying you, and ' + worstName + ' is where the next points are. ' +
        'One honest attempt is a starting point, not a verdict. Retaking it after a week of practice usually moves it.';
    }

    if (wantsNext) {
      if (!next) {
        return 'Nothing is waiting on your list right now, which is a good problem.\n\nTwo options: set a new goal in your plan, or retake the assessment and see whether the weak category moved.';
      }
      var after = open[1];
      return 'Start with “' + next.title + '”. It is worth ' + next.points + ' points' + (after ? ', and “' + after.title + '” comes after it.' : ' and it is the last one open.') +
        '\n\n' +
        (p.lastActiveDate === today
          ? 'Today already counts for your streak, so there is no rush.'
          : 'Your streak is on the line today: one finished task keeps it alive.');
    }

    if (wantsBadge) {
      var locked = badges.filter(function (b) { return !b.earned; })[0];
      return 'You have earned ' + earned.length + ' of ' + badges.length + ' badges' +
        (earned.length ? ': ' + earned.map(function (b) { return b.name; }).join(', ') + '.' : '.') +
        '\n\n' +
        (locked ? 'The next one within reach is “' + locked.name + '”: ' + locked.description.toLowerCase() + '.' : 'All of them are yours.') ;
    }

    if (wantsProgress) {
      return 'You have ' + p.totalPoints + ' points, a ' + p.streak + '-day streak, and ' +
        earned.length + ' of ' + badges.length + ' badges.\n\n' +
        tasks.filter(function (x) { return x.isCompleted; }).length + ' of ' + tasks.length + ' tasks in your plan are finished. ' +
        (p.streak >= 3 ? 'That is a real habit forming, not a one-off.' : 'Three days in a row is the point where it starts to feel normal.');
    }

    if (wantsResource) {
      var cat = weakestCategoryId();
      var pool = cat ? HT.resources().filter(function (r) { return r.categoryId === cat; }) : HT.resources();
      var picks = pool.slice(0, 2);
      if (!picks.length) picks = HT.resources().slice(0, 2);
      return (cat ? 'Your last result put ' + HT.categoryName(cat) + ' lowest, so start there.' : 'Pick by category, not by length.') + '\n\n' +
        picks.map(function (r) { return '“' + r.title + '” (' + r.type.toLowerCase() + ', ' + HT.categoryName(r.categoryId) + ').'; }).join('\n\n') +
        '\n\nBoth are on the Resources page. Finish one before you open the next.';
    }

    if (wantsPlan) {
      var doneCount = tasks.filter(function (x) { return x.isCompleted; }).length;
      return 'Your plan goal is “' + (plan ? plan.goal : 'not set yet') + '”.\n\n' +
        'It holds ' + tasks.length + ' tasks and ' + doneCount + ' are finished. ' +
        'If the goal sentence no longer fits, edit it on the plan page. The tasks stay where they are.';
    }

    if (wantsHelp) {
      return 'I answer from your own data: your plan, your tasks, your streak and your last result.\n\n' +
        'Try one of these: “what should I do next?”, “explain my result”, “how does my streak work?”, “which resource first?”';
    }

    if (wantsGreeting) {
      return 'Hello ' + UI.firstName(user.name) + '. ' +
        (next ? 'The next thing on your list is “' + next.title + '”, worth ' + next.points + ' points.' : 'Your task list is clear right now.') +
        '\n\nAsk me about your result, your streak, or which resource to open first.';
    }

    return 'I can answer three things well: what to do next, what your result means, and how your streak works.\n\n' +
      'Try “what should I do next?” and I will read your own task list.';
  }

  function send(text) {
    var value = String(text || '').trim();
    if (!value) return;
    push('user', value);
    input.value = '';
    typing();
    var delay = Math.min(1200, 420 + value.length * 12);
    setTimeout(function () {
      stopTyping();
      push('coach', answer(value));
    }, delay);
  }

  form.addEventListener('submit', function (event) {
    event.preventDefault();
    send(input.value);
  });

  input.addEventListener('keydown', function (event) {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      send(input.value);
    }
  });

  quick.addEventListener('click', function (event) {
    var chip = event.target.closest('button');
    if (!chip) return;
    send(chip.textContent.trim());
  });

  push('coach', 'Hello ' + UI.firstName(user.name) + '. I can see your plan, your tasks and your last result.\n\n' +
    'Ask me what to do next, or tap one of the questions under the box.');

  UI.fillIcons();
})();
