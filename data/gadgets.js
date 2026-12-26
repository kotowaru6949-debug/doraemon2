window.DORA2_DATA = window.DORA2_DATA || {};

window.DORA2_DATA.gadgets = [
  // ===== 最初・増築で入手 =====
  {
    id: 'g-timecamera',
    name: 'タイムカメラと現像機',
    category: '最初・増築',
    howToGet: '最初から所持',
    effect: '特定のイベントで見た「思い出の写真」をボードで振り返ることができる。',
    priority: '通常'
  },
  {
    id: 'g-moshimo',
    name: 'もしもボックス',
    category: '最初・増築',
    howToGet: '最初から所持（自宅の地下）',
    effect: '過去のイベントをもう一度再生して楽しめる（※牧場名・ペット名の変更は不可）。',
    priority: '通常'
  },
  {
    id: 'g-itodenwa',
    name: '糸なし糸でんわ',
    category: '最初・増築',
    howToGet: '最初から所持',
    effect: 'オフライン2人用プレイを開始し、家族や友達と一緒に牧場生活を楽しめる。',
    priority: '通常'
  },
  {
    id: 'g-timetv',
    name: 'タイムテレビ',
    category: '最初・増築',
    howToGet: '自宅を増築する',
    effect: '出会いの広場へ行かなくても、町内掲示板・交流掲示板・牧場見学板を確認できる。',
    priority: 'おすすめ'
  },
  {
    id: 'g-weatherbox',
    name: 'お天気ボックス',
    category: '最初・増築',
    howToGet: '自宅を最大まで増築後',
    effect: '専用の「お天気カード」を使って翌日の天気を変更できる。雨限定のスッポン狙いにも！',
    priority: 'おすすめ'
  },
  {
    id: 'g-timefuroshiki',
    name: 'タイムふろしき',
    category: '最初・増築',
    howToGet: 'ニワトリ小屋を増築する',
    effect: 'ニワトリのタマゴに使うと、ヒヨコが生まれるまでの時間を短縮できる。',
    priority: '通常'
  },

  // ===== 作物収穫数で入手 =====
  {
    id: 'g-tazunebito',
    name: 'たずね人ステッキ',
    category: '作物収穫数',
    howToGet: '作物を3種類収穫する',
    effect: '会いたい住人のいる方向を、ステッキが倒れて教えてくれる。プレゼント巡りに便利！',
    priority: 'おすすめ'
  },
  {
    id: 'g-kikansha',
    name: '人間機関車セット',
    category: '作物収穫数',
    howToGet: '作物を6種類収穫する',
    effect: '通常よりもずっと速いスピードで移動できる（※使用中は調べる等の操作は不可）。',
    priority: 'おすすめ'
  },
  {
    id: 'g-zurashinbo',
    name: 'ずらしんぼ',
    category: '作物収穫数',
    howToGet: '作物を8種類収穫する',
    effect: '畑の作物や果樹をそのまま別の場所へ移動できる。牧場のレイアウト変更に神アイテム！',
    priority: 'おすすめ'
  },
  {
    id: 'g-nobiiru',
    name: 'ノビール水道管',
    category: '作物収穫数',
    howToGet: '作物を13種類収穫する',
    effect: '好きな場所に設置してジョーロの水くみ場を増やせる。水やり時短に超便利！',
    priority: '最優先'
  },
  {
    id: 'g-chichuu',
    name: '地中つりざお',
    category: '作物収穫数',
    howToGet: '作物を22種類収穫する',
    effect: '水辺以外の地面からでも釣りを楽しめるようになる不思議な釣りざお。',
    priority: '通常'
  },

  // ===== ストーリー・イベント =====
  {
    id: 'g-dokodemodoor',
    name: 'どこでもドア',
    category: 'ストーリー・イベント',
    howToGet: '1年目夏頃、イベント進行で入手',
    effect: 'イリマ星の各エリアへ一瞬でワープできる！移動時間が激減し、全攻略の効率が跳ね上がる。',
    priority: '最優先'
  },
  {
    id: 'g-supergloves',
    name: 'スーパー手ぶくろ',
    category: 'ストーリー・イベント',
    howToGet: '1年目夏中旬のイベントで入手',
    effect: '種を広範囲（チャージで3×3マス等）にまとめてまける必須級の農作業道具！',
    priority: '最優先'
  },
  {
    id: 'g-sparepocket',
    name: 'スペアポケット',
    category: 'ストーリー・イベント',
    howToGet: '本編クリア後などのやり込み要素',
    effect: 'どこからでも倉庫や出荷箱を開閉できる、終盤最強の快適ひみつ道具！',
    priority: '最優先'
  },
  {
    id: 'g-ishikoro',
    name: '石ころぼうし',
    category: 'ストーリー・イベント',
    howToGet: 'ストーリー・イベント進行',
    effect: '気づかれにくくなる。逃げる虫（カラスアゲハやトノサマバッタ等）を捕獲する時にも話題。',
    priority: '通常'
  },

  // ===== コロボックルショップ（金属のかけら交換） =====
  {
    id: 'g-seasoncan',
    name: '季節カンヅメ（はる・なつ・あき・ふゆ）',
    category: 'コロボックルショップ',
    howToGet: '妖精の泉で金属のかけらと交換',
    effect: '温室の中の季節を好きな季節に変更できる。年中好きな作物を育て放題！',
    priority: '最優先'
  },
  {
    id: 'g-weathercard',
    name: 'お天気カード（晴れ・くもり・雨）',
    category: 'コロボックルショップ',
    howToGet: '妖精の泉で金属のかけらと交換',
    effect: 'お天気ボックスと組み合わせて翌日の天気を自在に操作。台風対策や雨限定魚狙いに。',
    priority: 'おすすめ'
  },
  {
    id: 'g-gradeup',
    name: 'グレードアップえき',
    category: 'コロボックルショップ',
    howToGet: '妖精の泉で金属のかけらと交換',
    effect: '一定時間、すべての道具性能が最大で金ランクまで1段階アップする！',
    priority: 'おすすめ'
  },
  {
    id: 'g-akuundia',
    name: '悪運ダイヤ',
    category: 'コロボックルショップ',
    howToGet: '妖精の泉で金属のかけらと交換',
    effect: '一定時間、体力が減らなくなる。採掘場で一気に潜りたい時などに超強力！',
    priority: '最優先'
  },
  {
    id: 'g-attogungun',
    name: 'アットグングン',
    category: 'コロボックルショップ',
    howToGet: '妖精の泉で金属のかけらと交換',
    effect: '畑の作物や果樹に使うと成長を一気に促進できる。コンテスト前の追い込みにも。',
    priority: 'おすすめ'
  },
  {
    id: 'g-hatake',
    name: '畑のレストラン',
    category: 'コロボックルショップ',
    howToGet: '妖精の泉で金属のかけらと交換',
    effect: '畑に植えると一定期間後にランダムで料理が1個実る！',
    priority: '通常'
  },
  {
    id: 'g-genkibomb',
    name: '元気の出る爆弾',
    category: 'コロボックルショップ',
    howToGet: '妖精の泉で金属のかけらと交換',
    effect: '使うと体力が全回復する頼れる回復アイテム。',
    priority: 'おすすめ'
  },
  {
    id: 'g-tsukinotsuki',
    name: 'ツキの月',
    category: 'コロボックルショップ',
    howToGet: '妖精の泉で金属のかけらと交換',
    effect: '一定時間、採掘や釣りでレアなアイテム・魚が出やすくなる！',
    priority: 'おすすめ'
  },
  {
    id: 'g-keronpass',
    name: 'ケロンパス',
    category: 'コロボックルショップ',
    howToGet: '妖精の泉で金属のかけらと交換',
    effect: '疲れを癒やし、牧場作業や長時間の活動で頼りになる便利なひみつ道具。',
    priority: '通常'
  },
  {
    id: 'g-miniamagumo',
    name: 'ミニ雨雲',
    category: 'コロボックルショップ',
    howToGet: '妖精の泉で金属のかけらと交換',
    effect: '畑の上などに雨を降らせ、水やりの手間を減らしてくれる。',
    priority: 'おすすめ'
  }
];
