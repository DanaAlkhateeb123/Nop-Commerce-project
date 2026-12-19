/*!
 * FoxNetSoft Forge theme script (vanilla JS, no dependencies).
 * Sticky header state, "All products" department panel / mobile drawer, header counters, back-to-top,
 * catalogue quantity steppers, volume-pricing highlight, category band arrows, part-number copy buttons
 * the mobile add-to-cart bar and section links into SpeedTab tabs. Options are classes on <html> set by the optional companion plugin;
 * nothing here requires the plugin.
 */
(function () {
  'use strict';
  var doc = document, root = doc.documentElement;
  root.classList.add('forge-js');

  var desktop = window.matchMedia('(min-width: 1024px)');
  var wide = window.matchMedia('(min-width: 1280px)');
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  function $(sel, ctx) { return (ctx || doc).querySelector(sel); }
  function $$(sel, ctx) { return Array.prototype.slice.call((ctx || doc).querySelectorAll(sel)); }
  function onMq(mq, fn) { if (mq.addEventListener) mq.addEventListener('change', fn); else if (mq.addListener) mq.addListener(fn); }
  function toInt(v, d) { var n = parseInt(String(v).replace(/[^\d]/g, ''), 10); return isNaN(n) ? d : n; }

  /* ---------- quantity for nop's catalog add-to-cart route: addproducttocart/catalog/{id}/{type}/{qty} ---------- */
  window.forgeQtyUrl = function (button, url) {
    var box = button && button.closest ? button.closest('.product-item') : null;
    var input = box ? box.querySelector('.forge-qty__input') : null;
    if (!input) return url;
    var min = toInt(input.getAttribute('data-min'), 1);
    var q = Math.max(min, toInt(input.value, min));
    return url.replace(/\/\d+(?=\/?(\?|$))/, '/' + q);
  };

  /* ---------- sticky header shadow ---------- */
  function initSticky() {
    var wrap = $('.forge-header-wrap');
    if (!wrap || !('IntersectionObserver' in window)) return;
    var sentinel = doc.createElement('div');
    sentinel.setAttribute('aria-hidden', 'true');
    sentinel.style.cssText = 'position:absolute;top:0;left:0;width:1px;height:1px;pointer-events:none';
    doc.body.insertBefore(sentinel, doc.body.firstChild);
    new IntersectionObserver(function (entries) {
      var stuck = !entries[0].isIntersecting && root.classList.contains('forge-sticky-header');
      wrap.classList.toggle('is-stuck', stuck);
    }, { rootMargin: '120px 0px 0px 0px' }).observe(sentinel);
  }

  /* ---------- "All products": department panel (desktop) and drawer (mobile) ---------- */
  var menuApi = { open: function () {}, close: function () {} };
  function initDrawer() {
    var drawer = $('#forge-drawer');
    if (!drawer) return;
    var buttons = $$('.forge-menu-button, .forge-allproducts, .forge-catband__all');
    var backdrop = $('.forge-drawer-backdrop'), closeBtn = $('.forge-drawer__close', drawer);
    var extra = $('.forge-drawer__extra', drawer);
    var selectors = $('.forge-topbar .header-selectors-wrapper');
    var selectorsHome = selectors ? selectors.parentNode : null;
    var lastFocus = null;

    // account, wishlist and buyer-toolbar links for the mobile drawer (copies without ids)
    if (extra && !extra.firstChild) {
      var list = doc.createElement('div');
      list.className = 'forge-drawer__links';
      $$('.header-links a.ico-account, .header-links a.ico-login, .header-links a.ico-inbox, .header-links a.ico-wishlist, .forge-toolbar__links a, .header-links a.ico-logout').forEach(function (a) {
        var c = doc.createElement('a');
        c.href = a.getAttribute('href');
        c.className = a.className.replace(/\bforge-hl__btn\b/, '').trim();
        var icon = a.querySelector('.forge-icon');
        if (icon) c.appendChild(icon.cloneNode(false));
        var label = a.querySelector('.forge-hl__label, .wishlist-label, .inbox-label');
        c.appendChild(doc.createTextNode(' ' + (label ? label.textContent : a.textContent).trim()));
        list.appendChild(c);
      });
      if (list.firstChild) extra.appendChild(list);
    }

    function placeSelectors() {
      if (!selectors || !extra) return;
      if (desktop.matches) { if (selectors.parentNode !== selectorsHome) selectorsHome.appendChild(selectors); }
      else if (selectors.parentNode !== extra) extra.appendChild(selectors);
    }
    placeSelectors();

    function focusables() {
      return $$('a[href], button:not([disabled]), select, input, [tabindex]:not([tabindex="-1"])', drawer)
        .filter(function (el) { return el.offsetParent !== null; });
    }
    function setExpanded(v) { buttons.forEach(function (b) { b.setAttribute('aria-expanded', v ? 'true' : 'false'); }); }
    function isOpen() { return drawer.classList.contains('is-open'); }
    function open(fromButton) {
      lastFocus = fromButton || doc.activeElement;
      drawer.classList.add('is-open');
      if (backdrop) { backdrop.hidden = false; requestAnimationFrame(function () { backdrop.classList.add('is-open'); }); }
      setExpanded(true);
      if (desktop.matches) {
        var first = $('.menu > .menu__item.menu-dropdown', drawer);
        if (first && !$('.menu > .menu__item.is-open', drawer)) menuSetOpen(first);
        if (fromButton && fromButton.classList.contains('forge-catband__all')) {
          var wrap = $('.forge-header-wrap');
          if (wrap && wrap.getBoundingClientRect().bottom < 0) window.scrollTo({ top: 0, behavior: reduceMotion.matches ? 'auto' : 'smooth' });
        }
        return;
      }
      root.classList.add('forge-drawer-open');
      drawer.setAttribute('aria-modal', 'true');
      drawer.setAttribute('role', 'dialog');
      setTimeout(function () { (closeBtn || focusables()[0] || drawer).focus(); }, 30);
    }
    function close(restore) {
      if (!isOpen()) return;
      drawer.classList.remove('is-open');
      drawer.removeAttribute('aria-modal');
      drawer.removeAttribute('role');
      if (backdrop) { backdrop.classList.remove('is-open'); setTimeout(function () { if (!isOpen()) backdrop.hidden = true; }, reduceMotion.matches ? 0 : 260); }
      root.classList.remove('forge-drawer-open');
      setExpanded(false);
      if (restore !== false && lastFocus && lastFocus.focus) lastFocus.focus();
    }
    menuApi = { open: open, close: close };
    buttons.forEach(function (b) {
      b.addEventListener('click', function (e) {
        e.preventDefault();
        if (isOpen()) { close(); return; }
        open(b);
        // opened from the keyboard on desktop: move focus to the first department
        if (e.detail === 0 && desktop.matches) { var first = $('.menu > .menu__item .menu__link', drawer); if (first) first.focus(); }
      });
    });
    if (closeBtn) closeBtn.addEventListener('click', function () { close(); });
    if (backdrop) backdrop.addEventListener('click', function () { close(); });
    doc.addEventListener('keydown', function (e) {
      if (!isOpen()) return;
      if (e.key === 'Escape') { e.preventDefault(); close(); return; }
      if (e.key !== 'Tab' || desktop.matches) return;
      var f = focusables(); if (!f.length) return;
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && doc.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && doc.activeElement === last) { e.preventDefault(); first.focus(); }
    });
    doc.addEventListener('click', function (e) {
      if (!isOpen() || !desktop.matches) return;
      if (drawer.contains(e.target) || buttons.some(function (b) { return b.contains(e.target); })) return;
      close(false);
    });
    onMq(desktop, function () { close(false); placeSelectors(); });
  }

  /* ---------- department list: hover intent, touch, keyboard ---------- */
  var menuItems = [], menuOpenItem = null;
  function menuSetOpen(item) {
    if (menuOpenItem && menuOpenItem !== item) menuOpenItem.classList.remove('is-open');
    menuOpenItem = item;
    if (item) item.classList.add('is-open');
    menuItems.forEach(function (it) {
      var a = it.querySelector('.menu__item-toggle > .menu__link');
      if (a) a.setAttribute('aria-expanded', it === item ? 'true' : 'false');
    });
  }
  function initMenu() {
    menuItems = $$('#forge-drawer .menu > .menu__item');
    if (!menuItems.length) return;
    menuItems.forEach(function (item) {
      var timer;
      var hasPanel = item.classList.contains('menu-dropdown');
      item.addEventListener('mouseenter', function () {
        if (!desktop.matches) return;
        clearTimeout(timer);
        timer = setTimeout(function () { if (hasPanel) menuSetOpen(item); }, 90);
      });
      item.addEventListener('mouseleave', function () { clearTimeout(timer); });
      item.addEventListener('focusin', function () { if (desktop.matches && hasPanel) menuSetOpen(item); });
      var link = item.querySelector('.menu__item-toggle > .menu__link');
      if (link) link.addEventListener('click', function (e) {
        // first tap on a touch screen opens the department, the second follows the link
        if (desktop.matches && item.dataset.forgeTouch === '1' && menuOpenItem !== item) { e.preventDefault(); menuSetOpen(item); }
      });
      item.addEventListener('pointerdown', function (e) { item.dataset.forgeTouch = e.pointerType === 'touch' ? '1' : '0'; });
    });
  }

  /* ---------- header counters: "(3)" from nop's AJAX cart becomes "3" ---------- */
  function initCounters() {
    var box = $('.header-links');
    if (!box) return;
    function normalize() {
      $$('.cart-qty, .wishlist-qty, .inbox-unread', box).forEach(function (el) {
        var m = (el.textContent || '').match(/\d+/);
        var n = m ? m[0] : '0';
        if (el.textContent !== n) el.textContent = n;
        if (el.getAttribute('data-count') !== n) el.setAttribute('data-count', n);
        el.classList.add('forge-count');
      });
    }
    normalize();
    if ('MutationObserver' in window) new MutationObserver(function () { normalize(); }).observe(box, { childList: true, subtree: true, characterData: true });
  }

  /* ---------- back to top ---------- */
  function initToTop() {
    var btn = $('.forge-totop');
    if (!btn) return;
    var ticking = false;
    function update() { ticking = false; btn.classList.toggle('is-visible', window.scrollY > window.innerHeight * 1.5); }
    window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
    btn.hidden = false;
    btn.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: reduceMotion.matches ? 'auto' : 'smooth' }); var s = $('.skip'); if (s) s.focus({ preventScroll: true }); });
    update();
  }

  /* ---------- quantity steppers: product boxes (delegated) and the product page quantity box ---------- */
  function fire(input) { input.dispatchEvent(new Event('input', { bubbles: true })); input.dispatchEvent(new Event('change', { bubbles: true })); }
  function initSteppers() {
    doc.addEventListener('click', function (e) {
      var btn = e.target.closest ? e.target.closest('.forge-qty__btn') : null;
      if (!btn) return;
      var box = btn.closest('.forge-qty');
      var input = box && box.querySelector('input');
      if (!input) return;
      e.preventDefault();
      var min = toInt(input.getAttribute('data-min'), 1);
      var v = toInt(input.value, min);
      v = btn.classList.contains('forge-qty__btn--minus') ? Math.max(min, v - 1) : v + 1;
      input.value = v;
      fire(input);
    });
    doc.addEventListener('keydown', function (e) {
      if (e.key !== 'Enter' || !e.target.classList || !e.target.classList.contains('forge-qty__input')) return;
      var item = e.target.closest('.product-item');
      var add = item && item.querySelector('.product-box-add-to-cart-button');
      if (add) { e.preventDefault(); add.click(); }
    });
    // product page: wrap nop's quantity text box (not the allowed-quantities drop-down) in a stepper
    $$('.add-to-cart-panel input.qty-input').forEach(function (input) {
      if (input.closest('.forge-qty')) return;
      var wrap = doc.createElement('div');
      wrap.className = 'forge-qty';
      input.parentNode.insertBefore(wrap, input);
      var minus = doc.createElement('button'), plus = doc.createElement('button');
      minus.type = plus.type = 'button';
      minus.className = 'forge-qty__btn forge-qty__btn--minus';
      plus.className = 'forge-qty__btn forge-qty__btn--plus';
      minus.tabIndex = plus.tabIndex = -1;
      minus.setAttribute('aria-hidden', 'true'); plus.setAttribute('aria-hidden', 'true');
      minus.textContent = '−'; plus.textContent = '+';
      wrap.appendChild(minus); wrap.appendChild(input); wrap.appendChild(plus);
    });
  }

  /* ---------- volume pricing: highlight the tier of the quantity entered ---------- */
  function initTiers() {
    var table = $('.product-details-page .tier-prices');
    if (!table) return;
    var rows = $$('tr[data-qty]', table);
    var input = $('.product-details-page .add-to-cart-panel .qty-input, .product-details-page .add-to-cart-panel .qty-dropdown');
    if (!rows.length || !input) return;
    function update() {
      var q = toInt(input.tagName === 'SELECT' ? (input.options[input.selectedIndex] || {}).text : input.value, 1);
      var active = null;
      rows.forEach(function (r) { if (toInt(r.getAttribute('data-qty'), 0) <= q) active = r; });
      rows.forEach(function (r) { r.classList.toggle('is-active', r === active); });
    }
    input.addEventListener('input', update);
    input.addEventListener('change', update);
    rows.forEach(function (r) {
      r.style.cursor = 'pointer';
      r.addEventListener('click', function () {
        if (input.tagName === 'SELECT') return;
        input.value = toInt(r.getAttribute('data-qty'), 1);
        fire(input);
      });
    });
    update();
  }

  /* ---------- category band: arrow buttons for the scroll-snap carousel ---------- */
  function initCatBand() {
    var band = $('.forge-catband');
    if (!band) return;
    var track = $('.item-grid', band), prev = $('.forge-catband__prev', band), next = $('.forge-catband__next', band);
    if (!track || !prev || !next) return;
    var rtl = getComputedStyle(track).direction === 'rtl';
    function pos() { return Math.abs(track.scrollLeft); }
    function update() {
      var max = track.scrollWidth - track.clientWidth - 2;
      prev.disabled = pos() <= 2;
      next.disabled = pos() >= max;
      band.classList.toggle('is-static', max <= 0);
    }
    function go(dir) { track.scrollBy({ left: dir * (rtl ? -1 : 1) * track.clientWidth * 0.85, behavior: reduceMotion.matches ? 'auto' : 'smooth' }); }
    prev.addEventListener('click', function () { go(-1); });
    next.addEventListener('click', function () { go(1); });
    track.addEventListener('scroll', function () { requestAnimationFrame(update); }, { passive: true });
    window.addEventListener('resize', update);
    update();
  }

  /* ---------- part numbers: copy buttons for SKU / MPN / GTIN on the product page ---------- */
  function initCopy() {
    if (!navigator.clipboard || !window.isSecureContext) return;
    $$('.product-details-page .additional-details .sku .value, .product-details-page .additional-details .manufacturer-part-number .value, .product-details-page .additional-details .gtin .value').forEach(function (v) {
      var b = doc.createElement('button');
      b.type = 'button';
      b.className = 'forge-copy';
      var label = v.parentNode.querySelector('.label');
      b.setAttribute('aria-label', 'Copy ' + (label ? label.textContent.replace(':', '').trim() : ''));
      b.addEventListener('click', function () {
        navigator.clipboard.writeText((v.firstChild && v.firstChild.nodeType === 3 ? v.firstChild.nodeValue : v.textContent).trim()).then(function () {
          b.classList.add('is-done');
          setTimeout(function () { b.classList.remove('is-done'); }, 1400);
        });
      });
      v.appendChild(b);
    });
  }

  /* ---------- product page: mobile add-to-cart bar ---------- */
  function initBuyBar() {
    var page = $('.product-details-page');
    if (!page || !('IntersectionObserver' in window)) return;
    var real = $('.overview .add-to-cart-button', page) || $('.add-to-cart-button', page);
    var panel = real && (real.closest('.add-to-cart') || real.parentNode);
    if (!real || !panel) return;
    var name = $('.product-name h1', page);
    var bar = doc.createElement('div');
    bar.className = 'forge-buybar';
    bar.setAttribute('aria-hidden', 'true');
    bar.innerHTML = '<div class="forge-buybar__info"><span class="forge-buybar__name"></span><span class="forge-buybar__price"></span></div><button type="button" class="button-1 forge-buybar__button" tabindex="-1"></button>';
    $('.forge-buybar__name', bar).textContent = name ? name.textContent.trim() : '';
    $('.forge-buybar__button', bar).textContent = (real.textContent || '').trim();
    $('.forge-buybar__button', bar).addEventListener('click', function () {
      if (real.disabled) { panel.scrollIntoView({ behavior: 'smooth', block: 'center' }); return; }
      real.click();
    });
    doc.body.appendChild(bar);
    function price() {
      var p = $('.overview .product-price [id^="price-value"], .overview .product-price span', page);
      $('.forge-buybar__price', bar).textContent = p ? p.textContent.trim() : '';
    }
    var shown = false, ticking = false;
    function update() {
      ticking = false;
      var show = !desktop.matches && panel.getBoundingClientRect().bottom < 0;
      if (show === shown) return;
      shown = show;
      if (show) price();
      bar.classList.toggle('is-visible', show);
      root.classList.toggle('forge-has-buybar', show);
    }
    function request() { if (!ticking) { ticking = true; requestAnimationFrame(update); } }
    window.addEventListener('scroll', request, { passive: true });
    window.addEventListener('resize', request);
    new IntersectionObserver(request).observe(panel);
    update();
  }

  /* ---------- product page: a buy box taller than the window sticks by its bottom edge ---------- */
  function initStickyBuyBox() {
    var box = $('.overview > .forge-buybox');
    if (!box) return;
    function update() {
      box.style.top = '';
      if (!wide.matches || getComputedStyle(box).position !== 'sticky') return;
      var top = parseFloat(getComputedStyle(box).top) || 0;
      var overflow = box.offsetHeight + top + 20 - window.innerHeight;
      if (overflow > 0) box.style.top = (top - overflow) + 'px';
    }
    update();
    window.addEventListener('resize', update);
    if ('ResizeObserver' in window) new ResizeObserver(function () { update(); }).observe(box);
  }

  /* ---------- product page: section links open the SpeedTab tab that now holds the section ----------
     The FoxNetSoft SpeedTab plugin (Storefront Pack) moves the description and the specifications into jQuery UI
     tabs (#speedtabs). A link to #forge-description / #forge-specs / #forge-reviews, or to anything inside a closed
     tab, would then point at an emptied or hidden section: the click selects the tab and scrolls to the tab strip. */
  function initSpeedTabLinks() {
    var tabs = $('#speedtabs');
    if (!tabs) return;
    var tabHref = { description: /^#speedtab_description$/, specs: /^#speedtab_productspecifications$/, reviews: /productreviews/i };
    function tabLink(re) { return $$(':scope > ul > li > a', tabs).filter(function (a) { return re.test(a.getAttribute('href') || ''); })[0]; }
    doc.addEventListener('click', function (e) {
      var link = e.target.closest && e.target.closest('a[href^="#"]');
      if (!link || link.closest('#speedtabs > ul')) return;
      var id = link.getAttribute('href').slice(1);
      var m = /^forge-(description|specs|reviews)$/.exec(id);
      var tab = m ? tabLink(tabHref[m[1]]) : null;
      if (!tab && id) {
        var target = doc.getElementById(id);
        var panel = target && target.closest('#speedtabs .ui-tabs-panel');
        var li = panel && $$(':scope > ul > li', tabs).filter(function (l) { return l.getAttribute('aria-controls') === panel.id; })[0];
        tab = li && $('a', li);
      }
      if (!tab) return;
      e.preventDefault();
      tab.click();
      tabs.scrollIntoView({ behavior: reduceMotion.matches ? 'auto' : 'smooth', block: 'start' });
    });
  }

  function init() {
    [initSticky, initDrawer, initMenu, initCounters, initToTop, initSteppers, initTiers, initCatBand, initCopy, initBuyBar, initStickyBuyBox, initSpeedTabLinks].forEach(function (fn) {
      try { fn(); } catch (err) { if (window.console) console.warn('Forge:', err); }
    });
  }
  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', init); else init();
})();
