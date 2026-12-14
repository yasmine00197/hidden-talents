# Hidden Talents

A small learning platform built as the Web Development project: take a talent
assessment, read the result, follow a plan, finish one task a day, and ask a
coach for help.

Plain HTML, CSS and JavaScript. No frameworks, no build step, no server.

## Open it

1. Unzip the folder.
2. Double-click `index.html`.

That is all. It works offline, straight from the file system. Everything the
site stores lives in your browser's `localStorage`, so the pages share data with
each other and survive a refresh.

If you prefer a local server, `python3 -m http.server` inside the folder works
the same way.

## Demo accounts

| Role | Email | Password |
| --- | --- | --- |
| Student | `yasmine@hiddentalents.app` | `demo1234` |
| Admin | `admin@hiddentalents.app` | `admin123` |

The sign-in page has a button for each one, so you do not have to type them.
Three more student accounts are seeded so the admin tables are not empty.

**Reset demo data** sits in the footer of every page and in the admin dashboard.
It puts every account, task, attempt and report back to the starting state.

## Accounts and the admin entry

Registering is real. `register.html` checks the name, the email format and the
password length, refuses an email that already has an account, saves the new
account with its password and a starter plan, opens the session and takes you
straight into the assessment. Signing out and back in later works, and the
session survives a reload because it lives in `localStorage` beside the data.
Every protected page sends a visitor to the sign-in form and brings them back to
the page they asked for once they are in.

The admin side has its own way in: the sign-in page links to the dashboard under
"Platform admin?", and the footer of every page carries the same link.
`admin.html` opens with one click on **Enter as platform admin**, which signs in
on the seeded admin account, or with the email and password typed by hand. A
student account cannot open the dashboard: the page checks the role on the
session, shows the sign-in card and renders nothing else.

## Pages

| File | Use case it implements |
| --- | --- |
| `index.html` | Landing page, signed-in snapshot, and the section that maps the site to the use case and class diagrams |
| `register.html` | Register |
| `login.html` | Log in |
| `profile.html` | Manage profile, change password |
| `assessment.html` | Take the talent assessment, one question at a time |
| `result.html` | Talent result: score, feedback, skill report with per-category bars |
| `plan.html` | Learning plan: goal and tasks by day |
| `tasks.html` | Daily tasks with completion checkboxes |
| `resources.html` | Learning resources, filtered by category |
| `coach.html` | Chat with the AI coach |
| `progress.html` | Points, streak, seven-day chart, badges, attempt history |
| `admin.html` | Admin dashboard: users, learning content, platform monitoring, reported content |

## Data

Everything is seeded on first load, so every page has content immediately. The
entities follow the class diagram, and the field names are kept exactly:

`User` (userId, name, email), `Progress` (progressId, totalPoints),
`AssessmentAttempt` (attemptId, startDate, status), `Evaluation` (evaluationId,
score, feedback), `SkillReport` (reportId, resultSummary), `LearningPlan`
(planId, goal), `LearningTask` (taskId, title, isCompleted), `Resource`
(resourceId, title, url), `SkillCategory` (categoryId, name), `Challenge`
(challengeId, title, difficulty), `Question` (questionId, questionText),
`Answer` (answerId, answerText).

A few extra fields were needed to make the site work, and they are listed on the
landing page next to each class:

- `User` also carries `password`, `role` and `status` (login, admin access,
  suspend/restore).
- `Progress` carries `streak`, `longestStreak` and `lastActiveDate`.
- `AssessmentAttempt` carries `completedDate`.
- `SkillReport` carries `breakdown`, the per-category scores behind the bars.
- `LearningTask` carries `day` and `points`.
- `Answer` carries `points` and `questionId`.
- `Resource`, `Challenge` and `Question` carry the ids that link them to their
  category, challenge and question.

Relationships follow the diagram: `SkillCategory` aggregates `Challenge`,
`LearningPlan` is composed of `LearningTask`, the rest are associations.

## Files

```
index.html  register.html  login.html  profile.html  assessment.html
result.html  plan.html  tasks.html  resources.html  coach.html
progress.html  admin.html  favicon.svg  style.css  README.md
store.js     data layer: seed, localStorage, scoring, badges, admin actions
ui.js        header, footer, icons, floral artwork, guards, toasts
index.js register.js login.js profile.js assessment.js result.js plan.js
tasks.js resources.js coach.js progress.js admin.js   one script per page
```

## Things worth knowing

- The result page opens with the score as a ring that fills and a number that
  counts up to it, then settles on the band under it. It is drawn with SVG and
  `requestAnimationFrame`, and with "reduce motion" turned on it shows the final
  score at once.
- The coach is scripted in the browser. It reads your plan, tasks, streak and
  last result, and picks a reply from a small set. There is no model behind it
  and no network request anywhere in the site.
- Passwords are stored in plain text in `localStorage`. That is fine for a
  classroom demo and wrong for anything real.
- Scores: ten questions, up to three points each, so the maximum is 30. The
  score is that total as a percentage.
- Points come from finishing tasks (10 to 20 each) and finishing an assessment
  (half your score). A day counts toward the streak when at least one task is
  finished that day.
- The decorations are inline SVG line art, drawn in `js/ui.js`, so the site needs
  no image files and no internet connection.
- Tested in Chrome at 1440, 1024, 900 and 390 pixels wide, with no console
  errors and no horizontal scrolling.
