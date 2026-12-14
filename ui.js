/* ==========================================================================
   Hidden Talents — ui.js
   Shared chrome (header, footer, nav), the floral line-art sprite, the icon
   set, guards, toasts and small formatting helpers. Plain JavaScript.
   ========================================================================== */
(function (global) {
  'use strict';

  var HT = global.HT;

  /* ---- icons ------------------------------------------------------------- */
  var ICONS = {
    home: '<path d="M3 10.7 12 3.4l9 7.3V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
    compass: '<circle cx="12" cy="12" r="9"/><path d="M15.6 8.4 13.4 13.4 8.4 15.6l2.2-5z"/>',
    target: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.6"/><circle cx="12" cy="12" r="1"/>',
    check: '<path d="M4.5 12.5 9.5 17.5 19.5 6.5"/>',
    checkCircle: '<circle cx="12" cy="12" r="9"/><path d="M8 12.3 11 15.2 16.2 9.4"/>',
    star: '<path d="M12 3.6l2.6 5.4 5.9.8-4.3 4.1 1.1 5.9L12 16.9l-5.3 2.9 1.1-5.9L3.5 9.8l5.9-.8z"/>',
    flame: '<path d="M12 3c3 4.2 5.4 6.3 5.4 9.4A5.4 5.4 0 0 1 12 18a5.4 5.4 0 0 1-5.4-5.6c0-1.6.6-2.7 1.6-3.9.5 1.7 1.3 2.5 2.1 2.6.6-2.9.2-5.2 1.7-8.1z"/>',
    book: '<path d="M4 5.6A2.6 2.6 0 0 1 6.6 3H20v14.6H6.6A2.6 2.6 0 0 0 4 20.2z"/><path d="M4 17.6h16"/>',
    chat: '<path d="M20.5 12.2c0 3.9-3.8 7-8.5 7-1 0-2-.1-2.9-.4L4 20.5l1.3-3.6A6.6 6.6 0 0 1 3.5 12.2c0-3.9 3.8-7 8.5-7s8.5 3.1 8.5 7z"/>',
    trophy: '<path d="M8 4h8v5.5a4 4 0 0 1-8 0z"/><path d="M8 5.5H5.2A2.2 2.2 0 0 0 5.2 10H8"/><path d="M16 5.5h2.8A2.2 2.2 0 0 1 18.8 10H16"/><path d="M12 13.5V17"/><path d="M8.5 20.5h7"/><path d="M10 17h4l.6 3.5h-5.2z"/>',
    user: '<circle cx="12" cy="8.2" r="3.9"/><path d="M4.8 20.4a7.4 7.4 0 0 1 14.4 0"/>',
    users: '<circle cx="9.2" cy="8.6" r="3.4"/><path d="M2.8 20a6.6 6.6 0 0 1 12.8 0"/><path d="M16.4 5.6a3.4 3.4 0 0 1 0 6.6"/><path d="M17.6 14.4a6.6 6.6 0 0 1 3.6 5.6"/>',
    lock: '<rect x="4.6" y="10.4" width="14.8" height="10" rx="2.4"/><path d="M8.4 10.4V7.6a3.6 3.6 0 0 1 7.2 0v2.8"/>',
    mail: '<rect x="3" y="5.4" width="18" height="13.2" rx="2.4"/><path d="m3.8 7 8.2 6 8.2-6"/>',
    chart: '<path d="M4 20V4"/><path d="M4 20h16"/><rect x="7.4" y="12" width="3" height="5"/><rect x="12.6" y="8.4" width="3" height="8.6"/><rect x="17.4" y="14.4" width="3" height="2.6"/>',
    grid: '<rect x="3.6" y="3.6" width="7" height="7" rx="1.6"/><rect x="13.4" y="3.6" width="7" height="7" rx="1.6"/><rect x="3.6" y="13.4" width="7" height="7" rx="1.6"/><rect x="13.4" y="13.4" width="7" height="7" rx="1.6"/>',
    sliders: '<path d="M4 8h9"/><path d="M17 8h3"/><circle cx="15" cy="8" r="2.2"/><path d="M4 16h3"/><path d="M11 16h9"/><circle cx="9" cy="16" r="2.2"/>',
    trash: '<path d="M4.5 7h15"/><path d="M9.5 7V4.6h5V7"/><path d="M6.6 7l.8 12.2a1.6 1.6 0 0 0 1.6 1.5h6a1.6 1.6 0 0 0 1.6-1.5L17.4 7"/><path d="M10.4 10.8v6"/><path d="M13.6 10.8v6"/>',
    search: '<circle cx="10.8" cy="10.8" r="6.4"/><path d="m15.6 15.6 4.4 4.4"/>',
    external: '<path d="M14 4.5h5.5V10"/><path d="M19.5 4.5 11 13"/><path d="M18 14v5a1.5 1.5 0 0 1-1.5 1.5H5A1.5 1.5 0 0 1 3.5 19V7.5A1.5 1.5 0 0 1 5 6h5"/>',
    alert: '<path d="M12 4.2 21 19.4H3z"/><path d="M12 9.6v4.2"/><circle cx="12" cy="16.6" r=".9" fill="currentColor" stroke="none"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5.6"/><circle cx="12" cy="7.9" r=".95" fill="currentColor" stroke="none"/>',
    refresh: '<path d="M20 12a8 8 0 1 1-2.6-5.9"/><path d="M20 4v4.4h-4.4"/>',
    plus: '<path d="M12 5v14"/><path d="M5 12h14"/>',
    arrowRight: '<path d="M4.5 12h14"/><path d="m12.6 6.2 5.9 5.8-5.9 5.8"/>',
    menu: '<path d="M4 7h16"/><path d="M4 12h16"/><path d="M4 17h16"/>',
    close: '<path d="M6 6l12 12"/><path d="M18 6 6 18"/>',
    sparkle: '<path d="M12 3.5v5.2"/><path d="M12 15.3v5.2"/><path d="M3.5 12h5.2"/><path d="M15.3 12h5.2"/><path d="M6.4 6.4 8 8"/><path d="M16 16l1.6 1.6"/><path d="M17.6 6.4 16 8"/><path d="M8 16l-1.6 1.6"/>',
    calendar: '<rect x="3.6" y="5.2" width="16.8" height="15.2" rx="2.4"/><path d="M3.6 10h16.8"/><path d="M8.4 3.4v3.4"/><path d="M15.6 3.4v3.4"/>',
    flag: '<path d="M6 21V4"/><path d="M6 4.8h10.6l-1.8 4 1.8 4H6z"/>',
    logout: '<path d="M14.5 8V5.6a1.6 1.6 0 0 0-1.6-1.6H6.1A1.6 1.6 0 0 0 4.5 5.6v12.8a1.6 1.6 0 0 0 1.6 1.6h6.8a1.6 1.6 0 0 0 1.6-1.6V16"/><path d="M9.6 12h10.4"/><path d="m16.6 8.4 3.6 3.6-3.6 3.6"/>',
    leaf: '<path d="M5 19c0-7 4.6-13 14-14 .6 8.6-4.4 14-11 14"/><path d="M5 19c2.4-3.4 5-6 9-8"/>',
    play: '<path d="M8 5.6 18.4 12 8 18.4z"/>',
    download: '<path d="M12 4v11"/><path d="m7.4 10.8 4.6 4.6 4.6-4.6"/><path d="M4.6 19.4h14.8"/>',
    eye: '<path d="M2.6 12S6 5.8 12 5.8 21.4 12 21.4 12 18 18.2 12 18.2 2.6 12 2.6 12z"/><circle cx="12" cy="12" r="2.9"/>',
    clock: '<circle cx="12" cy="12" r="8.6"/><path d="M12 7.4V12l3.2 2"/>',
    ban: '<circle cx="12" cy="12" r="8.6"/><path d="m6.4 6.4 11.2 11.2"/>',
    restore: '<path d="M4 12a8 8 0 1 0 2.6-5.9"/><path d="M4 4v4.4h4.4"/>'
  };

  function icon(name, extraClass) {
    var body = ICONS[name] || ICONS.sparkle;
    return '<svg class="' + (extraClass || '') + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" ' +
      'stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' + body + '</svg>';
  }

  /* ---- floral sprite ----------------------------------------------------- */
  var BLOOM = '<g><circle r="2.9"/><ellipse cx="0" cy="-8.4" rx="4.7" ry="7.4"/>' +
    '<ellipse cx="0" cy="-8.4" rx="4.7" ry="7.4" transform="rotate(72)"/>' +
    '<ellipse cx="0" cy="-8.4" rx="4.7" ry="7.4" transform="rotate(144)"/>' +
    '<ellipse cx="0" cy="-8.4" rx="4.7" ry="7.4" transform="rotate(216)"/>' +
    '<ellipse cx="0" cy="-8.4" rx="4.7" ry="7.4" transform="rotate(288)"/></g>';

  var SPRITE =
    '<svg width="0" height="0" style="position:absolute;overflow:hidden" aria-hidden="true" focusable="false">' +
    '<defs>' +
    /* single five petal bloom, 40 x 40 */
    '<symbol id="ht-bloom" viewBox="0 0 40 40">' +
    '<g fill="none" stroke="currentColor" stroke-width="1.15" stroke-linejoin="round" transform="translate(20,20)">' + BLOOM + '</g></symbol>' +

    /* a leaf, 24 x 34 */
    '<symbol id="ht-leaf" viewBox="0 0 24 34">' +
    '<path d="M12 33V9" fill="none" stroke="currentColor" stroke-width="1.1" stroke-linecap="round"/>' +
    '<path d="M12 9C4.6 8.4 1 14 2.6 20.4 6.6 20 11 16.4 12 9z" fill="none" stroke="currentColor" stroke-width="1.1" stroke-linejoin="round"/>' +
    '<path d="M12 15.4c3-2.4 7.2-2.6 9.4.4-2.6 2.8-7 3.2-9.4-.4z" fill="none" stroke="currentColor" stroke-width="1.1" stroke-linejoin="round"/>' +
    '</symbol>' +

    /* leafy sprig, 44 x 66 */
    '<symbol id="ht-sprig" viewBox="0 0 44 66">' +
    '<g fill="none" stroke="currentColor" stroke-width="1.1" stroke-linecap="round" stroke-linejoin="round">' +
    '<path d="M22 64C22 46 17 26 9 8"/>' +
    '<path d="M21 52c-7-1-11.6-6-12.4-12.4 6.6.4 11.4 5 12.4 12.4z"/>' +
    '<path d="M19.6 38c6.6-1.6 11-6.4 11.4-12.6-6.4 1-10.6 5.6-11.4 12.6z"/>' +
    '<path d="M15.6 25.6c-6-2-9.6-7-9.6-13 5.8 1 9.4 5.6 9.6 13z"/>' +
    '<path d="M13 15.4c4.6-2.6 7.2-7 7-12.4-4.8 1.4-7.4 5.6-7 12.4z"/>' +
    '</g></symbol>' +

    /* corner rose arrangement, 260 x 260, anchored top right */
    '<symbol id="ht-rose" viewBox="0 0 260 260">' +
    '<g fill="none" stroke="currentColor" stroke-width="1.05" stroke-linecap="round" stroke-linejoin="round">' +
    '<path d="M258 6C228 44 198 74 166 100"/>' +
    '<path d="M232 30c-15-2.6-25.6-11.4-28-24.6 14 2.2 24.6 11 28 24.6z"/>' +
    '<path d="M214 50c2.4-14.6 11.6-25 25-27.6-2 14.6-11 25-25 27.6z"/>' +
    '<path d="M192 72c-13.4-3.6-22.4-12.4-24-25.6 13.4 2.6 22 11.4 24 25.6z"/>' +
    '<g transform="translate(146,120) scale(2.35)">' + BLOOM + '</g>' +
    '<g transform="translate(236,140) scale(1.15)">' + BLOOM + '</g>' +
    '<g transform="translate(118,52) scale(0.9)">' + BLOOM + '</g>' +
    '<g transform="translate(206,196) scale(0.7)">' + BLOOM + '</g>' +
    '<circle cx="252" cy="186" r="1.7"/><circle cx="240" cy="204" r="1.2"/>' +
    '<circle cx="98" cy="152" r="1.5"/><circle cx="86" cy="132" r="1.1"/>' +
    '<circle cx="168" cy="36" r="1.4"/><circle cx="176" cy="22" r="1"/>' +
    '</g></symbol>' +

    /* small cluster for empty states, 200 x 120 */
    '<symbol id="ht-cluster" viewBox="0 0 200 120">' +
    '<g fill="none" stroke="currentColor" stroke-width="1.1" stroke-linecap="round" stroke-linejoin="round">' +
    '<path d="M20 104C58 96 96 74 118 44"/>' +
    '<path d="M46 96c-9-6-13-16-11-26 10 5 15 14 11 26z"/>' +
    '<path d="M74 84c-1-11 4-20 13-25 2 11-3 20-13 25z"/>' +
    '<g transform="translate(128,34) scale(1.5)">' + BLOOM + '</g>' +
    '<g transform="translate(166,68) scale(0.95)">' + BLOOM + '</g>' +
    '<g transform="translate(96,20) scale(0.72)">' + BLOOM + '</g>' +
    '<circle cx="182" cy="34" r="1.6"/><circle cx="188" cy="50" r="1.1"/><circle cx="150" cy="96" r="1.3"/>' +
    '</g></symbol>' +

    /* divider motif, 120 x 26 */
    '<symbol id="ht-divider" viewBox="0 0 120 26">' +
    '<g fill="none" stroke="currentColor" stroke-width="1.1" stroke-linecap="round" stroke-linejoin="round">' +
    '<g transform="translate(60,13) scale(0.62)">' + BLOOM + '</g>' +
    '<path d="M38 13c-6-1-10-4-11-9 6 0 10 3 11 9z"/>' +
    '<path d="M82 13c6-1 10-4 11-9-6 0-10 3-11 9z"/>' +
    '<path d="M22 13h6"/><path d="M92 13h6"/>' +
    '</g></symbol>' +
    '</defs></svg>';

  function ensureSprite() {
    if (document.getElementById('ht-sprite')) return;
    var holder = document.createElement('div');
    holder.id = 'ht-sprite';
    holder.setAttribute('aria-hidden', 'true');
    holder.innerHTML = SPRITE;
    document.body.insertBefore(holder, document.body.firstChild);
  }

  var FLORAL_BOX = { rose: '0 0 260 260', bloom: '0 0 40 40', sprig: '0 0 44 66', cluster: '0 0 200 120', leaf: '0 0 24 34' };

  function fillIcons() {
    Array.prototype.forEach.call(document.querySelectorAll('[data-icon]'), function (el) {
      el.innerHTML = icon(el.getAttribute('data-icon'));
    });
  }

  function decorate() {
    Array.prototype.forEach.call(document.querySelectorAll('[data-floral]'), function (el) {
      var kind = el.getAttribute('data-floral');
      var box = FLORAL_BOX[kind] || FLORAL_BOX.rose;
      el.innerHTML = '<svg viewBox="' + box + '" fill="none" aria-hidden="true" focusable="false"><use href="#ht-' + kind + '"/></svg>';
    });
  }

  /* ---- helpers ----------------------------------------------------------- */
  function esc(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function initials(name) {
    var parts = String(name || '?').trim().split(/\s+/).slice(0, 2);
    return parts.map(function (p) { return p.charAt(0).toUpperCase(); }).join('') || '?';
  }

  var MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  function formatDate(value) {
    if (!value) return '';
    var s = String(value).slice(0, 10);
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s);
    if (!m) return s;
    return Number(m[3]) + ' ' + MONTHS[Number(m[2]) - 1] + ' ' + m[1];
  }

  function plural(n, one, many) {
    return n + ' ' + (n === 1 ? one : (many || one + 's'));
  }

  function firstName(name) {
    return String(name || '').trim().split(/\s+/)[0] || '';
  }

  function toast(message, kind) {
    var host = document.querySelector('.toast-host');
    if (!host) {
      host = document.createElement('div');
      host.className = 'toast-host';
      host.setAttribute('role', 'status');
      host.setAttribute('aria-live', 'polite');
      document.body.appendChild(host);
    }
    var el = document.createElement('div');
    el.className = 'toast';
    el.innerHTML = icon(kind === 'error' ? 'alert' : 'checkCircle') + '<span>' + esc(message) + '</span>';
    host.appendChild(el);
    setTimeout(function () {
      el.style.transition = 'opacity .25s ease, transform .25s ease';
      el.style.opacity = '0';
      el.style.transform = 'translateY(6px)';
      setTimeout(function () { el.remove(); }, 260);
    }, 3200);
  }

  /* ---- nav --------------------------------------------------------------- */
  var NAV_ITEMS = [
    { page: 'index', href: 'index.html', label: 'Home' },
    { page: 'assessment', href: 'assessment.html', label: 'Assessment' },
    { page: 'plan', href: 'plan.html', label: 'Plan' },
    { page: 'tasks', href: 'tasks.html', label: 'Tasks' },
    { page: 'resources', href: 'resources.html', label: 'Resources' },
    { page: 'coach', href: 'coach.html', label: 'Coach' },
    { page: 'progress', href: 'progress.html', label: 'Progress' }
  ];

  function currentFile() {
    var path = location.pathname.split('/').pop();
    return path || 'index.html';
  }

  function renderHeader() {
    var host = document.getElementById('site-header');
    if (!host) return;
    var active = document.body.getAttribute('data-page') || '';
    var user = HT.currentUser();
    var links = '';

    if (user) {
      links = NAV_ITEMS.map(function (item) {
        return '<a href="' + item.href + '"' + (item.page === active ? ' aria-current="page"' : '') + '>' + item.label + '</a>';
      }).join('');
      if (user.role === 'admin') {
        links += '<a href="admin.html"' + (active === 'admin' ? ' aria-current="page"' : '') + '>Admin</a>';
      }
      links += '<span class="nav__sep" aria-hidden="true"></span>' +
        '<a class="userchip" href="profile.html" title="Your profile">' +
        '<span class="avatar" aria-hidden="true">' + esc(initials(user.name)) + '</span>' +
        '<span>' + esc(firstName(user.name)) + '</span></a>';
    } else {
      links = '<a href="index.html"' + (active === 'index' ? ' aria-current="page"' : '') + '>Home</a>' +
        '<a class="btn btn--quiet btn--sm" href="login.html">Sign in</a>' +
        '<a class="btn btn--sm" href="register.html">Create account</a>';
    }

    host.innerHTML =
      '<div class="wrap site-header__inner">' +
      '<a class="brand" href="index.html">' +
      '<span class="brand__mark" aria-hidden="true"><svg viewBox="0 0 40 40" fill="none" aria-hidden="true"><use href="#ht-bloom"/></svg></span>' +
      '<span class="brand__name">Hidden Talents<span>Discover, learn, grow</span></span>' +
      '</a>' +
      '<button class="nav-toggle" id="nav-toggle" type="button" aria-expanded="false" aria-controls="primary-nav" aria-label="Open menu">' + icon('menu') + '</button>' +
      '<nav class="nav" id="primary-nav" aria-label="Main">' + links + '</nav>' +
      '</div>';

    var toggle = document.getElementById('nav-toggle');
    toggle.addEventListener('click', function () {
      var open = host.getAttribute('data-open') === 'true';
      host.setAttribute('data-open', open ? 'false' : 'true');
      toggle.setAttribute('aria-expanded', open ? 'false' : 'true');
      toggle.setAttribute('aria-label', open ? 'Open menu' : 'Close menu');
      toggle.innerHTML = icon(open ? 'menu' : 'close');
    });
  }

  function renderFooter() {
    var host = document.getElementById('site-footer');
    if (!host) return;
    var user = HT.currentUser();
    host.innerHTML =
      '<div class="wrap">' +
      '<div class="site-footer__inner">' +
      '<div class="site-footer__brand">' +
      '<a class="brand" href="index.html">' +
      '<span class="brand__mark" aria-hidden="true"><svg viewBox="0 0 40 40" fill="none" aria-hidden="true"><use href="#ht-bloom"/></svg></span>' +
      '<span class="brand__name">Hidden Talents<span>Discover, learn, grow</span></span>' +
      '</a>' +
      '<p class="small muted">A Web Development course project, built from the Software Engineering use case and class diagrams. Everything is stored in this browser.</p>' +
      '</div>' +
      '<nav class="site-footer__links" aria-label="Footer">' +
      '<a href="assessment.html">Assessment</a>' +
      '<a href="plan.html">Learning plan</a>' +
      '<a href="tasks.html">Daily tasks</a>' +
      '<a href="resources.html">Resources</a>' +
      '<a href="coach.html">AI coach</a>' +
      '<a href="progress.html">Progress</a>' +
      '<a href="profile.html">Profile</a>' +
      (user && user.role === 'admin'
        ? '<a href="admin.html">Admin dashboard</a>'
        : '<a href="admin.html">Admin sign-in</a>') +
      '</nav>' +
      '</div>' +
      '<div class="site-footer__note">' +
      '<span>Everything is stored in this browser. ' + (user ? 'Signed in as ' + esc(user.email) + '.' : 'You are browsing as a visitor.') + '</span>' +
      '<button class="btn btn--quiet btn--sm" type="button" data-action="reset-demo">' + icon('refresh') + 'Reset demo data</button>' +
      '</div>' +
      '</div>';

    host.addEventListener('click', function (event) {
      var btn = event.target.closest('[data-action="reset-demo"]');
      if (!btn) return;
      if (global.confirm('Reset all demo data back to the starting state? Any changes you made here will be lost.')) {
        HT.reset();
        toast('Demo data reset');
        setTimeout(function () { location.reload(); }, 500);
      }
    });
  }

  /* ---- guards ------------------------------------------------------------ */
  function guard(level) {
    var user = HT.currentUser();
    if (level === 'user' && !user) {
      var next = currentFile();
      location.replace('login.html?next=' + encodeURIComponent(next));
      return null;
    }
    return user;
  }

  function requireUser() {
    var user = HT.currentUser();
    if (!user) {
      // Remember the page she asked for, so sign-in returns her to it.
      var next = currentFile() + (location.search || '');
      location.replace('login.html?next=' + encodeURIComponent(next));
      return null;
    }
    return user;
  }

  // page scripts call HT.requireUser() for their own guard
  HT.requireUser = requireUser;

  function afterLoginTarget() {
    var params = new URLSearchParams(location.search);
    var next = params.get('next');
    if (!next || /^(https?:)?\/\//.test(next)) return 'index.html';
    return next;
  }

  /* ---- boot -------------------------------------------------------------- */
  ensureSprite();

  var authLevel = document.body ? document.body.getAttribute('data-auth') : null;
  if (authLevel === 'user') guard('user');

  document.addEventListener('DOMContentLoaded', function () {
    renderHeader();
    renderFooter();
    decorate();
    fillIcons();
  });

  global.UI = {
    icon: icon,
    decorate: decorate,
    fillIcons: fillIcons,
    esc: esc,
    initials: initials,
    formatDate: formatDate,
    plural: plural,
    firstName: firstName,
    toast: toast,
    guard: guard,
    requireUser: requireUser,
    afterLoginTarget: afterLoginTarget,
    currentFile: currentFile,
    navItems: NAV_ITEMS
  };
})(window);
