window.DORA2_DATA = window.DORA2_DATA || {};

window.DORA2_DATA.utensils = [
  { name: '鍋セット', price: 4000, shop: 'ローバーダイニング', note: 'カレー・シチュー・おでん・茶わん蒸しなど定番料理が豊富。最優先候補！' },
  { name: 'フライパン', price: 3800, shop: 'ローバーダイニング', note: 'お好み焼き・野菜いため・マカロニ＆チーズ・魚ソテーなど。' },
  { name: 'オーブン', price: 3600, shop: 'ローバーダイニング', note: '焼きいも・チーズケーキ・オニオングラタンスープ・アップルパイなど好物＆金策向け！' },
  { name: 'あわ立て器', price: 2400, shop: 'ローバーダイニング', note: 'プリン・ショートケーキ・いちごミルク・グリーンポタージュ用。' },
  { name: 'めん棒', price: 2100, shop: 'ローバーダイニング', note: '金策で人気のクッキーやうどん・サラダパスタを作るための器具。' },
  { name: '器具なし', price: 0, shop: '最初から使える', note: 'どら焼き・サンドイッチ・はるサラダなど。キッチン解放直後から作れる！' }
];

window.DORA2_DATA.recipes = [
  // ===== 鍋セット =====
  {
    id: 'r-curry',
    name: 'カレー',
    utensil: '鍋セット',
    ingredients: ['じゃがいも', 'たまねぎ', 'かぼちゃ', 'にんじん', 'スパイス'],
    bonus: 'はちみつ',
    tags: ['大好物', '体力回復'],
    note: 'ジャイアンの大好物。材料が多くなるが満足感抜群の定番メニュー。'
  },
  {
    id: 'r-stew',
    name: 'シチュー',
    utensil: '鍋セット',
    ingredients: ['じゃがいも', 'カリフラワー', 'かぼちゃ', 'ミルク'],
    bonus: '',
    tags: ['大好物'],
    note: 'ジャイアンの大好物。2年目春のカリフラワーを育てておくと作りやすい。'
  },
  {
    id: 'r-tempura',
    name: 'てんぷら',
    utensil: '鍋セット',
    ingredients: ['かぼちゃ', 'なす', 'まいたけ', '小麦粉', '油'],
    bonus: 'エビ',
    tags: ['好物'],
    note: 'ドラえもんの好物。秋のきのこ採取と小麦粉・油を組み合わせる。'
  },
  {
    id: 'r-ratatouille',
    name: 'ラタトゥイユ',
    utensil: '鍋セット',
    ingredients: ['たまねぎ', 'トマト', 'なす', 'ピーマン'],
    bonus: 'にんじん',
    tags: ['大好物'],
    note: 'ベルの大好物。夏〜秋の野菜をまとめて消費できる。'
  },
  {
    id: 'r-potaufeu',
    name: 'ポトフ',
    utensil: '鍋セット',
    ingredients: ['じゃがいも', 'にんじん', 'ブロッコリー'],
    bonus: 'たまねぎ',
    tags: ['大好物'],
    note: 'オリバーの大好物。比較的少ない材料で作れる。'
  },
  {
    id: 'r-chawanmushi',
    name: '茶わん蒸し',
    utensil: '鍋セット',
    ingredients: ['きのこ', 'まつたけ', 'タマゴ'],
    bonus: 'エビ',
    tags: ['大好物'],
    note: 'シルフの大好物。秋のまつたけは大切に取っておこう！'
  },
  {
    id: 'r-oden',
    name: 'おでん',
    utensil: '鍋セット',
    ingredients: ['じゃがいも', 'だいこん', 'タマゴ'],
    bonus: 'しいたけ',
    tags: ['大好物'],
    note: 'ゴンゴン親方の大好物。冬の定番料理で材料も手頃。'
  },
  {
    id: 'r-loachpot',
    name: 'ドジョウ鍋',
    utensil: '鍋セット',
    ingredients: ['ドジョウ', 'ごぼう', 'たまねぎ', 'タマゴ'],
    bonus: 'しいたけ',
    tags: ['魚料理'],
    note: 'ふれあい川で釣れるドジョウを活用する鍋料理。'
  },
  {
    id: 'r-acquapazza',
    name: 'アクアパッツァ',
    utensil: '鍋セット',
    ingredients: ['アジ', 'イカ', 'トマト', 'ピーマン', '油'],
    bonus: '',
    tags: ['魚料理'],
    note: 'ザクザク浜辺の魚介と夏・秋野菜を組み合わせる一皿。'
  },
  {
    id: 'r-ajillo',
    name: 'アヒージョ',
    utensil: '鍋セット',
    ingredients: ['しいたけ', 'イカ', 'きくらげ', 'まいたけ', 'タコ'],
    bonus: '',
    tags: ['魚料理'],
    note: 'きのこ3種とイカ・タコを使う豪華なアヒージョ。'
  },

  // ===== フライパン =====
  {
    id: 'r-okonomiyaki',
    name: 'お好み焼き',
    utensil: 'フライパン',
    ingredients: ['キャベツ', '小麦粉', 'タマゴ', 'マヨネーズ'],
    bonus: 'チーズ',
    tags: ['大好物'],
    note: 'トトンの大好物。2年目春のキャベツ収穫とマヨネーズメーカーがあると楽。'
  },
  {
    id: 'r-maccheese',
    name: 'マカロニ＆チーズ',
    utensil: 'フライパン',
    ingredients: ['小麦粉', 'チーズ'],
    bonus: 'バター',
    tags: ['大好物', '簡単'],
    note: 'ガガンの大好物！基本材料が2つだけでとても作りやすい。'
  },
  {
    id: 'r-yasaiitame',
    name: '野菜いため',
    utensil: 'フライパン',
    ingredients: ['キャベツ', 'にんじん', 'ピーマン', '油'],
    bonus: '',
    tags: ['大好物'],
    note: 'ポピーの大好物。定番野菜で作れる。'
  },
  {
    id: 'r-sansaitamago',
    name: '山菜のタマゴとじ',
    utensil: 'フライパン',
    ingredients: ['タマゴ', 'つくし', 'ぜんまい'],
    bonus: '',
    tags: ['序盤向け'],
    note: '春の山菜とタマゴだけで作れる序盤の頼もしい一品。'
  },
  {
    id: 'r-happosai',
    name: '八宝菜',
    utensil: 'フライパン',
    ingredients: ['にんじん', 'はくさい', 'たけのこ', 'しいたけ'],
    bonus: '',
    tags: ['体力回復'],
    note: 'はくさいと採集物を活用した中華定番。'
  },
  {
    id: 'r-escabeche',
    name: 'エスカベッシュ',
    utensil: 'フライパン',
    ingredients: ['にんじん', 'たまねぎ', 'カワハギ', 'ヨーグルト'],
    bonus: 'パプリカ',
    tags: ['魚料理'],
    note: '春に海で釣れるカワハギとヨーグルトで作る洋風南蛮漬け。'
  },
  {
    id: 'r-fishsaute',
    name: 'サケ・タチウオのソテー',
    utensil: 'フライパン',
    ingredients: ['サケ', 'バター'],
    bonus: '',
    tags: ['大好物', '魚料理'],
    note: 'ガレッド店主の大好物！サケ（またはタチウオ）をバターでソテー。'
  },
  {
    id: 'r-floundermeuniere',
    name: 'ヒラメのムニエル',
    utensil: 'フライパン',
    ingredients: ['ヒラメ', '小麦粉', 'バター'],
    bonus: '',
    tags: ['大好物', '魚料理'],
    note: 'オリの大好物。春にザクザク浜辺でヒラメを釣って作ろう。'
  },

  // ===== オーブン =====
  {
    id: 'r-yakiimo',
    name: '焼きいも',
    utensil: 'オーブン',
    ingredients: ['さつまいも'],
    bonus: '',
    tags: ['大好物', '金策おすすめ', '簡単'],
    note: '材料はさつまいも1個だけ！しずかの大好物かつ秋の最強コスパ加工。'
  },
  {
    id: 'r-applepie',
    name: 'アップルパイ',
    utensil: 'オーブン',
    ingredients: ['りんご', '小麦粉', 'はちみつ', 'バター'],
    bonus: 'タマゴ',
    tags: ['スイーツ'],
    note: '養蜂箱のはちみつと果樹のりんごを組み合わせる人気スイーツ。'
  },
  {
    id: 'r-oniongratin',
    name: 'オニオングラタンスープ',
    utensil: 'オーブン',
    ingredients: ['たまねぎ', 'チーズ', 'パン'],
    bonus: 'バター',
    tags: ['大好物'],
    note: 'スネ夫の大好物。材料が揃えやすく、夏以降は定番プレゼントに。'
  },
  {
    id: 'r-cheesecake',
    name: 'チーズケーキ',
    utensil: 'オーブン',
    ingredients: ['小麦粉', 'チーズ', 'ミルク'],
    bonus: 'レモン',
    tags: ['大好物', 'スイーツ'],
    note: 'しずかの大好物。酪農と製粉機が整えば量産できる。'
  },
  {
    id: 'r-poundcake',
    name: 'パウンドケーキ',
    utensil: 'オーブン',
    ingredients: ['あんず', 'アーモンド', '小麦粉', 'タマゴ', 'バター'],
    bonus: 'はちみつ',
    tags: ['大好物', 'スイーツ'],
    note: 'サリーの大好物。やや材料が多めだがプレゼント効果抜群。'
  },
  {
    id: 'r-macaron',
    name: 'マカロン',
    utensil: 'オーブン',
    ingredients: ['タマゴ', 'りんごジャム', 'ゆずジャム', 'アーモンド', 'バター'],
    bonus: 'ぶどうジャム',
    tags: ['大好物', 'スイーツ'],
    note: '女神様の大好物。ジャム類を準備して挑戦する本格スイーツ。'
  },
  {
    id: 'r-quiche',
    name: 'キッシュ',
    utensil: 'オーブン',
    ingredients: ['じゃがいも', 'かぼちゃ', 'ほうれんそう', 'タマゴ'],
    bonus: '',
    tags: ['大好物'],
    note: '野菜たっぷりのオーブン焼き。トマト系バリエーション（トマトキッシュ）はライトの大好物。'
  },
  {
    id: 'r-yamamefoil',
    name: 'ヤマメの包み焼き',
    utensil: 'オーブン',
    ingredients: ['ヤマメ', 'なめこ'],
    bonus: '',
    tags: ['魚料理', '簡単'],
    note: '材料2つだけで手軽な川魚料理。'
  },
  {
    id: 'r-lobstergratin',
    name: 'イセエビグラタン',
    utensil: 'オーブン',
    ingredients: ['ロブスター', 'ミルク', 'チーズ', '小麦粉'],
    bonus: '',
    tags: ['大好物', '魚料理'],
    note: 'オリの大好物。春にザクザク浜辺でロブスターを狙おう。'
  },

  // ===== めん棒 =====
  {
    id: 'r-udon',
    name: 'うどん',
    utensil: 'めん棒',
    ingredients: ['ほうれんそう', '小麦粉', 'タマゴ'],
    bonus: 'しょうが',
    tags: ['好物'],
    note: 'ゴンゴン親方の好物。あたたかい麺料理。'
  },
  {
    id: 'r-cookie',
    name: 'クッキー',
    utensil: 'めん棒',
    ingredients: ['小麦粉', 'バター'],
    bonus: 'タマゴ',
    tags: ['金策おすすめ', '簡単', 'スイーツ'],
    note: '小麦粉＋バターだけで作れる定番金策スイーツ！余った乳製品と粉の変換に大活躍。'
  },
  {
    id: 'r-saladpasta',
    name: 'サラダパスタ',
    utensil: 'めん棒',
    ingredients: ['小麦粉', 'トマト', 'きゅうり'],
    bonus: 'マヨネーズ',
    tags: ['好物'],
    note: 'ベルの好物。夏野菜が揃ったら作ってみよう。'
  },

  // ===== あわ立て器 =====
  {
    id: 'r-strawberrymilk',
    name: 'いちごミルク',
    utensil: 'あわ立て器',
    ingredients: ['いちご', 'ミルク'],
    bonus: 'レモン',
    tags: ['好物', '簡単'],
    note: 'メリーの好物！春にいちごとミルクが揃えばすぐ作れる。'
  },
  {
    id: 'r-pudding',
    name: 'プリン',
    utensil: 'あわ立て器',
    ingredients: ['ミルク', 'タマゴ'],
    bonus: '',
    tags: ['大好物', '簡単', 'スイーツ'],
    note: 'メリーの大好物！トトンは苦手なので注意。材料2つでお手軽。'
  },
  {
    id: 'r-shortcake',
    name: 'ショートケーキ',
    utensil: 'あわ立て器',
    ingredients: ['いちご', '小麦粉', 'タマゴ'],
    bonus: 'バター',
    tags: ['大好物', 'スイーツ'],
    note: 'メリーの大好物。＋枠にバターを追加するとさらに豪華に。'
  },
  {
    id: 'r-greenpotage',
    name: 'グリーンポタージュ',
    utensil: 'あわ立て器',
    ingredients: ['エンドウマメ', 'たまねぎ', 'ほうれんそう'],
    bonus: 'ブロッコリー',
    tags: ['大好物'],
    note: 'ステリー先生の大好物。緑の野菜をぎゅっと凝縮したポタージュ。'
  },

  // ===== 器具なし =====
  {
    id: 'r-dorayaki',
    name: 'どら焼き',
    utensil: '器具なし',
    ingredients: ['小麦粉', 'あんこ'],
    bonus: 'バター',
    tags: ['大好物', '簡単', 'スイーツ'],
    note: 'ドラえもんの絶対的大好物！器具なしで作れるのでキッチン解放後すぐ贈れる。トトンは苦手。'
  },
  {
    id: 'r-sandwich',
    name: 'サンドイッチ',
    utensil: '器具なし',
    ingredients: ['きゅうり', 'トマト', 'タマゴ', 'マヨネーズ', 'パン'],
    bonus: 'エビ',
    tags: ['大好物'],
    note: 'ルアナの大好物。2年目夏以降にきゅうりとトマトが揃ったら量産しよう。'
  },
  {
    id: 'r-springsalad',
    name: 'はるサラダ',
    utensil: '器具なし',
    ingredients: ['かぶ', 'キャベツ', 'マヨネーズ'],
    bonus: '',
    tags: ['大好物', '序盤向け'],
    note: 'ガレッド店主の大好物・ベルの好物。春野菜でさっぱり作れる。'
  },
  {
    id: 'r-katsuotataki',
    name: 'カツオのたたき',
    utensil: '器具なし',
    ingredients: ['カツオ', 'しょうが'],
    bonus: '',
    tags: ['大好物', '魚料理'],
    note: '釣り屋店主カイの大好物。夏のザクザク浜辺でカツオが釣れたらぜひ！'
  }
];
