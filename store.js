/* ==========================================================================
   Hidden Talents — store.js
   All data lives in localStorage under one key, seeded on first run.
   Entities follow the class diagram:
     User, Progress, AssessmentAttempt, Evaluation, SkillReport, LearningPlan,
     LearningTask, Resource, SkillCategory, Challenge, Question, Answer
   ========================================================================== */
(function (global) {
  'use strict';

  var DB_KEY = 'ht.db.v1';
  var SESSION_KEY = 'ht.session.v1';
  var VERSION = 1;

  /* ---- storage with an in-memory fallback (private mode, blocked storage) -- */
  var mem = {};
  var storageOk = true;
  var storage = {
    get: function (k) {
      try { return global.localStorage.getItem(k); }
      catch (e) { storageOk = false; return Object.prototype.hasOwnProperty.call(mem, k) ? mem[k] : null; }
    },
    set: function (k, v) {
      try { global.localStorage.setItem(k, v); }
      catch (e) { storageOk = false; mem[k] = v; }
    },
    remove: function (k) {
      try { global.localStorage.removeItem(k); }
      catch (e) { storageOk = false; delete mem[k]; }
    }
  };

  /* ---- date helpers ------------------------------------------------------ */
  function dayKey(d) {
    var x = new Date(d.getTime() - d.getTimezoneOffset() * 60000);
    return x.toISOString().slice(0, 10);
  }
  function daysAgo(n) {
    return dayKey(new Date(Date.now() - n * 86400000));
  }
  function nowIso() { return new Date().toISOString(); }
  function uid(prefix) {
    return prefix + '-' + Date.now().toString(36) + Math.floor(Math.random() * 1296).toString(36);
  }

  /* ---- seed -------------------------------------------------------------- */
  var CHALLENGE_SPECS = [
    {
      challengeId: 'chl-1', title: 'Code Sense', difficulty: 'Easy', categoryId: 'cat-prog',
      description: 'How you approach code that misbehaves, and where data should live.',
      questions: [
        { text: 'A function keeps returning the wrong value for the last item in a list. What is the most useful first step?', answers: [
          ['Reproduce the bug with the smallest possible input', 3],
          ['Rewrite the whole function from scratch', 0],
          ['Add more features so the bug matters less', 0],
          ['Ask someone else to rewrite it for you', 1]
        ] },
        { text: 'You need a user\'s daily tasks to survive a page refresh, using only the browser. Which approach fits?', answers: [
          ['Keep them in a JavaScript variable inside the page', 0],
          ['Save them as a JSON string in localStorage', 3],
          ['Store them in a CSS custom property', 0],
          ['Put them in the page URL as a hash', 1]
        ] }
      ]
    },
    {
      challengeId: 'chl-2', title: 'Interface Eye', difficulty: 'Medium', categoryId: 'cat-design',
      description: 'Spacing, contrast and the small decisions that make a screen readable.',
      questions: [
        { text: 'A button label sits on top of a photo and is hard to read. What is the most reliable fix?', answers: [
          ['Add a drop shadow to the text only', 1],
          ['Give the label a solid or scrim background with enough contrast', 3],
          ['Make the text pink so it matches the theme', 0],
          ['Brighten the photo and hope for the best', 1]
        ] },
        { text: 'Which spacing choice makes a list of cards easier to scan?', answers: [
          ['Equal gaps between cards, a larger gap between groups', 3],
          ['Random gaps, so the layout looks organic', 0],
          ['Every gap identical, including between sections', 1],
          ['No gaps at all, only borders', 0]
        ] }
      ]
    },
    {
      challengeId: 'chl-3', title: 'Explain It', difficulty: 'Medium', categoryId: 'cat-comm',
      description: 'Writing that respects the reader\'s time, especially with bad news.',
      questions: [
        { text: 'A teammate missed the meeting. What makes your written summary most useful to them?', answers: [
          ['The decisions made, who owns what, and what is still open', 3],
          ['A full transcript of everything that was said', 1],
          ['Only the parts you found interesting', 0],
          ['A list of everyone who spoke', 0]
        ] },
        { text: 'You have to tell a client that a deadline slipped. Best opening sentence?', answers: [
          ['The new date is 14 March. Here is what changed and what we need from you', 3],
          ['Sorry, everything went wrong', 0],
          ['No subject line, just the new date', 1],
          ['It is not really our fault, the client changed scope', 0]
        ] }
      ]
    },
    {
      challengeId: 'chl-4', title: 'Logic Sprint', difficulty: 'Hard', categoryId: 'cat-prob',
      description: 'Splitting a problem into parts, and choosing what to do first.',
      questions: [
        { text: 'A job takes 3 people 4 days. After the first day, 2 people leave. At the same pace, how many more days does the rest of the work take?', answers: [
          ['9 more days', 3],
          ['6 more days', 1],
          ['4 more days', 0],
          ['3 more days', 0]
        ] },
        { text: 'You have 20 minutes and three tasks: one blocks a teammate, one is due today, one is a nice-to-have. What do you start with?', answers: [
          ['The task that blocks a teammate', 3],
          ['The nice-to-have, because it is quick', 0],
          ['The one due today, always, without thinking', 2],
          ['Clearing your inbox first', 0]
        ] }
      ]
    },
    {
      challengeId: 'chl-5', title: 'Numbers That Matter', difficulty: 'Easy', categoryId: 'cat-data',
      description: 'Reading a number honestly before acting on it.',
      questions: [
        { text: 'Half of your survey respondents skipped one question. What is the honest way to report it?', answers: [
          ['Report the share of answers you got, and say how many skipped', 3],
          ['Treat a skipped answer as a "no"', 0],
          ['Leave the question out of the report', 1],
          ['Fill the gaps with the average answer', 0]
        ] },
        { text: 'Visits to a page doubled but sign-ups stayed the same. What is the most useful next question?', answers: [
          ['Which traffic source grew, and does it convert at all?', 3],
          ['Should we double the advertising budget?', 0],
          ['Is the font on the page too small?', 1],
          ['Why did visits grow?', 2]
        ] }
      ]
    }
  ];

  var CATEGORIES = [
    { categoryId: 'cat-prog', name: 'Programming', blurb: 'Turning an idea into working code, and fixing it when it breaks.' },
    { categoryId: 'cat-design', name: 'Design', blurb: 'Layout, contrast and spacing that make a screen easy to use.' },
    { categoryId: 'cat-comm', name: 'Communication', blurb: 'Explaining work clearly, in writing and out loud.' },
    { categoryId: 'cat-prob', name: 'Problem Solving', blurb: 'Breaking a problem apart and choosing what to do first.' },
    { categoryId: 'cat-data', name: 'Data & Analytics', blurb: 'Reading numbers honestly before acting on them.' }
  ];

  var RESOURCES = [
    { resourceId: 'res-1', title: 'MDN Web Docs — Learn web development', url: 'https://developer.mozilla.org/en-US/docs/Learn', categoryId: 'cat-prog', type: 'Documentation', minutes: 0, summary: 'The reference for HTML, CSS and JavaScript, with a guided learning path from first page to first app.' },
    { resourceId: 'res-2', title: 'freeCodeCamp — Responsive Web Design', url: 'https://www.freecodecamp.org/learn/', categoryId: 'cat-prog', type: 'Course', minutes: 300, summary: 'Hands-on exercises that end with five small projects you can show in an interview.' },
    { resourceId: 'res-3', title: 'The Odin Project — Foundations', url: 'https://www.theodinproject.com/paths/foundations/courses/foundations', categoryId: 'cat-prog', type: 'Course', minutes: 600, summary: 'A long, opinionated path through the basics, with real assignments rather than videos.' },
    { resourceId: 'res-4', title: 'Figma Learn — design basics', url: 'https://help.figma.com/hc/en-us', categoryId: 'cat-design', type: 'Documentation', minutes: 90, summary: 'Short guides on frames, auto layout and components, using the tool most teams design in.' },
    { resourceId: 'res-5', title: 'Refactoring UI', url: 'https://www.refactoringui.com/', categoryId: 'cat-design', type: 'Book', minutes: 240, summary: 'Practical rules for spacing, hierarchy and colour from two designers who work on real products.' },
    { resourceId: 'res-6', title: 'Google UX Design certificate', url: 'https://www.coursera.org/professional-certificates/google-ux-design', categoryId: 'cat-design', type: 'Course', minutes: 900, summary: 'A structured path through research, wireframes and prototypes, ending with a portfolio case study.' },
    { resourceId: 'res-7', title: 'TED — talks on speaking clearly', url: 'https://www.ted.com/talks', categoryId: 'cat-comm', type: 'Talks', minutes: 60, summary: 'Watch two talks and note how each one opens. Copy the structure, not the words.' },
    { resourceId: 'res-8', title: 'Kaggle Learn — intro to data', url: 'https://www.kaggle.com/learn', categoryId: 'cat-data', type: 'Practice', minutes: 180, summary: 'Short notebooks that walk through cleaning and reading a real dataset.' },
    { resourceId: 'res-9', title: 'SQLBolt — interactive SQL', url: 'https://sqlbolt.com/', categoryId: 'cat-data', type: 'Practice', minutes: 120, summary: 'Learn SELECT, JOIN and GROUP BY by writing queries in the browser.' },
    { resourceId: 'res-10', title: 'CS50x — introduction to computer science', url: 'https://cs50.harvard.edu/x/', categoryId: 'cat-prob', type: 'Course', minutes: 1200, summary: 'A demanding course that trains the habit of breaking a problem into solvable pieces.' }
  ];

  function seed() {
    var questions = [];
    var answers = [];
    var qn = 0;
    var an = 0;
    CHALLENGE_SPECS.forEach(function (ch, ci) {
      ch.questions.forEach(function (q, qi) {
        qn += 1;
        var questionId = 'q-' + qn;
        questions.push({
          questionId: questionId,
          challengeId: ch.challengeId,
          categoryId: ch.categoryId,
          questionText: q.text,
          order: ci * 10 + qi
        });
        q.answers.forEach(function (pair) {
          an += 1;
          answers.push({ answerId: 'a-' + an, questionId: questionId, answerText: pair[0], points: pair[1] });
        });
      });
    });

    var db = {
      version: VERSION,
      seededAt: nowIso(),
      users: [
        { userId: 'usr-1', name: 'Yasmine Mahmoud', email: 'yasmine@hiddentalents.app', password: 'demo1234', role: 'student', status: 'active', joinedAt: daysAgo(21) },
        { userId: 'usr-2', name: 'Platform Admin', email: 'admin@hiddentalents.app', password: 'admin123', role: 'admin', status: 'active', joinedAt: daysAgo(60) },
        { userId: 'usr-3', name: 'Omar Hassan', email: 'omar@hiddentalents.app', password: 'demo1234', role: 'student', status: 'active', joinedAt: daysAgo(14) },
        { userId: 'usr-4', name: 'Nour Adel', email: 'nour@hiddentalents.app', password: 'demo1234', role: 'student', status: 'active', joinedAt: daysAgo(9) },
        { userId: 'usr-5', name: 'Kareem Fouad', email: 'kareem@hiddentalents.app', password: 'demo1234', role: 'student', status: 'suspended', joinedAt: daysAgo(4) }
      ],
      progress: [
        { progressId: 'prg-1', userId: 'usr-1', totalPoints: 340, streak: 4, longestStreak: 6, lastActiveDate: dayKey(new Date()), completedTasks: 2, coachChat: true, resourcesOpened: 2 },
        { progressId: 'prg-2', userId: 'usr-2', totalPoints: 0, streak: 0, longestStreak: 0, lastActiveDate: '', completedTasks: 0, coachChat: false, resourcesOpened: 0 },
        { progressId: 'prg-3', userId: 'usr-3', totalPoints: 180, streak: 2, longestStreak: 4, lastActiveDate: daysAgo(1), completedTasks: 1, coachChat: true, resourcesOpened: 1 },
        { progressId: 'prg-4', userId: 'usr-4', totalPoints: 265, streak: 6, longestStreak: 6, lastActiveDate: dayKey(new Date()), completedTasks: 4, coachChat: false, resourcesOpened: 3 },
        { progressId: 'prg-5', userId: 'usr-5', totalPoints: 60, streak: 0, longestStreak: 2, lastActiveDate: daysAgo(3), completedTasks: 1, coachChat: false, resourcesOpened: 0 }
      ],
      attempts: [
        { attemptId: 'att-1', userId: 'usr-1', startDate: daysAgo(4), completedDate: daysAgo(4), status: 'completed' },
        { attemptId: 'att-2', userId: 'usr-3', startDate: daysAgo(6), completedDate: daysAgo(6), status: 'completed' },
        { attemptId: 'att-3', userId: 'usr-4', startDate: daysAgo(2), completedDate: daysAgo(2), status: 'completed' }
      ],
      evaluations: [
        { evaluationId: 'ev-1', attemptId: 'att-1', score: 73, feedback: 'You solve problems with a clear method and you explain your work well. Design decisions are where you hesitate: you notice when something feels wrong, but you reach for decoration before you reach for spacing and contrast.' },
        { evaluationId: 'ev-2', attemptId: 'att-2', score: 63, feedback: 'Your instincts on code are steady. The weak spot is choosing what to do first under time pressure, which showed up in the ordering question.' },
        { evaluationId: 'ev-3', attemptId: 'att-3', score: 80, feedback: 'A balanced profile. You read numbers carefully and write clearly; the next gain comes from design fundamentals rather than more theory.' }
      ],
      skillReports: [
        {
          reportId: 'rep-1', attemptId: 'att-1',
          resultSummary: 'Your strongest ground is Communication and Programming: you explain a decision and you can follow code until you find the broken step. Design is the clearest growth area, and Problem Solving is close behind.',
          breakdown: [
            { categoryId: 'cat-prog', score: 5, max: 6 },
            { categoryId: 'cat-design', score: 4, max: 6 },
            { categoryId: 'cat-comm', score: 5, max: 6 },
            { categoryId: 'cat-prob', score: 3, max: 6 },
            { categoryId: 'cat-data', score: 5, max: 6 }
          ]
        },
        {
          reportId: 'rep-2', attemptId: 'att-2',
          resultSummary: 'Comfortable with code and with people. Choosing a first step when everything looks urgent is the habit to build.',
          breakdown: [
            { categoryId: 'cat-prog', score: 4, max: 6 },
            { categoryId: 'cat-design', score: 3, max: 6 },
            { categoryId: 'cat-comm', score: 4, max: 6 },
            { categoryId: 'cat-prob', score: 4, max: 6 },
            { categoryId: 'cat-data', score: 4, max: 6 }
          ]
        },
        {
          reportId: 'rep-3', attemptId: 'att-3',
          resultSummary: 'Strong across the board, with programming ahead of the rest. Design is where the next level is.',
          breakdown: [
            { categoryId: 'cat-prog', score: 6, max: 6 },
            { categoryId: 'cat-design', score: 4, max: 6 },
            { categoryId: 'cat-comm', score: 5, max: 6 },
            { categoryId: 'cat-prob', score: 5, max: 6 },
            { categoryId: 'cat-data', score: 4, max: 6 }
          ]
        }
      ],
      plans: [
        { planId: 'pln-1', userId: 'usr-1', goal: 'Build confidence in front-end development and interface design', createdAt: daysAgo(20) },
        { planId: 'pln-2', userId: 'usr-3', goal: 'Get comfortable reading data before making a claim', createdAt: daysAgo(13) }
      ],
      tasks: [
        { taskId: 'tsk-1', planId: 'pln-1', userId: 'usr-1', title: 'Set up a practice folder and open your first page', isCompleted: true, day: 1, points: 10 },
        { taskId: 'tsk-2', planId: 'pln-1', userId: 'usr-1', title: 'Rebuild one card layout with flexbox, no copying', isCompleted: true, day: 1, points: 15 },
        { taskId: 'tsk-3', planId: 'pln-1', userId: 'usr-1', title: 'Sketch three states of one screen on paper', isCompleted: false, day: 2, points: 15 },
        { taskId: 'tsk-4', planId: 'pln-1', userId: 'usr-1', title: 'Write five lines on a design you like and why', isCompleted: false, day: 2, points: 10 },
        { taskId: 'tsk-5', planId: 'pln-1', userId: 'usr-1', title: 'Add visible keyboard focus styles to one form', isCompleted: false, day: 3, points: 20 },
        { taskId: 'tsk-6', planId: 'pln-1', userId: 'usr-1', title: 'Read one MDN chapter and note two new things', isCompleted: false, day: 3, points: 10 },
        { taskId: 'tsk-7', planId: 'pln-1', userId: 'usr-1', title: 'Explain your progress out loud in 60 seconds', isCompleted: false, day: 4, points: 15 },
        { taskId: 'tsk-8', planId: 'pln-2', userId: 'usr-3', title: 'Clean one messy dataset in a notebook', isCompleted: true, day: 1, points: 20 },
        { taskId: 'tsk-9', planId: 'pln-2', userId: 'usr-3', title: 'Write three honest sentences about what the data cannot show', isCompleted: false, day: 2, points: 15 }
      ],
      resources: RESOURCES,
      categories: CATEGORIES,
      challenges: CHALLENGE_SPECS.map(function (c) {
        return { challengeId: c.challengeId, title: c.title, difficulty: c.difficulty, categoryId: c.categoryId, description: c.description };
      }),
      questions: questions,
      answers: answers,
      activity: [
        { userId: 'usr-1', date: daysAgo(6), points: 10 },
        { userId: 'usr-1', date: daysAgo(5), points: 15 },
        { userId: 'usr-1', date: daysAgo(3), points: 20 },
        { userId: 'usr-1', date: daysAgo(2), points: 25 },
        { userId: 'usr-1', date: daysAgo(1), points: 15 },
        { userId: 'usr-1', date: daysAgo(0), points: 10 },
        { userId: 'usr-3', date: daysAgo(1), points: 20 },
        { userId: 'usr-4', date: daysAgo(0), points: 30 }
      ],
      reports: [
        { reportId: 'rpt-1', targetType: 'Resource', targetTitle: 'Crypto trading masterclass in 3 hours', reason: 'Spam link. Not related to any skill category and asks for a payment.', reporter: 'Nour Adel', createdAt: daysAgo(2), status: 'open' },
        { reportId: 'rpt-2', targetType: 'Coach reply', targetTitle: 'Reply promising a guaranteed job', reason: 'The coach cannot promise an outcome like that.', reporter: 'Omar Hassan', createdAt: daysAgo(1), status: 'open' },
        { reportId: 'rpt-3', targetType: 'Resource', targetTitle: 'Old CSS tricks thread', reason: 'Link is dead.', reporter: 'Yasmine Mahmoud', createdAt: daysAgo(6), status: 'resolved' }
      ]
    };
    return db;
  }

  /* ---- persistence ------------------------------------------------------- */
  var db = null;

  function load() {
    var raw = storage.get(DB_KEY);
    if (!raw) return null;
    try {
      var parsed = JSON.parse(raw);
      if (!parsed || parsed.version !== VERSION || !Array.isArray(parsed.users)) return null;
      return parsed;
    } catch (e) { return null; }
  }
  function persist() { storage.set(DB_KEY, JSON.stringify(db)); }
  function get() {
    if (!db) { db = load(); if (!db) { db = seed(); persist(); } }
    return db;
  }

  /* ---- session ----------------------------------------------------------- */
  function sessionId() { return storage.get(SESSION_KEY); }
  function setSession(userId) { storage.set(SESSION_KEY, userId); }
  function clearSession() { storage.remove(SESSION_KEY); }
  function currentUser() {
    var id = sessionId();
    if (!id) return null;
    var u = get().users.find(function (x) { return x.userId === id; });
    if (!u || u.status === 'suspended') return null;
    return u;
  }

  /* ---- lookups ----------------------------------------------------------- */
  function by(list, key, value) {
    for (var i = 0; i < list.length; i++) if (list[i][key] === value) return list[i];
    return null;
  }
  function categories() { return get().categories; }
  function categoryName(id) { var c = by(get().categories, 'categoryId', id); return c ? c.name : 'General'; }
  function resources() { return get().resources.slice(); }
  function challenges() { return get().challenges.slice(); }
  function answersFor(questionId) {
    return get().answers.filter(function (a) { return a.questionId === questionId; });
  }
  function progressFor(userId) {
    var p = get().progress.find(function (x) { return x.userId === userId; });
    if (!p) {
      p = { progressId: uid('prg'), userId: userId, totalPoints: 0, streak: 0, longestStreak: 0, lastActiveDate: '', completedTasks: 0, coachChat: false, resourcesOpened: 0 };
      get().progress.push(p); persist();
    }
    return p;
  }
  function tasksFor(userId) { return get().tasks.filter(function (t) { return t.userId === userId; }); }
  function plansFor(userId) { return get().plans.filter(function (p) { return p.userId === userId; }); }
  function attemptsFor(userId) {
    return get().attempts.filter(function (a) { return a.userId === userId; })
      .sort(function (a, b) { return (b.startDate || '').localeCompare(a.startDate || ''); });
  }
  function evaluationFor(attemptId) { return get().evaluations.find(function (e) { return e.attemptId === attemptId; }) || null; }
  function reportFor(attemptId) { return get().skillReports.find(function (r) { return r.attemptId === attemptId; }) || null; }
  function latestResult(userId) {
    var list = attemptsFor(userId).filter(function (a) { return a.status === 'completed'; });
    for (var i = 0; i < list.length; i++) {
      var ev = evaluationFor(list[i].attemptId);
      if (ev) return { attempt: list[i], evaluation: ev, skillReport: reportFor(list[i].attemptId) };
    }
    return null;
  }
  function assessmentQuestions() {
    var cats = get().categories;
    var order = {};
    cats.forEach(function (c, i) { order[c.categoryId] = i; });
    return get().questions.slice().sort(function (a, b) {
      var ca = order[a.categoryId] || 0, cb = order[b.categoryId] || 0;
      if (ca !== cb) return ca - cb;
      return a.order - b.order;
    });
  }

  /* ---- auth -------------------------------------------------------------- */
  function login(email, password) {
    var u = get().users.find(function (x) { return x.email.toLowerCase() === String(email || '').trim().toLowerCase(); });
    if (!u) return { ok: false, error: 'No account uses that email address.' };
    if (u.password !== password) return { ok: false, error: 'That password does not match this account.' };
    if (u.status === 'suspended') return { ok: false, error: 'This account is suspended. Ask the platform admin to restore it.' };
    setSession(u.userId);
    return { ok: true, user: u };
  }

  function register(data) {
    var email = String(data.email || '').trim().toLowerCase();
    var name = String(data.name || '').trim();
    if (!name) return { ok: false, field: 'name', error: 'Add your name.' };
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return { ok: false, field: 'email', error: 'That does not look like an email address.' };
    if (get().users.some(function (x) { return x.email.toLowerCase() === email; })) return { ok: false, field: 'email', error: 'An account already uses this email. Try signing in.' };
    if (String(data.password || '').length < 8) return { ok: false, field: 'password', error: 'Use at least 8 characters.' };
    var user = { userId: uid('usr'), name: name, email: email, password: data.password, role: 'student', status: 'active', joinedAt: dayKey(new Date()) };
    get().users.push(user);
    progressFor(user.userId);
    get().plans.push({ planId: uid('pln'), userId: user.userId, goal: 'Find the skill I should build first', createdAt: dayKey(new Date()) });
    var plan = get().plans[get().plans.length - 1];
    ['Take the talent assessment to see your starting point', 'Pick one resource from the list and read it today', 'Add your first daily task and finish it'].forEach(function (title, i) {
      get().tasks.push({ taskId: uid('tsk'), planId: plan.planId, userId: user.userId, title: title, isCompleted: false, day: 1, points: 10 + i * 5 });
    });
    persist();
    setSession(user.userId);
    return { ok: true, user: user };
  }

  function logout() { clearSession(); }

  function updateUser(userId, patch) {
    var u = by(get().users, 'userId', userId);
    if (!u) return { ok: false, error: 'Account not found.' };
    if (patch.email) {
      var email = String(patch.email).trim().toLowerCase();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return { ok: false, field: 'email', error: 'That does not look like an email address.' };
      if (get().users.some(function (x) { return x.email.toLowerCase() === email && x.userId !== userId; })) return { ok: false, field: 'email', error: 'Another account already uses this email.' };
      u.email = email;
    }
    if (typeof patch.name === 'string' && patch.name.trim()) u.name = patch.name.trim();
    persist();
    return { ok: true, user: u };
  }

  function changePassword(userId, currentPassword, nextPassword) {
    var u = by(get().users, 'userId', userId);
    if (!u) return { ok: false, error: 'Account not found.' };
    if (u.password !== currentPassword) return { ok: false, field: 'current', error: 'Your current password does not match.' };
    if (String(nextPassword || '').length < 8) return { ok: false, field: 'next', error: 'Use at least 8 characters.' };
    u.password = nextPassword;
    persist();
    return { ok: true };
  }

  /* ---- points, streak, activity ------------------------------------------ */
  function addActivity(userId, points) {
    var today = dayKey(new Date());
    var row = get().activity.find(function (a) { return a.userId === userId && a.date === today; });
    if (row) row.points += points;
    else get().activity.push({ userId: userId, date: today, points: points });
  }

  function touchStreak(userId) {
    var p = progressFor(userId);
    var today = dayKey(new Date());
    if (p.lastActiveDate === today) return p;
    p.streak = (p.lastActiveDate === daysAgo(1)) ? p.streak + 1 : 1;
    p.lastActiveDate = today;
    if (p.streak > p.longestStreak) p.longestStreak = p.streak;
    return p;
  }

  function awardPoints(userId, points) {
    var p = progressFor(userId);
    p.totalPoints = Math.max(0, p.totalPoints + points);
    if (points > 0) { touchStreak(userId); addActivity(userId, points); }
    persist();
    return p;
  }

  /* ---- tasks ------------------------------------------------------------- */
  function toggleTask(taskId) {
    var t = by(get().tasks, 'taskId', taskId);
    if (!t) return null;
    t.isCompleted = !t.isCompleted;
    var p = progressFor(t.userId);
    var delta = t.isCompleted ? (t.points || 10) : -(t.points || 10);
    p.totalPoints = Math.max(0, p.totalPoints + delta);
    p.completedTasks = tasksFor(t.userId).filter(function (x) { return x.isCompleted; }).length;
    if (t.isCompleted) { touchStreak(t.userId); addActivity(t.userId, delta); }
    persist();
    return { task: t, delta: delta, progress: p };
  }

  function addTask(userId, title, points) {
    var plan = plansFor(userId)[0];
    var t = {
      taskId: uid('tsk'),
      planId: plan ? plan.planId : uid('pln'),
      userId: userId,
      title: String(title || '').trim(),
      isCompleted: false,
      day: 1,
      points: points || 10
    };
    if (!t.title) return null;
    get().tasks.push(t);
    persist();
    return t;
  }

  function deleteTask(taskId) {
    var t = by(get().tasks, 'taskId', taskId);
    if (!t) return false;
    get().tasks = get().tasks.filter(function (x) { return x.taskId !== taskId; });
    var p = progressFor(t.userId);
    p.completedTasks = tasksFor(t.userId).filter(function (x) { return x.isCompleted; }).length;
    persist();
    return true;
  }

  function setGoal(userId, goal) {
    var plan = plansFor(userId)[0];
    if (!plan) {
      plan = { planId: uid('pln'), userId: userId, goal: goal, createdAt: dayKey(new Date()) };
      get().plans.push(plan);
    } else {
      plan.goal = String(goal || '').trim();
    }
    persist();
    return plan;
  }

  /* ---- assessment -------------------------------------------------------- */
  function completeAssessment(userId, chosenByQuestionId) {
    var questions = assessmentQuestions();
    var total = 0;
    var max = 0;
    var perCategory = {};
    questions.forEach(function (q) {
      var options = answersFor(q.questionId);
      var best = options.reduce(function (m, a) { return Math.max(m, a.points); }, 0);
      max += best;
      var chosen = by(options, 'answerId', chosenByQuestionId[q.questionId]);
      var points = chosen ? chosen.points : 0;
      total += points;
      perCategory[q.categoryId] = (perCategory[q.categoryId] || 0) + points;
    });

    var score = max ? Math.round((total / max) * 100) : 0;

    var ranked = get().categories.map(function (c) {
      var got = perCategory[c.categoryId] || 0;
      var cap = questions.filter(function (q) { return q.categoryId === c.categoryId; })
        .reduce(function (s, q) { return s + answersFor(q.questionId).reduce(function (m, a) { return Math.max(m, a.points); }, 0); }, 0) || 6;
      return { categoryId: c.categoryId, name: c.name, score: got, max: cap, pct: Math.round((got / cap) * 100) };
    }).sort(function (a, b) { return b.pct - a.pct; });

    var top = ranked[0];
    var second = ranked[1];
    var bottom = ranked[ranked.length - 1];

    var feedback;
    if (score >= 85) {
      feedback = 'A strong, balanced result. You read a problem before you act, and you can explain the choice afterwards. Keep the habit and push into the areas you find least comfortable, because that is where the remaining points are.';
    } else if (score >= 70) {
      feedback = 'A solid result with clear strengths. Your method is sound; the gap is in the details you skip when you feel confident. Slow down on the question type you found hardest and the score follows.';
    } else if (score >= 55) {
      feedback = 'A fair starting point. You know more than the score suggests, but you are guessing on the questions that need a method rather than a memory. Work through the plan below one task at a time.';
    } else {
      feedback = 'An honest starting point, and that is useful. Nothing here says you cannot do this; it says the basics have not been practised yet. Start with the two tasks in your plan for today, not the whole list.';
    }

    var resultSummary = 'Your strongest ground is ' + top.name + ' (' + top.pct + '%) and ' + second.name + ' (' + second.pct + '%). ' +
      bottom.name + ' is the clearest growth area at ' + bottom.pct + '%, and it is the one to work on next.';

    var attemptId = uid('att');
    var attempt = { attemptId: attemptId, userId: userId, startDate: dayKey(new Date()), completedDate: dayKey(new Date()), status: 'completed' };
    get().attempts.push(attempt);
    get().evaluations.push({ evaluationId: uid('ev'), attemptId: attemptId, score: score, feedback: feedback });
    get().skillReports.push({
      reportId: uid('rep'),
      attemptId: attemptId,
      resultSummary: resultSummary,
      breakdown: ranked.map(function (r) { return { categoryId: r.categoryId, score: r.score, max: r.max }; })
    });
    var p = awardPoints(userId, Math.max(5, Math.round(score / 2)));
    persist();
    return { attemptId: attemptId, score: score, points: Math.max(5, Math.round(score / 2)), totalPoints: p.totalPoints };
  }

  /* ---- badges ------------------------------------------------------------ */
  var BADGE_DEFS = [
    { id: 'first-task', name: 'First step', description: 'Complete your first daily task', icon: 'check' },
    { id: 'assessment', name: 'Self-aware', description: 'Finish the talent assessment', icon: 'compass' },
    { id: 'streak-3', name: 'Three in a row', description: 'Keep a 3-day streak', icon: 'flame' },
    { id: 'streak-7', name: 'Full week', description: 'Keep a 7-day streak', icon: 'flame' },
    { id: 'points-250', name: '250 points', description: 'Earn 250 points in total', icon: 'star' },
    { id: 'coach', name: 'Asked the coach', description: 'Have a conversation with the AI coach', icon: 'chat' },
    { id: 'reader', name: 'Resource reader', description: 'Open three learning resources', icon: 'book' },
    { id: 'all-tasks', name: 'Plan cleared', description: 'Complete every task in your plan', icon: 'trophy' }
  ];

  function badges(userId) {
    var p = progressFor(userId);
    var tasks = tasksFor(userId);
    var earnedMap = {
      'first-task': tasks.some(function (t) { return t.isCompleted; }),
      'assessment': attemptsFor(userId).some(function (a) { return a.status === 'completed'; }),
      'streak-3': p.streak >= 3,
      'streak-7': p.streak >= 7,
      'points-250': p.totalPoints >= 250,
      'coach': !!p.coachChat,
      'reader': (p.resourcesOpened || 0) >= 3,
      'all-tasks': tasks.length > 0 && tasks.every(function (t) { return t.isCompleted; })
    };
    return BADGE_DEFS.map(function (b) {
      return { id: b.id, name: b.name, description: b.description, icon: b.icon, earned: !!earnedMap[b.id] };
    });
  }

  function weekActivity(userId) {
    var out = [];
    for (var i = 6; i >= 0; i--) {
      var date = daysAgo(i);
      var row = get().activity.find(function (a) { return a.userId === userId && a.date === date; });
      out.push({ date: date, points: row ? row.points : 0 });
    }
    return out;
  }

  function markCoachChat(userId) { var p = progressFor(userId); p.coachChat = true; persist(); }
  function markResourceOpened(userId, resourceId) {
    var p = progressFor(userId);
    p.resourcesOpened = (p.resourcesOpened || 0) + 1;
    persist();
  }

  /* ---- admin ------------------------------------------------------------- */
  function adminStats() {
    var d = get();
    var completed = d.attempts.filter(function (a) { return a.status === 'completed'; });
    var scores = completed.map(function (a) { var e = evaluationFor(a.attemptId); return e ? e.score : 0; });
    var avg = scores.length ? Math.round(scores.reduce(function (s, x) { return s + x; }, 0) / scores.length) : 0;
    return {
      users: d.users.length,
      students: d.users.filter(function (u) { return u.role === 'student'; }).length,
      suspended: d.users.filter(function (u) { return u.status === 'suspended'; }).length,
      attempts: completed.length,
      avgScore: avg,
      tasksDone: d.tasks.filter(function (t) { return t.isCompleted; }).length,
      resources: d.resources.length,
      openReports: d.reports.filter(function (r) { return r.status === 'open'; }).length
    };
  }

  function recentAttempts(limit) {
    return get().attempts.slice()
      .sort(function (a, b) { return (b.startDate || '').localeCompare(a.startDate || ''); })
      .slice(0, limit || 6)
      .map(function (a) {
        var u = by(get().users, 'userId', a.userId);
        var e = evaluationFor(a.attemptId);
        return { attempt: a, userName: u ? u.name : 'Deleted user', score: e ? e.score : null };
      });
  }

  function setUserStatus(userId, status) {
    var u = by(get().users, 'userId', userId);
    if (!u) return false;
    if (u.role === 'admin') return false;
    u.status = status;
    persist();
    return true;
  }

  function deleteUser(userId) {
    var u = by(get().users, 'userId', userId);
    if (!u || u.role === 'admin') return false;
    var d = get();
    d.users = d.users.filter(function (x) { return x.userId !== userId; });
    d.progress = d.progress.filter(function (x) { return x.userId !== userId; });
    d.tasks = d.tasks.filter(function (x) { return x.userId !== userId; });
    d.plans = d.plans.filter(function (x) { return x.userId !== userId; });
    var attemptIds = d.attempts.filter(function (a) { return a.userId === userId; }).map(function (a) { return a.attemptId; });
    d.attempts = d.attempts.filter(function (a) { return a.userId !== userId; });
    d.evaluations = d.evaluations.filter(function (e) { return attemptIds.indexOf(e.attemptId) === -1; });
    d.skillReports = d.skillReports.filter(function (r) { return attemptIds.indexOf(r.attemptId) === -1; });
    if (sessionId() === userId) clearSession();
    persist();
    return true;
  }

  function addResource(data) {
    var title = String(data.title || '').trim();
    var url = String(data.url || '').trim();
    if (!title) return { ok: false, error: 'Give the resource a title.' };
    if (!/^https?:\/\/.+\..+/.test(url)) return { ok: false, error: 'The link needs to start with http:// or https://' };
    var r = {
      resourceId: uid('res'), title: title, url: url,
      categoryId: data.categoryId || get().categories[0].categoryId,
      type: data.type || 'Link', minutes: Number(data.minutes) || 0,
      summary: String(data.summary || '').trim() || 'Added by the platform admin.'
    };
    get().resources.push(r);
    persist();
    return { ok: true, resource: r };
  }

  function deleteResource(resourceId) {
    var d = get();
    var before = d.resources.length;
    d.resources = d.resources.filter(function (r) { return r.resourceId !== resourceId; });
    persist();
    return d.resources.length < before;
  }

  function addChallenge(data) {
    var title = String(data.title || '').trim();
    if (!title) return { ok: false, error: 'Give the challenge a title.' };
    var c = {
      challengeId: uid('chl'), title: title,
      difficulty: data.difficulty || 'Easy',
      categoryId: data.categoryId || get().categories[0].categoryId,
      description: String(data.description || '').trim() || 'Added by the platform admin.'
    };
    get().challenges.push(c);
    persist();
    return { ok: true, challenge: c };
  }

  function deleteChallenge(challengeId) {
    var d = get();
    var qIds = d.questions.filter(function (q) { return q.challengeId === challengeId; }).map(function (q) { return q.questionId; });
    d.challenges = d.challenges.filter(function (c) { return c.challengeId !== challengeId; });
    d.questions = d.questions.filter(function (q) { return q.challengeId !== challengeId; });
    d.answers = d.answers.filter(function (a) { return qIds.indexOf(a.questionId) === -1; });
    persist();
    return true;
  }

  function reports() { return get().reports.slice().sort(function (a, b) { return (b.createdAt || '').localeCompare(a.createdAt || ''); }); }
  function resolveReport(reportId, status) {
    var r = by(get().reports, 'reportId', reportId);
    if (!r) return false;
    r.status = status || 'resolved';
    persist();
    return true;
  }

  function users() { return get().users.slice(); }

  function reset() {
    db = seed();
    persist();
    var id = sessionId();
    if (id && !by(db.users, 'userId', id)) clearSession();
  }

  global.HT = {
    VERSION: VERSION,
    storageOk: function () { return storageOk; },
    db: get,
    persist: persist,
    reset: reset,
    session: { get: sessionId, set: setSession, clear: clearSession },
    currentUser: currentUser,
    login: login,
    register: register,
    logout: logout,
    updateUser: updateUser,
    changePassword: changePassword,
    users: users,
    categories: categories,
    categoryName: categoryName,
    resources: resources,
    challenges: challenges,
    questions: function () { return get().questions.slice(); },
    answersFor: answersFor,
    assessmentQuestions: assessmentQuestions,
    progressFor: progressFor,
    tasksFor: tasksFor,
    plansFor: plansFor,
    attemptsFor: attemptsFor,
    evaluationFor: evaluationFor,
    reportFor: reportFor,
    latestResult: latestResult,
    toggleTask: toggleTask,
    addTask: addTask,
    deleteTask: deleteTask,
    setGoal: setGoal,
    completeAssessment: completeAssessment,
    awardPoints: awardPoints,
    touchStreak: touchStreak,
    badges: badges,
    weekActivity: weekActivity,
    markCoachChat: markCoachChat,
    markResourceOpened: markResourceOpened,
    adminStats: adminStats,
    recentAttempts: recentAttempts,
    setUserStatus: setUserStatus,
    deleteUser: deleteUser,
    addResource: addResource,
    deleteResource: deleteResource,
    addChallenge: addChallenge,
    deleteChallenge: deleteChallenge,
    reports: reports,
    resolveReport: resolveReport,
    dayKey: dayKey,
    daysAgo: daysAgo,
    uid: uid
  };
})(window);
