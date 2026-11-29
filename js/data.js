/* ==========================================================
   URBAN CLOSET - 共通データ
   一覧 / 詳細 / 関連商品 / 検索 / カートはすべてここを参照します。
   画像を差し替える場合は、このファイルのパスだけ変更すればOKです。
   ========================================================== */
(function () {
  'use strict';

  // サイズ表を組み立てる補助関数（基準値 + サイズごとの増分）
  function table(cols, base, step) {
    var sizes = ['S', 'M', 'L', 'XL'];
    var rows = {};
    sizes.forEach(function (s, i) {
      rows[s] = base.map(function (b, j) { return b + step[j] * i; });
    });
    return { cols: cols, sizes: sizes, rows: rows };
  }
  var TOPS_COLS = ['着丈', '身幅', '肩幅', '袖丈'];
  var BTM_COLS = ['ウエスト', '総丈', '股上', '股下', 'わたり幅'];

  // 商品画像：front=正面 / alt=別アングル（ない商品は拡大ディテールで代用）
  var P = 'assets/img/products/';

  var PRODUCTS = [
    {
      id: 1, name: 'オーバーサイズTシャツ', en: 'OVERSIZED TEE', category: 'TOPS', price: 6500, date: '2025-03-28',
      colors: ['Black', 'White', 'Gray', 'Olive'], sizes: ['S', 'M', 'L', 'XL'],
      front: P + 'p01_front.jpg', alt: P + 'p01_alt.jpg',
      desc: '肉厚でハリのあるコットン天竺を使用した、ドロップショルダーのTシャツです。ゆとりのあるシルエットで、一枚でもインナーとしても品よく収まります。ネックは詰め気味に仕上げ、きちんと感を残しました。',
      guide: table(TOPS_COLS, [68, 56, 52, 22], [2, 2, 2, 1])
    },
    {
      id: 2, name: 'ワイドテーパードパンツ', en: 'WIDE TAPERED PANTS', category: 'BOTTOMS', price: 12000, date: '2025-03-22',
      colors: ['Gray', 'Black'], sizes: ['S', 'M', 'L', 'XL'],
      front: P + 'p02_front.jpg', alt: P + 'p02_alt.jpg',
      desc: '腰回りにゆとりを持たせ、裾に向かって細くなるテーパードシルエットのパンツです。ウール調の落ち着いた風合いで、カジュアルにもきれいめにも合わせやすい一本です。',
      guide: table(BTM_COLS, [70, 96, 31, 68, 33], [4, 1, 0.5, 1, 1.5])
    },
    {
      id: 3, name: 'リネンシャツ', en: 'LINEN SHIRT', category: 'TOPS', price: 9800, date: '2025-03-25',
      colors: ['White', 'Beige'], sizes: ['S', 'M', 'L', 'XL'],
      front: P + 'p03_front.jpg', alt: P + 'p03_alt.jpg',
      desc: '通気性に優れたリネン混素材のシャツです。さらりとした肌触りと自然なシワ感が特徴で、春から夏の軽い羽織りとしても活躍します。袖はロールアップしても様になる長さに設計しています。',
      guide: table(TOPS_COLS, [72, 56, 49, 60], [2, 2, 1.5, 1.5])
    },
    {
      id: 4, name: 'コーチジャケット', en: 'COACH JACKET', category: 'OUTERWEAR', price: 18000, date: '2025-03-26',
      colors: ['Black', 'Navy'], sizes: ['S', 'M', 'L', 'XL'],
      front: P + 'p04_front.jpg', alt: P + 'p04_alt.jpg',
      desc: '軽量で扱いやすいナイロン素材のコーチジャケットです。スナップボタンの前開きとシンプルなデザインで、季節の変わり目の一枚として重宝します。裾のドローコードでシルエットを調整できます。',
      guide: table(TOPS_COLS, [70, 58, 52, 61], [2, 2, 2, 1.5])
    },
    {
      id: 5, name: 'クロップドフーディ', en: 'CROPPED HOODIE', category: 'TOPS', price: 11000, date: '2025-03-20',
      colors: ['Gray', 'Black', 'Brown'], sizes: ['S', 'M', 'L', 'XL'],
      front: P + 'p05_front.jpg', alt: P + 'p05_alt.jpg',
      desc: '程よい厚みの裏毛素材を使った、着丈短めのフーディです。ワイドなボトムスとバランスよく合わせられ、ユニセックスで着られるシルエットに仕上げました。裾はカットオフ仕様です。',
      guide: table(TOPS_COLS, [55, 60, 54, 58], [2, 2, 2, 1.5])
    },
    {
      id: 6, name: 'カーゴパンツ', en: 'CARGO PANTS', category: 'BOTTOMS', price: 14500, date: '2025-03-18',
      colors: ['Black', 'Olive'], sizes: ['S', 'M', 'L', 'XL'],
      front: P + 'p06_front.jpg', alt: P + 'p06_alt.jpg',
      desc: '丈夫なコットンツイルで仕立てた、ストレートシルエットのカーゴパンツです。サイドのポケットは実用性を保ちつつ、主張しすぎない大きさにしています。日常使いしやすい定番の一本です。',
      guide: table(BTM_COLS, [72, 98, 30, 70, 31], [4, 1, 0.5, 1, 1.5])
    },
    {
      id: 7, name: 'ドローストリングバッグ', en: 'DRAWSTRING BAG', category: 'ACCESSORIES', price: 5500, date: '2025-03-12',
      colors: ['Black', 'Olive'], sizes: ['FREE'],
      front: P + 'p07_front.jpg', alt: P + 'p07_alt.jpg',
      desc: '軽量なナイロン素材のドローストリングバッグです。口をキュッと絞るだけで開閉でき、リュックとしても肩掛けとしても使えます。街歩きや小旅行にちょうどよい容量です。',
      guide: { cols: ['高さ', '幅', 'マチ', 'ひも長さ'], sizes: ['FREE'], rows: { FREE: [42, 33, 10, 75] } }
    },
    {
      id: 8, name: 'ステンカラーコート', en: 'BALMACAAN COAT', category: 'OUTERWEAR', price: 28000, date: '2025-03-10',
      colors: ['Beige', 'Gray'], sizes: ['S', 'M', 'L', 'XL'],
      front: P + 'p08_front.jpg', alt: P + 'p08_alt.jpg',
      desc: '落ち着いたグレージュ系のカラーで仕立てた、ロング丈のステンカラーコートです。ラグランスリーブで肩まわりにゆとりがあり、中にニットを重ねても快適です。長く着られる定番のアウターです。',
      guide: table(TOPS_COLS, [100, 58, 50, 62], [2, 2, 2, 1.5])
    },
    {
      id: 9, name: 'リブニットベスト', en: 'RIBBED KNIT VEST', category: 'TOPS', price: 8800, date: '2025-03-08',
      colors: ['Gray', 'Beige'], sizes: ['S', 'M', 'L', 'XL'],
      front: P + 'p09_front.jpg', alt: P + 'p09_alt.jpg',
      desc: '立体感のあるリブ編みのニットベストです。シャツやTシャツに重ねるだけで、コーディネートに奥行きが生まれます。ゆったりとしたサイズ感で、男女問わず着ていただけます。',
      guide: table(TOPS_COLS.slice(0, 3), [64, 54, 42], [2, 2, 2])
    },
    {
      id: 10, name: 'ナイロンショーツ', en: 'NYLON SHORTS', category: 'BOTTOMS', price: 7200, date: '2025-03-06',
      colors: ['Black', 'Gray', 'Olive'], sizes: ['S', 'M', 'L', 'XL'],
      front: P + 'p10_front.jpg', alt: P + 'p10_alt.jpg',
      desc: '軽くて乾きやすいナイロン素材のショーツです。ウエストはゴムとドローコードで調整でき、サイドに入ったスリットが動きやすさを高めます。日常の街着にも、軽い運動にも。',
      guide: table(BTM_COLS, [66, 46, 30, 18, 33], [4, 1, 0.5, 0.5, 1.5])
    },
    {
      id: 11, name: 'ロゴキャップ', en: 'LOGO CAP', category: 'ACCESSORIES', price: 4800, date: '2025-03-04',
      colors: ['White', 'Black'], sizes: ['FREE'],
      front: P + 'p11_front.jpg', alt: null, fit: 'contain',
      desc: 'クセのないシンプルなシェイプのキャップです。後ろのアジャスターでサイズ調整ができ、男女問わず被っていただけます。モノトーンのコーディネートのアクセントとして取り入れやすいアイテムです。',
      guide: { cols: ['頭周り', 'ツバ長さ', '深さ'], sizes: ['FREE'], rows: { FREE: [56, 7.5, 11] } }
    },
    {
      id: 12, name: 'レイヤードロンT', en: 'LAYERED LONG TEE', category: 'TOPS', price: 7800, date: '2025-03-02',
      colors: ['White', 'Navy'], sizes: ['S', 'M', 'L', 'XL'],
      front: P + 'p12_front.jpg', alt: P + 'p12_alt.jpg',
      desc: '半袖Tシャツの下から長袖がのぞく、重ね着風のデザインです。一枚で着るだけで今っぽいレイヤードスタイルが完成します。やや厚手のコットンで、季節の変わり目にもおすすめです。',
      guide: table(TOPS_COLS, [67, 54, 49, 60], [2, 2, 2, 1.5])
    }
  ];

  // 詳細ページ用のビュー（正面 / 別アングル / 拡大ディテール）を生成
  PRODUCTS.forEach(function (p) {
    p.views = [{ src: p.front, label: 'FRONT' }];
    if (p.alt) { p.views.push({ src: p.alt, label: 'STYLING' }); }
    var zooms = p.alt
      ? [{ z: 1.9, x: '50%', y: '18%', label: 'DETAIL 1' }, { z: 1.9, x: '50%', y: '78%', label: 'DETAIL 2' }]
      : [{ z: 1.7, x: '28%', y: '30%', label: 'DETAIL 1' }, { z: 1.7, x: '72%', y: '55%', label: 'DETAIL 2' }, { z: 1.6, x: '50%', y: '80%', label: 'DETAIL 3' }];
    zooms.forEach(function (z) { p.views.push({ src: p.front, z: z.z, x: z.x, y: z.y, label: z.label }); });
    p.views = p.views.slice(0, 4);
  });

  // カラースウォッチの色（商品写真の実際の色味に近づけた値）
  var SWATCH = { Black: '#1C1C1C', White: '#FFFFFF', Gray: '#A8A59E', Beige: '#C9B79C', Brown: '#8B735F', Olive: '#73785B', Navy: '#263746' };

  // 編集系画像（ルックブック）
  var E = 'assets/img/editorial/';
  var LOOKBOOK = [
    { src: E + 'look-2.jpg',     w: 1200, h: 1800, alt: 'キャメルのジャケットを羽織り、スツールに腰かけるスタイリング' },
    { src: E + 'look-navy.jpg',  w: 1600, h: 1073, alt: 'ネイビーのロングコートにベージュのマフラーを合わせた街のスナップ' },
    { src: E + 'look-3.jpg',     w: 1200, h: 1408, alt: 'ブラウンのレザージャケットを着た男性のポートレート' },
    { src: E + 'look-5.jpg',     w: 1200, h: 800,  alt: 'ベージュやブラウンの服が並ぶショップのラック' },
    { src: E + 'look-olive.jpg', w: 1073, h: 1600, alt: 'オリーブのフィールドジャケットで街を歩く人物' },
    { src: E + 'look-6.jpg',     w: 1200, h: 1801, alt: '白い布の上に置かれた黒いレザージャケット', mono: true },
    { src: E + 'look-4.jpg',     w: 1200, h: 1800, alt: '白いTシャツにキャップを合わせた、緑を背景にしたスタイリング' },
    { src: E + 'look-9.jpg',     w: 1200, h: 800,  alt: '白やベージュの洋服が掛かったラック' },
    { src: E + 'look-7.jpg',     w: 1200, h: 1800, alt: 'ハンガーに掛けられた黒いTシャツ', mono: true }
  ];

  window.UC = {
    PRODUCTS: PRODUCTS,
    SWATCH: SWATCH,
    LOOKBOOK: LOOKBOOK,
    CATEGORIES: ['ALL', 'TOPS', 'BOTTOMS', 'OUTERWEAR', 'ACCESSORIES'],
    byId: function (id) {
      id = Number(id);
      return PRODUCTS.filter(function (p) { return p.id === id; })[0] || null;
    },
    yen: function (n) { return '¥' + Number(n).toLocaleString('ja-JP'); }
  };
})();
