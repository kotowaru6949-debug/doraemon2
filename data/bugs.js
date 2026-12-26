window.DORA2_DATA = window.DORA2_DATA || {};

window.DORA2_DATA.bugs = [
  // ===== チョウ =====
  { id: 'b-monshiro', name: 'モンシロチョウ', category: 'チョウ', seasons: ['spring'], locations: ['シューシュー山道', 'ふれあい川', 'シトシト森', 'モーモー通り'], time: '昼', rarity: '定番', tip: '歩いて静かに近づいて虫あみを振ろう。' },
  { id: 'b-monki', name: 'モンキチョウ', category: 'チョウ', seasons: ['spring'], locations: ['シューシュー山道', 'ふれあい川', 'シトシト森', 'モーモー通り'], time: '昼', rarity: '定番', tip: 'コロボックルのニコニコの好物！序盤に見つけたら取っておこう。' },
  { id: 'b-ageha', name: 'アゲハチョウ', category: 'チョウ', seasons: ['spring'], locations: ['さえずりの森', 'ふれあい川', 'シトシト森'], time: '昼', rarity: '定番', tip: '走ると逃げられるのでそっと接近。' },
  { id: 'b-karasu', name: 'カラスアゲハ', category: 'チョウ', seasons: ['spring'], locations: ['さえずりの森', 'シトシト森'], time: '昼', rarity: 'レア', tip: '羽が黒い美しいチョウ。「石ころぼうし」等があると楽。' },
  { id: 'b-morpho', name: 'モルフォチョウ', category: 'チョウ', seasons: ['summer'], locations: ['シトシト森'], time: '昼', rarity: 'レア', tip: '夏に光り輝く青いチョウ。見かけたら最優先で捕獲！' },
  { id: 'b-akaeri', name: 'アカエリトリバネ', category: 'チョウ', seasons: ['summer'], locations: ['シトシト森'], time: '昼', rarity: 'レア', tip: 'シトシト森をこまめに巡回しよう。' },
  { id: 'b-oomizuao', name: 'オオミズアオ', category: 'チョウ', seasons: ['summer'], locations: ['シトシト森', 'シューシュー山道', 'ふれあい川'], time: '夜', rarity: 'レア', tip: '夜の時間帯限定！幻想的な淡いグリーンの蛾。' },

  // ===== カブト・クワガタ =====
  { id: 'b-kabuto', name: 'カブトムシ', category: 'カブト・クワガタ', seasons: ['summer'], locations: ['シトシト森'], time: '早朝', rarity: '定番', tip: '木に「虫蜜」を塗っておくと出現率アップ！虫ずもう大会でも活躍。' },
  { id: 'b-ookuwagata', name: 'オオクワガタ', category: 'カブト・クワガタ', seasons: ['summer'], locations: ['シトシト森'], time: '早朝', rarity: 'レア', tip: 'どこでもドア付近で早朝セーブ＆ロードすると狙いやすい。' },
  { id: 'b-caucasus', name: 'コーカサスオオカブト', category: 'カブト・クワガタ', seasons: ['summer'], locations: ['シトシト森'], time: '早朝', rarity: 'レア', tip: '虫蜜＋早朝巡回が鉄板！売値・虫ずもう性能も優秀。' },
  { id: 'b-hercules', name: 'ヘラクレスオオカブト', category: 'カブト・クワガタ', seasons: ['summer'], locations: ['シトシト森'], time: '早朝', rarity: '超レア', tip: '超レア虫！ガガンの好物＆夏の虫ずもう優勝の大本命。' },

  // ===== ホタル =====
  { id: 'b-firefly', name: 'ホタル', category: 'ホタル', seasons: ['summer'], locations: ['ふれあい川'], time: '夜', rarity: '定番', tip: '夏の水辺で夜になると光る。ホタル祭（夏7日）の季節の風物詩。' },

  // ===== トンボ =====
  { id: 'b-ginyanma', name: 'ギンヤンマ', category: 'トンボ', seasons: ['summer', 'autumn'], locations: ['シューシュー山道', 'シトシト森', 'ふれあい川'], time: '昼', rarity: '定番', tip: '飛ぶスピードが速いので立ち回りを工夫しよう。' },
  { id: 'b-oniyanma', name: 'オニヤンマ', category: 'トンボ', seasons: ['summer', 'autumn'], locations: ['シューシュー山道', 'シトシト森'], time: '昼', rarity: 'レア', tip: '大きくてかっこいいトンボ。見失わないよう注意。' },

  // ===== カマキリ =====
  { id: 'b-kamakiri', name: 'カマキリ', category: 'カマキリ', seasons: ['spring', 'summer', 'autumn'], locations: ['モーモー通り', 'ふれあい川', 'シトシト森'], time: '昼', rarity: '定番', tip: '鍛冶屋の息子ガガンの好物！見かけたらプレゼント用に確保。' },
  { id: 'b-mizukamakiri', name: 'ミズカマキリ', category: 'カマキリ', seasons: ['spring', 'summer', 'autumn'], locations: ['ふれあい川'], time: '昼', rarity: 'レア', tip: '水辺近くを探そう。' },
  { id: 'b-hanakamakiri', name: 'ハナカマキリ', category: 'カマキリ', seasons: ['spring', 'summer', 'autumn'], locations: ['シトシト森', 'さえずりの森'], time: '昼', rarity: 'レア', tip: '花のような姿で背景に溶け込むレア虫。' },

  // ===== テントウムシ =====
  { id: 'b-tentou', name: 'ナナホシテントウ', category: 'テントウムシ', seasons: ['spring', 'summer', 'autumn'], locations: ['さえずりの森'], time: '昼', rarity: '定番', tip: '小さくて見落としやすいので木や草の近くをよく見よう。' },

  // ===== バッタ・コオロギ =====
  { id: 'b-shouryou', name: 'ショウリョウバッタ', category: 'バッタ・コオロギ', seasons: ['autumn'], locations: ['モーモー通り', 'シューシュー山道', 'シトシト森'], time: '昼', rarity: '定番', tip: '秋の草むらに多い定番バッタ。' },
  { id: 'b-madara', name: 'マダラバッタ', category: 'バッタ・コオロギ', seasons: ['autumn'], locations: ['シューシュー山道', 'ふれあい川'], time: '昼', rarity: '定番', tip: '秋の昼間に草むらを探すと見つかりやすい。' },
  { id: 'b-tonosama', name: 'トノサマバッタ', category: 'バッタ・コオロギ', seasons: ['autumn'], locations: ['モーモー通り', 'シューシュー山道'], time: '昼', rarity: '定番', tip: 'ジャンプ力が高く逃げられやすいので慎重に。' },
  { id: 'b-inago', name: 'イナゴ', category: 'バッタ・コオロギ', seasons: ['autumn'], locations: ['モーモー通り', 'ふれあい川'], time: '昼', rarity: '定番', tip: '秋にまとめて出現する。' },
  { id: 'b-koorogi', name: 'コオロギ', category: 'バッタ・コオロギ', seasons: ['autumn'], locations: ['シトシト森', 'シューシュー山道'], time: '夜', rarity: '定番', tip: '秋の夜に鳴き声を目印に探そう。' },

  // ===== 冬・通年 =====
  { id: 'b-funamushi', name: 'フナムシ', category: 'その他', seasons: ['spring', 'summer', 'autumn', 'winter'], locations: ['ザクザク浜辺'], time: '終日', rarity: '定番', tip: '冬越しする貴重な虫！冬でも木に「虫蜜」を塗れば一部カブト系を引き寄せるテクニックが使える。' }
];
