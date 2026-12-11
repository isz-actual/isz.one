/* ISZ "What's New" strip.
   Reads assets/data/whats-new.json (same origin, refreshed by the whats-new GitHub Action)
   and swaps in the latest shop drop and Dispatch issue. If the file is missing, stale,
   or malformed, the static links already in the HTML stay in place. */
(function () {
  var box = document.getElementById('whats-new-items');
  if (!box || !window.fetch) return;

  var ICONS = {
    product: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5.5"/></svg>',
    newsletter: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="3" y="5" width="18" height="14" rx="1.5"/><path d="M3 7l9 6 9-6"/></svg>'
  };
  var MAX_AGE_DAYS = 120;

  function safeUrl(u) {
    try {
      var x = new URL(u, location.href);
      return /^https?:$/.test(x.protocol) ? x.href : null;
    } catch (e) { return null; }
  }
  function fmtDate(iso) {
    var d = new Date(iso);
    if (isNaN(d)) return '';
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: d.getFullYear() !== new Date().getFullYear() ? 'numeric' : undefined });
  }
  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text) n.textContent = text;
    return n;
  }

  function render(item) {
    var url = safeUrl(item.url);
    if (!url || !item.title) return null;
    var a = el('a', 'wn-item');
    a.href = url; a.target = '_blank'; a.rel = 'noopener';
    a.setAttribute('data-type', item.type === 'newsletter' ? 'newsletter' : 'product');

    var img = item.image && safeUrl(item.image);
    var icon = el('span', 'wn-icon');
    icon.setAttribute('aria-hidden', 'true');
    icon.innerHTML = ICONS[item.type] || ICONS.product;
    if (img) {
      var t = el('img', 'wn-thumb');
      t.src = img; t.alt = ''; t.loading = 'lazy'; t.width = 52; t.height = 52;
      t.onerror = function () { t.replaceWith(icon); };
      a.appendChild(t);
    } else {
      a.appendChild(icon);
    }

    var txt = el('span', 'wn-text');
    txt.appendChild(el('span', 'wn-kicker', item.kicker || (item.type === 'newsletter' ? 'The ISZ Dispatch' : 'New in the shop')));
    txt.appendChild(el('span', 'wn-title', item.title));
    var meta = [fmtDate(item.date), item.meta].filter(Boolean).join(' · ');
    if (meta) txt.appendChild(el('span', 'wn-meta', meta));
    a.appendChild(txt);
    return a;
  }

  fetch('assets/data/whats-new.json', { cache: 'no-cache' })
    .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then(function (data) {
      var items = (data && Array.isArray(data.items)) ? data.items : [];
      var cutoff = Date.now() - MAX_AGE_DAYS * 864e5;
      var nodes = items
        .filter(function (i) { var t = Date.parse(i.date); return !t || t >= cutoff; })
        .map(render)
        .filter(Boolean)
        .filter(function (n, i, all) { // one per type
          return all.findIndex(function (m) { return m.getAttribute('data-type') === n.getAttribute('data-type'); }) === i;
        });
      if (!nodes.length) return;
      // Keep the static card for any type the feed did not supply.
      var have = {};
      nodes.forEach(function (n) { have[n.getAttribute('data-type')] = true; });
      var keep = Array.prototype.filter.call(box.children, function (c) { return !have[c.getAttribute('data-type')]; });
      box.textContent = '';
      nodes.concat(keep).slice(0, 2).forEach(function (n) { box.appendChild(n); });
    })
    .catch(function () { /* static fallback stays */ });
})();
