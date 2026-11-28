/* ==========================================================
   URBAN CLOSET - 共通スクリプト
   ヘッダー / フルスクリーンメニュー / 検索 / カート / フッター を
   全ページに同じ形で挿入します（HTMLの重複を避けるため）。
   ========================================================== */
(function () {
  'use strict';

  var UC = window.UC;
  var page = document.body.getAttribute('data-page') || '';
  var CART_KEY = 'uc_cart_v1'; // localStorage のキー

  /* ---------- 小さな便利関数 ---------- */
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function productUrl(id) { return 'product.html?id=' + id; }

  /* ---------- SVGアイコン ---------- */
  var ICON = {
    search: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/></svg>',
    bag: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 8h14l-1 12H6L5 8z"/><path d="M9 8V6.5a3 3 0 016 0V8"/></svg>',
    close: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19"/></svg>'
  };

  /* ---------- 画像フォールバック ----------
     画像が読み込めなくても、レイアウトを崩さず薄いグレーの面を表示する */
  var FALLBACK = 'data:image/svg+xml;utf8,' + encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="300" height="400" viewBox="0 0 300 400"><rect width="300" height="400" fill="#F3F4F6"/><text x="150" y="206" font-family="Arial" font-size="12" letter-spacing="4" fill="#9CA3AF" text-anchor="middle">URBAN CLOSET</text></svg>'
  );
  document.addEventListener('error', function (e) {
    var t = e.target;
    if (t && t.tagName === 'IMG' && !t.dataset.failed) {
      t.dataset.failed = '1';
      t.classList.remove('is-contain');
      t.src = FALLBACK;
    }
  }, true);

  /* ---------- 商品カードのHTML（一覧・トップ・関連商品で共用） ---------- */
  UC.card = function (p) {
    var contain = p.fit === 'contain' ? ' is-contain' : '';
    var altImg = p.alt ? '<img class="alt" src="' + p.alt + '" alt="" width="750" height="1000" loading="lazy" aria-hidden="true">' : '';
    return '<a class="card' + (p.alt ? '' : ' card--noalt') + '" href="' + productUrl(p.id) + '">' +
      '<div class="card__media"><img class="' + contain.trim() + '" src="' + p.front + '" alt="' + esc(p.name) + '" width="750" height="1000" loading="lazy">' + altImg + '</div>' +
      '<div class="card__body"><span class="card__brand">URBAN CLOSET' + (p.date >= '2025-03-20' ? '<span class="tag">NEW</span>' : '') + '</span>' +
      '<span class="card__name">' + esc(p.name) + '</span>' +
      '<span class="card__price">' + UC.yen(p.price) + '</span></div></a>';
  };

  /* ---------- トースト（短い通知） ---------- */
  var toastEl, toastTimer;
  UC.toast = function (msg) {
    if (!toastEl) {
      toastEl = document.createElement('div');
      toastEl.className = 'toast';
      toastEl.setAttribute('role', 'status');
      document.body.appendChild(toastEl);
    }
    toastEl.textContent = msg;
    toastEl.classList.add('is-show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove('is-show'); }, 2600);
  };

  /* ---------- カート（localStorageに保存） ---------- */
  function loadCart() {
    try {
      var c = JSON.parse(localStorage.getItem(CART_KEY) || '[]');
      // 商品データに存在しないものは除外（データの食い違い防止）
      return Array.isArray(c) ? c.filter(function (i) { return UC.byId(i.id); }) : [];
    } catch (e) { return []; }
  }
  function saveCart(c) {
    try { localStorage.setItem(CART_KEY, JSON.stringify(c)); } catch (e) { /* 保存不可でも動作は継続 */ }
  }
  var cart = loadCart();

  UC.cart = {
    add: function (id, color, size, qty) {
      var hit = cart.filter(function (i) { return i.id === id && i.color === color && i.size === size; })[0];
      if (hit) { hit.qty = Math.min(99, hit.qty + (qty || 1)); }
      else { cart.push({ id: id, color: color, size: size, qty: qty || 1 }); }
      saveCart(cart); renderCart();
    },
    total: function () {
      return cart.reduce(function (s, i) { return s + UC.byId(i.id).price * i.qty; }, 0);
    },
    count: function () { return cart.reduce(function (s, i) { return s + i.qty; }, 0); }
  };

  /* ---------- ヘッダー・メニュー・カート・フッターのHTML ---------- */
  var NAV = [
    { href: 'index.html', label: 'HOME', jp: 'ホーム', key: 'home' },
    { href: 'products.html', label: 'ALL PRODUCTS', jp: '商品一覧', key: 'products' },
    { href: 'about.html', label: 'ABOUT', jp: 'ブランドについて', key: 'about' },
    { href: 'lookbook.html', label: 'LOOKBOOK', jp: 'ルックブック', key: 'lookbook' },
    { href: 'contact.html', label: 'CONTACT', jp: 'お問い合わせ', key: 'contact' }
  ];
  function isCurrent(key) { return key === page || (key === 'products' && page === 'product'); }

  var headerHTML =
    '<a class="skip" href="#main">本文へスキップ</a>' +
    '<header class="site-header" id="siteHeader"><div class="site-header__inner">' +
      '<div class="hd-left"><button class="burger" id="menuOpen" type="button" aria-label="メニューを開く" aria-expanded="false" aria-controls="menu"><span></span><span></span></button></div>' +
      '<a class="logo" href="index.html" aria-label="URBAN CLOSET ホームへ">URBAN CLOSET</a>' +
      '<div class="hd-right">' +
        '<button class="icon-btn" id="searchToggle" type="button" aria-label="商品を検索" aria-expanded="false" aria-controls="searchPanel">' + ICON.search + '</button>' +
        '<button class="icon-btn" id="cartToggle" type="button" aria-label="カートを開く" aria-expanded="false" aria-controls="cart">' + ICON.bag + '<span class="cart-count" id="cartCount" hidden>0</span></button>' +
      '</div></div>' +
      '<div class="search-panel" id="searchPanel" role="search">' +
        '<form class="search-form" id="searchForm" action="products.html" method="get">' +
          '<label class="sr-only" for="searchInput">商品名で検索</label>' +
          '<input id="searchInput" name="q" type="search" placeholder="商品名で検索（例：Tシャツ）" autocomplete="off">' +
          '<button type="submit">SEARCH</button></form>' +
        '<div class="search-suggest" id="searchSuggest" aria-live="polite"></div>' +
      '</div>' +
    '</header>' +
    '<div class="menu" id="menu" role="dialog" aria-modal="true" aria-label="メニュー">' +
      '<div class="menu__top">' +
        '<button class="menu__close" id="menuClose" type="button" aria-label="メニューを閉じる">' + ICON.close + '<span>CLOSE</span></button>' +
        '<a class="logo" href="index.html">URBAN CLOSET</a><span></span></div>' +
      '<nav class="menu__nav" aria-label="メインメニュー"><ul style="display:contents">' +
        NAV.map(function (n) {
          return '<li><a href="' + n.href + '"' + (isCurrent(n.key) ? ' aria-current="page"' : '') + '>' + n.label + '<small>' + n.jp + '</small></a></li>';
        }).join('') +
      '</ul></nav>' +
      '<div class="menu__foot">都市で生きる人の、新しいワードローブ</div>' +
    '</div>' +
    '<div class="scrim" id="scrim"></div>' +
    '<aside class="cart" id="cart" role="dialog" aria-modal="true" aria-label="カート">' +
      '<div class="cart__head"><span>CART</span><button class="icon-btn" id="cartClose" type="button" aria-label="カートを閉じる">' + ICON.close + '</button></div>' +
      '<div class="cart__body" id="cartBody"></div>' +
      '<div class="cart__foot" id="cartFoot"></div>' +
    '</aside>';

  var footerHTML =
    '<footer class="site-footer"><div class="wrap">' +
      '<div class="footer-grid">' +
        '<div><div class="footer-logo">URBAN CLOSET</div><p class="footer-concept">都市で生きる人の、新しいワードローブ。</p></div>' +
        '<div class="footer-col"><h3>SHOP</h3><ul>' +
          '<li><a href="products.html">PRODUCTS</a></li><li><a href="about.html">ABOUT</a></li>' +
          '<li><a href="lookbook.html">LOOKBOOK</a></li><li><a href="contact.html">CONTACT</a></li></ul></div>' +
        '<div class="footer-col"><h3>INFORMATION</h3><ul>' +
          '<li><button type="button" data-placeholder="プライバシーポリシーは準備中です（デモサイト）">PRIVACY POLICY</button></li>' +
          '<li><button type="button" data-placeholder="Instagramは準備中です（デモサイト）">INSTAGRAM</button></li>' +
          '<li><button type="button" data-placeholder="Xは準備中です（デモサイト）">X</button></li>' +
          '<li><button type="button" data-placeholder="YouTubeは準備中です（デモサイト）">YOUTUBE</button></li></ul></div>' +
      '</div>' +
      '<p class="footer-bottom">© URBAN CLOSET. ALL RIGHTS RESERVED.</p>' +
    '</div></footer>';

  document.body.insertAdjacentHTML('afterbegin', headerHTML);
  document.body.insertAdjacentHTML('beforeend', footerHTML);

  var menu = $('#menu'), cartEl = $('#cart'), scrim = $('#scrim'),
      searchPanel = $('#searchPanel'), searchInput = $('#searchInput');
  var lastFocus = null;

  /* ---------- フォーカストラップ（開いたパネルの中でTabを循環） ---------- */
  function trapTab(e, root) {
    if (e.key !== 'Tab') return;
    var f = $$('a[href], button:not([disabled]), input, select, textarea', root).filter(function (el) { return el.offsetParent !== null || el === document.activeElement; });
    if (!f.length) return;
    var first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  }

  /* ---------- メニュー開閉 ---------- */
  function openMenu() {
    closeSearch(); closeCart();
    lastFocus = document.activeElement;
    menu.classList.add('is-open'); document.body.classList.add('is-locked');
    $('#menuOpen').setAttribute('aria-expanded', 'true');
    setTimeout(function () { $('#menuClose').focus(); }, 50);
  }
  function closeMenu() {
    if (!menu.classList.contains('is-open')) return;
    menu.classList.remove('is-open'); document.body.classList.remove('is-locked');
    $('#menuOpen').setAttribute('aria-expanded', 'false');
    if (lastFocus) lastFocus.focus();
  }
  $('#menuOpen').addEventListener('click', openMenu);
  $('#menuClose').addEventListener('click', closeMenu);
  // メニュー項目をクリックしたら閉じる（同一ページの場合も閉じる）
  $$('.menu__nav a').forEach(function (a) { a.addEventListener('click', closeMenu); });

  /* ---------- 検索パネル ---------- */
  var suggest = $('#searchSuggest');
  function openSearch() {
    closeMenu(); closeCart();
    searchPanel.classList.add('is-open');
    $('#searchToggle').setAttribute('aria-expanded', 'true');
    renderSuggest();
    setTimeout(function () { searchInput.focus(); }, 60);
  }
  function closeSearch() {
    if (!searchPanel.classList.contains('is-open')) return;
    searchPanel.classList.remove('is-open');
    $('#searchToggle').setAttribute('aria-expanded', 'false');
  }
  // 商品名（日本語・英語名）で絞り込む。一覧ページと同じ判定を共有する
  UC.matches = function (p, q) {
    q = q.trim().toLowerCase();
    if (!q) return true;
    return (p.name + ' ' + p.en + ' ' + p.category).toLowerCase().indexOf(q) !== -1;
  };
  function renderSuggest() {
    var q = searchInput.value;
    if (!q.trim()) { suggest.innerHTML = '<p class="hint">商品名を入力してください</p>'; return; }
    var hits = UC.PRODUCTS.filter(function (p) { return UC.matches(p, q); });
    if (!hits.length) { suggest.innerHTML = '<p class="none">「' + esc(q) + '」に一致する商品は見つかりませんでした。</p>'; return; }
    suggest.innerHTML = '<p class="hint">' + hits.length + ' RESULT' + (hits.length > 1 ? 'S' : '') + '</p>' +
      hits.slice(0, 5).map(function (p) {
        return '<a href="' + productUrl(p.id) + '"><span>' + esc(p.name) + '</span><span>' + UC.yen(p.price) + '</span></a>';
      }).join('') +
      '<a href="products.html?q=' + encodeURIComponent(q.trim()) + '"><span>すべての結果を見る</span><span>→</span></a>';
  }
  $('#searchToggle').addEventListener('click', function () {
    searchPanel.classList.contains('is-open') ? closeSearch() : openSearch();
  });
  searchInput.addEventListener('input', renderSuggest);
  $('#searchForm').addEventListener('submit', function (e) {
    // 入力が空のときは一覧へ飛ばさず、案内だけ表示
    if (!searchInput.value.trim()) { e.preventDefault(); renderSuggest(); searchInput.focus(); }
  });
  // パネル外をクリックしたら閉じる
  document.addEventListener('click', function (e) {
    if (searchPanel.classList.contains('is-open') && !e.target.closest('#siteHeader')) closeSearch();
  });
  // 一覧ページで ?q= がある場合は入力欄にも反映
  var qParam = new URLSearchParams(location.search).get('q');
  if (qParam) searchInput.value = qParam;

  /* ---------- カートパネル ---------- */
  function openCart() {
    closeMenu(); closeSearch();
    lastFocus = document.activeElement;
    cartEl.classList.add('is-open'); scrim.classList.add('is-open'); document.body.classList.add('is-locked');
    $('#cartToggle').setAttribute('aria-expanded', 'true');
    setTimeout(function () { $('#cartClose').focus(); }, 50);
  }
  function closeCart() {
    if (!cartEl.classList.contains('is-open')) return;
    cartEl.classList.remove('is-open'); scrim.classList.remove('is-open'); document.body.classList.remove('is-locked');
    $('#cartToggle').setAttribute('aria-expanded', 'false');
    if (lastFocus) lastFocus.focus();
  }
  UC.openCart = openCart;
  $('#cartToggle').addEventListener('click', openCart);
  $('#cartClose').addEventListener('click', closeCart);
  scrim.addEventListener('click', closeCart);

  function renderCart() {
    var n = UC.cart.count(), badge = $('#cartCount');
    badge.textContent = n; badge.hidden = n === 0;
    $('#cartToggle').setAttribute('aria-label', 'カートを開く（' + n + '点）');
    var body = $('#cartBody'), foot = $('#cartFoot');
    if (!cart.length) {
      body.innerHTML = '<p class="cart__empty">カートは空です。</p>';
      foot.innerHTML = '<a class="btn btn--ghost btn--block" href="products.html">CONTINUE SHOPPING</a>';
      return;
    }
    body.innerHTML = cart.map(function (i, idx) {
      var p = UC.byId(i.id);
      return '<div class="cart-item">' +
        '<a href="' + productUrl(p.id) + '"><img src="' + p.front + '" alt="' + esc(p.name) + '" width="76" height="101"></a>' +
        '<div><a class="cart-item__name" href="' + productUrl(p.id) + '">' + esc(p.name) + '</a>' +
        '<div class="cart-item__meta">' + esc(i.color) + ' / ' + esc(i.size) + '</div>' +
        '<div class="cart-item__row"><div class="qty" role="group" aria-label="数量">' +
          '<button type="button" data-act="dec" data-i="' + idx + '" aria-label="数量を減らす">−</button><span aria-live="polite">' + i.qty + '</span>' +
          '<button type="button" data-act="inc" data-i="' + idx + '" aria-label="数量を増やす">+</button></div>' +
          '<span>' + UC.yen(p.price * i.qty) + '</span></div>' +
        '<button class="link-btn" type="button" data-act="del" data-i="' + idx + '">REMOVE</button></div></div>';
    }).join('');
    foot.innerHTML = '<div class="cart__sum"><span>小計（' + n + '点）</span><strong style="font-weight:400">' + UC.yen(UC.cart.total()) + '</strong></div>' +
      '<p class="cart__note">※ デモサイトのため、決済・注文機能はありません。</p>' +
      '<a class="btn btn--ghost btn--block" href="products.html">CONTINUE SHOPPING</a>';
  }
  // 数量変更・削除（イベント委譲）
  $('#cartBody').addEventListener('click', function (e) {
    var b = e.target.closest('button[data-act]');
    if (!b) return;
    var i = Number(b.dataset.i), act = b.dataset.act;
    if (act === 'inc') cart[i].qty = Math.min(99, cart[i].qty + 1);
    if (act === 'dec') cart[i].qty -= 1;
    if (act === 'del' || cart[i].qty <= 0) cart.splice(i, 1);
    saveCart(cart); renderCart();
  });
  renderCart();

  /* ---------- 共通キー操作 ---------- */
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { closeMenu(); closeCart(); closeSearch(); }
    if (menu.classList.contains('is-open')) trapTab(e, menu);
    if (cartEl.classList.contains('is-open')) trapTab(e, cartEl);
  });

  /* ---------- 準備中リンク（存在しないページへ飛ばさない） ---------- */
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-placeholder]');
    if (b) UC.toast(b.getAttribute('data-placeholder'));
  });

  /* ---------- スクロール時のふわっと表示（控えめ） ---------- */
  UC.observe = function () {
    var els = $$('.reveal:not(.is-in)');
    if (!('IntersectionObserver' in window)) { els.forEach(function (el) { el.classList.add('is-in'); }); return; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -8% 0px' });
    els.forEach(function (el) { io.observe(el); });
  };
  UC.observe();

  UC.esc = esc; UC.$ = $; UC.$$ = $$; UC.productUrl = productUrl; UC.trapTab = trapTab;
})();
