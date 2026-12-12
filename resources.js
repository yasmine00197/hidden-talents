/* Resources: search, category filters, and opening a resource counts toward a badge. */
(function () {
  'use strict';

  var user = HT.requireUser();
  if (!user) return;

  var esc = UI.esc;
  var grid = document.getElementById('resource-grid');
  var countEl = document.getElementById('resource-count');
  var searchEl = document.getElementById('resource-search');
  var filtersEl = document.getElementById('category-filters');
  var activeCategory = 'all';
  var query = '';

  var categories = HT.categories();

  filtersEl.innerHTML = '<button class="chip" type="button" data-cat="all" aria-pressed="true">All</button>' +
    categories.map(function (c) {
      return '<button class="chip" type="button" data-cat="' + c.categoryId + '" aria-pressed="false">' + esc(c.name) + '</button>';
    }).join('');

  function host(url) {
    try { return new URL(url).hostname.replace(/^www\./, ''); } catch (e) { return url; }
  }

  function render() {
    var all = HT.resources();
    var shown = all.filter(function (r) {
      var matchesCategory = activeCategory === 'all' || r.categoryId === activeCategory;
      var haystack = (r.title + ' ' + r.summary + ' ' + r.type + ' ' + HT.categoryName(r.categoryId)).toLowerCase();
      var matchesQuery = !query || haystack.indexOf(query) > -1;
      return matchesCategory && matchesQuery;
    });

    countEl.textContent = shown.length === all.length
      ? all.length + ' resources'
      : shown.length + ' of ' + all.length + ' resources';

    if (!shown.length) {
      grid.innerHTML = '<div class="empty" style="grid-column:1/-1">' +
        '<div class="floral floral--br" data-floral="cluster" aria-hidden="true"></div>' +
        '<span class="empty__icon" aria-hidden="true">' + UI.icon('search') + '</span>' +
        '<h3>Nothing matches that</h3>' +
        '<p>Try a shorter search, or clear the category filter.</p>' +
        '<button class="btn btn--ghost btn--sm mt-8" type="button" id="clear-search">Clear search</button>' +
        '</div>';
      UI.decorate();
      var clear = document.getElementById('clear-search');
      if (clear) {
        clear.addEventListener('click', function () {
          searchEl.value = '';
          query = '';
          activeCategory = 'all';
          Array.prototype.forEach.call(filtersEl.querySelectorAll('[data-cat]'), function (el) {
            el.setAttribute('aria-pressed', el.getAttribute('data-cat') === 'all' ? 'true' : 'false');
          });
          render();
        });
      }
      return;
    }

    grid.innerHTML = shown.map(function (r) {
      return '<article class="card res">' +
        '<div class="res__top">' +
        '<span class="pill pill--outline">' + esc(r.type) + '</span>' +
        '<span class="pill">' + esc(HT.categoryName(r.categoryId)) + '</span>' +
        '</div>' +
        '<a class="res__title" href="' + esc(r.url) + '" target="_blank" rel="noopener noreferrer" data-open="' + r.resourceId + '">' + esc(r.title) + '</a>' +
        '<p class="res__desc">' + esc(r.summary) + '</p>' +
        '<div class="res__meta">' +
        '<span>' + (r.minutes ? r.minutes + ' min' : 'Self paced') + '</span>' +
        '<span aria-hidden="true">·</span>' +
        '<span>' + esc(host(r.url)) + '</span>' +
        '</div>' +
        '<a class="btn btn--ghost btn--sm" href="' + esc(r.url) + '" target="_blank" rel="noopener noreferrer" data-open="' + r.resourceId + '">Open resource' + UI.icon('external') + '</a>' +
        '</article>';
    }).join('');
  }

  grid.addEventListener('click', function (event) {
    var link = event.target.closest('[data-open]');
    if (!link) return;
    HT.markResourceOpened(user.userId, link.getAttribute('data-open'));
  });

  filtersEl.addEventListener('click', function (event) {
    var chip = event.target.closest('[data-cat]');
    if (!chip) return;
    activeCategory = chip.getAttribute('data-cat');
    Array.prototype.forEach.call(filtersEl.querySelectorAll('[data-cat]'), function (el) {
      el.setAttribute('aria-pressed', el === chip ? 'true' : 'false');
    });
    render();
  });

  searchEl.addEventListener('input', function () {
    query = searchEl.value.trim().toLowerCase();
    render();
  });

  render();
  UI.fillIcons();
})();
