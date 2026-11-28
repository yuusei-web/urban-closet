/* ==========================================================
   URBAN CLOSET - ページ別スクリプト
   body の data-page に応じて、必要な処理だけを実行します。
   ========================================================== */
(function () {
  'use strict';
  var UC = window.UC, $ = UC.$, $$ = UC.$$, esc = UC.esc;
  var page = document.body.getAttribute('data-page');

  /* ---------- 共通：メールアドレスの形式チェック ---------- */
  function validEmail(v) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v); }

  var init = {

    /* ===== トップ：新着4点 + ニュースレター ===== */
    home: function () {
      var list = UC.PRODUCTS.slice().sort(function (a, b) { return b.date.localeCompare(a.date); }).slice(0, 4);
      $('#newArrivals').innerHTML = list.map(UC.card).join('');

      // ニュースレター：実際には送信しない（デモ）。形式チェックのみ
      var form = $('#newsForm'), input = $('#newsEmail'), msg = $('#newsMsg');
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        var v = input.value.trim();
        msg.className = 'msg';
        if (!v) { msg.textContent = 'メールアドレスを入力してください。'; msg.classList.add('is-error'); input.focus(); return; }
        if (!validEmail(v)) { msg.textContent = 'メールアドレスの形式が正しくありません。'; msg.classList.add('is-error'); input.focus(); return; }
        // 登録完了とは表示しない：デモであることを明記
        msg.textContent = '入力内容を受け付けました。※ これはデモ用の画面のため、実際の登録・配信は行われません。';
        msg.classList.add('is-info');
      });
    },

    /* ===== 商品一覧：フィルター / ソート / 検索 ===== */
    products: function () {
      var grid = $('#productGrid'), count = $('#countLine'), sortSel = $('#sortSelect');
      var params = new URLSearchParams(location.search);
      var state = {
        cat: UC.CATEGORIES.indexOf((params.get('cat') || '').toUpperCase()) > -1 ? params.get('cat').toUpperCase() : 'ALL',
        sort: 'new',
        q: params.get('q') || ''
      };

      // カテゴリボタンを生成
      var filters = $('#filters');
      filters.innerHTML = UC.CATEGORIES.map(function (c) {
        return '<button type="button" data-cat="' + c + '" aria-pressed="false">' + c + '</button>';
      }).join('');

      function render() {
        // 1) 検索 + カテゴリで絞り込み
        var list = UC.PRODUCTS.filter(function (p) {
          return (state.cat === 'ALL' || p.category === state.cat) && UC.matches(p, state.q);
        });
        // 2) ソート
        list.sort(function (a, b) {
          if (state.sort === 'low') return a.price - b.price;
          if (state.sort === 'high') return b.price - a.price;
          return b.date.localeCompare(a.date); // 新着順
        });
        // 3) 表示
        $$('button', filters).forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.cat === state.cat)); });
        if (!list.length) {
          grid.innerHTML = '<div class="noresult"><strong>該当する商品が見つかりませんでした</strong>検索条件を変更してお試しください。</div>';
        } else {
          grid.innerHTML = list.map(UC.card).join('');
        }
        count.innerHTML = '<span>' + list.length + ' ITEM' + (list.length === 1 ? '' : 'S') + '</span>' +
          (state.q ? '<span>検索：「' + esc(state.q) + '」</span><button type="button" class="chip" id="clearQ">検索を解除 ×</button>' : '');
        var clr = $('#clearQ');
        if (clr) clr.addEventListener('click', function () {
          state.q = ''; $('#searchInput').value = '';
          history.replaceState(null, '', location.pathname); render();
        });
      }

      filters.addEventListener('click', function (e) {
        var b = e.target.closest('button[data-cat]');
        if (!b) return;
        state.cat = b.dataset.cat; render();
      });
      sortSel.addEventListener('change', function () { state.sort = sortSel.value; render(); });
      // ヘッダーの検索フォームから ?q= で来た場合、同じページ内で即座に反映
      $('#searchForm').addEventListener('submit', function (e) {
        var v = $('#searchInput').value.trim();
        if (!v) return;
        e.preventDefault();
        state.q = v;
        history.replaceState(null, '', '?q=' + encodeURIComponent(v));
        render();
        $('#searchToggle').click();
      });
      render();
    },

    /* ===== 商品詳細：ID に応じて表示を切替 ===== */
    product: function () {
      var root = $('#pdRoot');
      var params = new URLSearchParams(location.search);
      // パラメータ未指定時はデフォルトで 1番目の商品（OVERSIZED T-SHIRT）を表示
      var id = params.get('id') || '1';
      var p = UC.byId(id);

      // 存在しないIDの案内
      if (!p) {
        document.title = '商品が見つかりません | URBAN CLOSET';
        root.innerHTML = '<div class="notfound"><h1>PRODUCT NOT FOUND</h1>' +
          '<p>お探しの商品は見つかりませんでした。<br>URLをご確認いただくか、商品一覧からお選びください。</p>' +
          '<a class="btn" href="products.html">ALL PRODUCTS</a></div>';
        return;
      }
      document.title = p.name + ' | URBAN CLOSET';
      var meta = $('meta[name="description"]'); if (meta) meta.setAttribute('content', p.desc.slice(0, 90));

      var contain = p.fit === 'contain';
      var state = { view: 0, color: p.colors.length === 1 ? p.colors[0] : null, size: p.sizes.length === 1 ? p.sizes[0] : null };

      // サイズガイド表
      var g = p.guide;
      var table = '<div class="table-scroll"><table class="size-table"><thead><tr><th scope="col">サイズ</th>' +
        g.cols.map(function (c) { return '<th scope="col">' + c + '</th>'; }).join('') + '</tr></thead><tbody>' +
        g.sizes.map(function (s) {
          return '<tr><th scope="row">' + s + '</th>' + g.rows[s].map(function (v) { return '<td>' + v + '</td>'; }).join('') + '</tr>';
        }).join('') + '</tbody></table></div><p class="unit">単位：cm（平置き採寸・多少の誤差があります）</p>';

      // 関連商品：同カテゴリ優先で4点
      var others = UC.PRODUCTS.filter(function (x) { return x.id !== p.id; });
      var related = others.filter(function (x) { return x.category === p.category })
        .concat(others.filter(function (x) { return x.category !== p.category })).slice(0, 4);

      root.innerHTML =
        '<nav class="breadcrumb" aria-label="パンくず"><a href="index.html">HOME</a> / <a href="products.html">PRODUCTS</a> / ' + esc(p.en) + '</nav>' +
        '<div class="pd"><div class="pd__gallery">' +
          '<div class="pd__main" id="pdMain" tabindex="0" role="button" aria-label="' + esc(p.name) + ' の画像を拡大表示"><img id="pdMainImg" src="' + p.views[0].src + '" alt="' + esc(p.name) + '" width="800" height="1000"></div>' +
          '<div class="pd__thumbs" id="pdThumbs">' + p.views.map(function (v, i) {
            return '<button class="thumb" type="button" data-i="' + i + '" aria-label="画像' + (i + 1) + '：' + v.label + '" aria-current="' + (i === 0) + '">' +
              '<img class="' + (contain ? 'is-contain' : '') + '" src="' + v.src + '" alt="" width="160" height="200" loading="lazy"' +
              (v.z ? ' style="transform:scale(' + v.z + ');transform-origin:' + v.x + ' ' + v.y + '"' : '') + '></button>';
          }).join('') + '</div></div>' +
        '<div class="pd__info"><p class="pd__brand">URBAN CLOSET</p><h1 class="pd__name">' + esc(p.name) + '</h1><p class="pd__en">' + esc(p.en) + '</p>' +
          '<p class="pd__price">' + UC.yen(p.price) + ' <span style="font-size:11px;color:var(--sub)">（税込）</span></p>' +
          '<p class="pd__desc">' + esc(p.desc) + '</p>' +
          '<div class="opt"><div class="opt__label">COLOR<span id="colorName">' + (state.color || '選択してください') + '</span></div>' +
            '<div class="swatches" role="radiogroup" aria-label="カラー">' + p.colors.map(function (c) {
              return '<button class="swatch" type="button" role="radio" aria-checked="' + (state.color === c) + '" aria-label="' + c + '" data-color="' + c + '" style="--c:' + UC.SWATCH[c] + '"></button>';
            }).join('') + '</div></div>' +
          '<div class="opt"><div class="opt__label">SIZE<span id="sizeName">' + (state.size || '選択してください') + '</span></div>' +
            '<div class="sizes" role="radiogroup" aria-label="サイズ"' + (p.sizes.length === 1 ? ' style="grid-template-columns:repeat(4,1fr)"' : '') + '>' + p.sizes.map(function (s) {
              return '<button class="size" type="button" role="radio" aria-checked="' + (state.size === s) + '" data-size="' + s + '">' + s + '</button>';
            }).join('') + '</div></div>' +
          '<p class="pd__msg" id="pdMsg" role="alert"></p>' +
          '<button class="btn btn--block" id="addCart" type="button">ADD TO CART</button>' +
          '<p class="pd__note">※ デモサイトのため、決済・注文機能はありません。カートへの追加のみ体験できます。</p>' +
        '</div></div>' +
        '<div class="pd-detail"><section><h2>DESCRIPTION</h2><p>' + esc(p.desc) + '</p></section>' +
          '<section><h2>SIZE GUIDE</h2>' + table + '</section></div>' +
        '<section class="section" style="padding-top:clamp(48px,7vw,96px)"><div class="section-head"><h2 class="section-title en">RELATED ITEMS</h2></div>' +
          '<div class="grid grid--4">' + related.map(UC.card).join('') + '</div></section>' +
        '<!-- 商品画像拡大ライトボックス -->' +
        '<div class="lightbox" id="pdLightbox" role="dialog" aria-modal="true" aria-label="商品写真の拡大表示">' +
          '<div class="lightbox__stage"><img id="pdLbImg" src="" alt=""></div>' +
          '<button class="lb-btn lb-close" id="pdLbClose" type="button" aria-label="閉じる"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19"/></svg></button>' +
        '</div>';

      // サムネイル切替（拡大ディテールは同じ画像を拡大表示）
      var mainImg = $('#pdMainImg');
      function showView(i) {
        var v = p.views[i];
        state.view = i;
        mainImg.style.opacity = 0;
        setTimeout(function () {
          mainImg.src = v.src;
          mainImg.className = contain ? 'is-contain' : '';
          mainImg.style.transformOrigin = v.z ? v.x + ' ' + v.y : '50% 50%';
          mainImg.style.transform = v.z && !contain ? 'scale(' + v.z + ')' : 'none';
          mainImg.alt = p.name + '（' + v.label + '）';
          mainImg.style.opacity = 1;
        }, 150);
        $$('.thumb').forEach(function (t, k) { t.setAttribute('aria-current', String(k === i)); });
      }
      $('#pdThumbs').addEventListener('click', function (e) {
        var b = e.target.closest('.thumb'); if (b) showView(Number(b.dataset.i));
      });
      if (contain) { mainImg.classList.add('is-contain'); }

      // メイン画像クリックで拡大ライトボックスを表示
      var pdLb = $('#pdLightbox');
      var pdLbImg = $('#pdLbImg');
      var pdLbClose = $('#pdLbClose');
      var pdOpener = null;

      function openZoom() {
        pdOpener = document.activeElement;
        var currentView = p.views[state.view] || p.views[0];
        pdLbImg.src = currentView.src;
        pdLbImg.alt = p.name + '（' + currentView.label + '）';
        pdLb.classList.add('is-open');
        document.body.classList.add('is-locked');
        pdLbClose.focus();
      }

      function closeZoom() {
        if (!pdLb.classList.contains('is-open')) return;
        pdLb.classList.remove('is-open');
        document.body.classList.remove('is-locked');
        if (pdOpener) pdOpener.focus();
      }

      var pdMain = $('#pdMain');
      pdMain.addEventListener('click', openZoom);
      pdMain.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openZoom();
        }
      });
      pdLbClose.addEventListener('click', closeZoom);
      pdLb.addEventListener('click', function (e) {
        if (e.target === pdLb || e.target.classList.contains('lightbox__stage')) closeZoom();
      });
      document.addEventListener('keydown', function (e) {
        if (!pdLb.classList.contains('is-open')) return;
        if (e.key === 'Escape') closeZoom();
        UC.trapTab(e, pdLb);
      });

      // ラジオ形式のボタン（カラー / サイズ）
      function pick(selector, attr, key, labelEl) {
        $$(selector).forEach(function (b) {
          b.addEventListener('click', function () {
            state[key] = b.getAttribute(attr);
            $$(selector).forEach(function (o) { o.setAttribute('aria-checked', String(o === b)); });
            $(labelEl).textContent = state[key];
            $('#pdMsg').textContent = '';
          });
        });
      }
      pick('.swatch', 'data-color', 'color', '#colorName');
      pick('.size', 'data-size', 'size', '#sizeName');

      // カートに追加（未選択なら案内を表示）
      $('#addCart').addEventListener('click', function () {
        var msg = $('#pdMsg');
        if (!state.color && !state.size) { msg.textContent = 'カラーとサイズを選択してください。'; return; }
        if (!state.color) { msg.textContent = 'カラーを選択してください。'; return; }
        if (!state.size) { msg.textContent = 'サイズを選択してください。'; return; }
        msg.textContent = '';
        UC.cart.add(p.id, state.color, state.size, 1);
        UC.openCart();
      });
    },

    /* ===== ルックブック：マソンリー + ライトボックス ===== */
    lookbook: function () {
      var items = UC.LOOKBOOK;
      var wrap = $('#masonry');
      wrap.innerHTML = items.map(function (it, i) {
        var cls = it.mono ? ' class="is-mono"' : '';
        return '<button type="button" data-i="' + i + '" aria-label="写真' + (i + 1) + 'を拡大表示"><img' + cls + ' src="' + it.src + '" alt="' + esc(it.alt) + '" width="' + it.w + '" height="' + it.h + '" loading="' + (i < 3 ? 'eager' : 'lazy') + '"></button>';
      }).join('');

      var lb = $('#lightbox'), img = $('#lbImg'), cnt = $('#lbCount');
      var cur = 0, opener = null;
      function show(i, swap) {
        cur = (i + items.length) % items.length;
        var it = items[cur];
        var apply = function () {
          img.src = it.src; img.alt = it.alt;
          if (it.mono) { img.classList.add('is-mono'); } else { img.classList.remove('is-mono'); }
          cnt.textContent = (cur + 1) + ' / ' + items.length;
          img.classList.remove('is-swap');
        };
        if (swap) { img.classList.add('is-swap'); setTimeout(apply, 200); } else { apply(); }
      }
      function open(i) {
        opener = document.activeElement;
        show(i, false);
        lb.classList.add('is-open'); document.body.classList.add('is-locked');
        $('#lbClose').focus();
      }
      function close() {
        if (!lb.classList.contains('is-open')) return;
        lb.classList.remove('is-open'); document.body.classList.remove('is-locked');
        if (opener) opener.focus();
      }
      wrap.addEventListener('click', function (e) {
        var b = e.target.closest('button[data-i]'); if (b) open(Number(b.dataset.i));
      });
      $('#lbClose').addEventListener('click', close);
      $('#lbPrev').addEventListener('click', function () { show(cur - 1, true); });
      $('#lbNext').addEventListener('click', function () { show(cur + 1, true); });
      // 背景（画像の外側）をクリックで閉じる
      lb.addEventListener('click', function (e) { if (e.target === lb || e.target.classList.contains('lightbox__stage')) close(); });
      document.addEventListener('keydown', function (e) {
        if (!lb.classList.contains('is-open')) return;
        if (e.key === 'Escape') close();
        if (e.key === 'ArrowLeft') show(cur - 1, true);
        if (e.key === 'ArrowRight') show(cur + 1, true);
        UC.trapTab(e, lb);
      });
    },

    /* ===== お問い合わせ：入力チェック + FAQ ===== */
    contact: function () {
      var form = $('#contactForm'), result = $('#formResult');
      var rules = {
        name: function (v) { return v.trim() ? '' : 'お名前を入力してください。'; },
        email: function (v) {
          if (!v.trim()) return 'メールアドレスを入力してください。';
          return validEmail(v.trim()) ? '' : 'メールアドレスの形式が正しくありません。';
        },
        type: function (v) { return v ? '' : 'お問い合わせ種別を選択してください。'; },
        message: function (v) {
          if (!v.trim()) return 'お問い合わせ内容を入力してください。';
          return v.trim().length < 10 ? '10文字以上で入力してください。' : '';
        }
      };
      function check(name) {
        var el = form.elements[name], field = el.closest('.field');
        var err = rules[name](el.value);
        field.classList.toggle('is-invalid', !!err);
        $('.err', field).textContent = err;
        el.setAttribute('aria-invalid', String(!!err));
        return !err;
      }
      Object.keys(rules).forEach(function (n) {
        form.elements[n].addEventListener('blur', function () { check(n); });
        form.elements[n].addEventListener('input', function () { if (form.elements[n].closest('.field').classList.contains('is-invalid')) check(n); });
      });
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        var firstBad = null;
        Object.keys(rules).forEach(function (n) { if (!check(n) && !firstBad) firstBad = n; });
        result.className = 'msg';
        if (firstBad) { result.textContent = '入力内容をご確認ください。'; result.classList.add('is-error'); form.elements[firstBad].focus(); return; }
        // 実際には送信しない（デモ）。送信完了とは表示しない
        result.textContent = '入力内容に問題はありません。※ これはデモ用のフォームのため、実際には送信されていません。';
        result.classList.add('is-info');
      });

      // FAQ アコーディオン（開いている項目は aria-expanded で明示）
      $$('.faq__q').forEach(function (q) {
        q.addEventListener('click', function () {
          var item = q.closest('.faq__item'), open = !item.classList.contains('is-open');
          item.classList.toggle('is-open', open);
          q.setAttribute('aria-expanded', String(open));
          $('.faq__a', item).setAttribute('aria-hidden', String(!open));
        });
      });
    }
  };

  if (init[page]) init[page]();
  UC.observe();
})();
