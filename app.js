(() => {
  'use strict';

  const DATA = window.DORA2_DATA || {};
  const STORAGE_KEYS = {
    checked: 'dora2_checked_v1',
    theme: 'dora2_theme_v1',
    season: 'dora2_season_v1'
  };

  const SEASON_META = {
    spring: { label: 'はるの月', short: '春', icon: '🌸', cls: 'sb-spring' },
    summer: { label: 'なつの月', short: '夏', icon: '☀️', cls: 'sb-summer' },
    autumn: { label: 'あきの月', short: '秋', icon: '🍁', cls: 'sb-autumn' },
    winter: { label: 'ふゆの月', short: '冬', icon: '❄️', cls: 'sb-winter' }
  };

  const DAYS_JP = ['日', '月', '火', '水', '木', '金', '土'];

  const state = {
    tab: 'home',
    ranchTab: 'mining',
    season: loadSeason(),
    theme: loadTheme(),
    shopDay: 1, // 月曜デフォルト
    shopMinutes: 600, // 10:00
    villagerGroup: 'all',
    recipeUtensil: 'all',
    gadgetCat: 'all',
    festivalSeason: 'all',
    checked: loadChecked()
  };

  // =========================================================
  // ユーティリティ
  // =========================================================
  function loadChecked() {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.checked);
      const obj = raw ? JSON.parse(raw) : {};
      return obj && typeof obj === 'object' ? obj : {};
    } catch {
      return {};
    }
  }

  function saveChecked() {
    try {
      localStorage.setItem(STORAGE_KEYS.checked, JSON.stringify(state.checked));
    } catch {
      // ignore storage errors
    }
  }

  function loadTheme() {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.theme);
      if (saved === 'light' || saved === 'dark') return saved;
    } catch { /* ignore */ }
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }

  function loadSeason() {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.season);
      if (saved && SEASON_META[saved]) return saved;
    } catch { /* ignore */ }
    return 'spring';
  }

  function esc(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  // 表記ゆれ吸収（カタカナ→ひらがな、全角英数→半角、空白除去、小文字化、よくある漢字ゆれ）
  function norm(s) {
    if (!s) return '';
    return String(s)
      .trim()
      .replace(/[Ａ-Ｚａ-ｚ０-９]/g, ch => String.fromCharCode(ch.charCodeAt(0) - 0xFEE0))
      .replace(/[\u30a1-\u30f6]/g, ch => String.fromCharCode(ch.charCodeAt(0) - 0x60))
      .replace(/卵/g, 'たまご')
      .replace(/人参/g, 'にんじん')
      .replace(/大根/g, 'だいこん')
      .replace(/玉葱/g, 'たまねぎ')
      .replace(/蕪/g, 'かぶ')
      .replace(/南瓜/g, 'かぼちゃ')
      .replace(/芋/g, 'いも')
      .replace(/焼いも|焼き芋/g, 'やきいも')
      .replace(/[\s　・＋+（）()「」『』]/g, '')
      .toLowerCase();
  }

  function formatMinutes(min) {
    const h = Math.floor(min / 60);
    const m = min % 60;
    return `${h}:${String(m).padStart(2, '0')}`;
  }

  let toastTimer = null;
  function showToast(msg) {
    const el = document.getElementById('toast');
    if (!el) return;
    el.textContent = msg;
    el.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { el.hidden = true; }, 2400);
  }

  function seasonBadges(seasons) {
    const list = Array.isArray(seasons) ? seasons : [seasons];
    if (list.length === 4) {
      return '<span class="season-badge sb-spring">通年</span>';
    }
    return list.map(s => {
      const m = SEASON_META[s];
      return m ? `<span class="season-badge ${m.cls}">${m.icon} ${m.short}</span>` : '';
    }).join(' ');
  }

  // =========================================================
  // 逆引きインデックス構築
  // =========================================================
  function getGiftRecipients(itemName) {
    const target = norm(itemName);
    if (!target) return [];
    const results = [];
    for (const v of DATA.villagers || []) {
      const isLove = v.loves.some(x => norm(x) === target || (target.length >= 2 && norm(x).includes(target)) || (norm(x).length >= 2 && target.includes(norm(x))));
      const isLike = !isLove && v.likes.some(x => norm(x) === target || (target.length >= 2 && norm(x).includes(target)) || (norm(x).length >= 2 && target.includes(norm(x))));
      const isDislike = v.dislikes.some(x => norm(x) === target);
      if (isLove) results.push({ villager: v, level: 'love' });
      else if (isLike) results.push({ villager: v, level: 'like' });
      else if (isDislike) results.push({ villager: v, level: 'dislike' });
    }
    const order = { love: 0, like: 1, dislike: 2 };
    results.sort((a, b) => order[a.level] - order[b.level]);
    return results;
  }

  function getRecipesUsing(itemName) {
    const target = norm(itemName);
    if (!target) return [];
    return (DATA.recipes || []).filter(r => {
      const all = [...r.ingredients, ...(r.bonus ? [r.bonus] : [])];
      return all.some(ing => norm(ing) === target || (target.length >= 2 && norm(ing).includes(target)));
    });
  }

  function findItemEntity(itemName) {
    const target = norm(itemName);
    const searchPool = [
      { type: 'crop', list: DATA.crops || [] },
      { type: 'recipe', list: DATA.recipes || [] },
      { type: 'fish', list: DATA.fish || [] },
      { type: 'bug', list: DATA.bugs || [] },
      { type: 'gadget', list: DATA.gadgets || [] },
      { type: 'villager', list: DATA.villagers || [] }
    ];
    for (const group of searchPool) {
      const exact = group.list.find(item => norm(item.name) === target);
      if (exact) return { type: group.type, item: exact };
    }
    return null;
  }

  function buildSearchIndex() {
    const idx = [];
    for (const v of DATA.villagers || []) {
      idx.push({
        type: 'villager',
        tab: 'villagers',
        catLabel: '住人',
        title: v.name,
        sub: v.shopOrRole,
        keywords: norm([v.name, v.group, v.shopOrRole, v.description, ...v.loves, ...v.likes, ...v.dislikes, ...(v.friendshipUnlocks || []), v.note].join(' ')),
        item: v
      });
    }
    for (const c of DATA.crops || []) {
      idx.push({
        type: 'crop',
        tab: 'crops',
        catLabel: '作物',
        title: c.name,
        sub: `${SEASON_META[c.season]?.short || ''}・${c.category}・${c.days}日・${c.sellPrice}G目安`,
        keywords: norm([c.name, SEASON_META[c.season]?.label, c.category, c.note].join(' ')),
        item: c
      });
    }
    for (const r of DATA.recipes || []) {
      idx.push({
        type: 'recipe',
        tab: 'recipes',
        catLabel: '料理',
        title: r.name,
        sub: `${r.utensil}｜${r.ingredients.join('・')}`,
        keywords: norm([r.name, r.utensil, ...r.ingredients, r.bonus, r.note].join(' ')),
        item: r
      });
    }
    for (const f of DATA.fish || []) {
      idx.push({
        type: 'fish',
        tab: 'fish',
        catLabel: '魚',
        title: f.name,
        sub: `${f.location}｜${f.rarity}`,
        keywords: norm([f.name, f.location, f.time, f.weather, f.rarity, f.note].join(' ')),
        item: f
      });
    }
    for (const b of DATA.bugs || []) {
      idx.push({
        type: 'bug',
        tab: 'bugs',
        catLabel: '虫',
        title: b.name,
        sub: `${b.category}｜${b.time}｜${b.locations.join('・')}`,
        keywords: norm([b.name, b.category, ...b.locations, b.time, b.tip].join(' ')),
        item: b
      });
    }
    for (const g of DATA.gadgets || []) {
      idx.push({
        type: 'gadget',
        tab: 'gadgets',
        catLabel: 'ひみつ道具',
        title: g.name,
        sub: `${g.category}｜${g.howToGet}`,
        keywords: norm([g.name, g.category, g.howToGet, g.effect].join(' ')),
        item: g
      });
    }
    for (const s of DATA.shops || []) {
      idx.push({
        type: 'shop',
        tab: 'shops',
        catLabel: 'お店',
        title: s.name,
        sub: s.hoursText,
        keywords: norm([s.name, ...s.staff, s.sells].join(' ')),
        item: s
      });
    }
    for (const f of DATA.festivals || []) {
      idx.push({
        type: 'festival',
        tab: 'shops',
        catLabel: '行事',
        title: f.name,
        sub: `${SEASON_META[f.season]?.short || ''}${f.day}｜${f.place}`,
        keywords: norm([f.name, f.place, f.tip].join(' ')),
        item: f
      });
    }
    for (const m of DATA.makers || []) {
      idx.push({
        type: 'maker',
        tab: 'ranch',
        catLabel: 'メーカー',
        title: m.name,
        sub: m.materials,
        keywords: norm([m.name, m.materials, m.effect].join(' ')),
        item: m
      });
    }
    for (const e of DATA.expansions || []) {
      idx.push({
        type: 'expansion',
        tab: 'ranch',
        catLabel: '増築',
        title: e.name,
        sub: e.materials,
        keywords: norm([e.name, e.category, e.materials, e.effect].join(' ')),
        item: e
      });
    }
    return idx;
  }

  const SEARCH_INDEX = buildSearchIndex();

  // =========================================================
  // テーマ・季節・タブ切替
  // =========================================================
  function applyTheme(theme) {
    state.theme = theme;
    document.documentElement.dataset.theme = theme;
    const icon = document.getElementById('theme-toggle-icon');
    if (icon) icon.textContent = theme === 'dark' ? '☀️' : '🌙';
    try { localStorage.setItem(STORAGE_KEYS.theme, theme); } catch { /* ignore */ }
  }

  function applySeason(season) {
    if (!SEASON_META[season]) return;
    state.season = season;
    document.documentElement.dataset.season = season;
    try { localStorage.setItem(STORAGE_KEYS.season, season); } catch { /* ignore */ }

    document.querySelectorAll('[data-season-set]').forEach(btn => {
      const active = btn.dataset.seasonSet === season;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    });

    const m = SEASON_META[season];
    const pill = document.getElementById('hero-season-pill');
    if (pill) pill.textContent = `${m.icon} ${m.label} ダッシュボード`;
    const lbl = document.getElementById('home-season-label');
    if (lbl) lbl.textContent = m.label;

    renderHomeSeasonQuick();
  }

  function switchTab(tab, opts = {}) {
    state.tab = tab;
    document.querySelectorAll('.view').forEach(sec => {
      sec.classList.toggle('is-active', sec.id === `view-${tab}`);
    });
    document.querySelectorAll('[data-tab]').forEach(btn => {
      btn.classList.toggle('is-active', btn.dataset.tab === tab);
    });
    if (opts.scrollTo) {
      setTimeout(() => {
        const target = document.getElementById(opts.scrollTo);
        if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 40);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  // =========================================================
  // 進捗チェック管理
  // =========================================================
  function toggleCheck(id) {
    if (state.checked[id]) {
      delete state.checked[id];
    } else {
      state.checked[id] = true;
    }
    saveChecked();
    updateProgressUI();
    return Boolean(state.checked[id]);
  }

  function getProgressStats() {
    const groups = [
      { key: 'crops', label: '🌱 作物・花・果樹', list: DATA.crops || [] },
      { key: 'recipes', label: '🍳 料理レシピ', list: DATA.recipes || [] },
      { key: 'fish', label: '🎣 釣り（魚）', list: DATA.fish || [] },
      { key: 'bugs', label: '🐞 虫とり', list: DATA.bugs || [] },
      { key: 'gadgets', label: '🔔 ひみつ道具', list: DATA.gadgets || [] },
      {
        key: 'ranch',
        label: '🏠 強化・メーカー・増築',
        list: [...(DATA.upgrades || []), ...(DATA.makers || []), ...(DATA.expansions || [])]
      }
    ];
    let totalAll = 0;
    let doneAll = 0;
    const rows = groups.map(g => {
      const total = g.list.length;
      const done = g.list.filter(x => state.checked[x.id]).length;
      totalAll += total;
      doneAll += done;
      return { ...g, total, done, pct: total ? Math.round((done / total) * 100) : 0 };
    });
    return {
      rows,
      totalAll,
      doneAll,
      pctAll: totalAll ? Math.round((doneAll / totalAll) * 100) : 0
    };
  }

  function updateProgressUI() {
    const stats = getProgressStats();
    const totalEl = document.getElementById('home-total-progress');
    if (totalEl) totalEl.textContent = `${stats.pctAll}% (${stats.doneAll}/${stats.totalAll})`;

    const barsEl = document.getElementById('home-progress-bars');
    if (barsEl) {
      barsEl.innerHTML = stats.rows.map(r => `
        <div>
          <div class="prog-row-label">
            <span>${esc(r.label)}</span>
            <span>${r.done} / ${r.total} (${r.pct}%)</span>
          </div>
          <div class="prog-track">
            <div class="prog-fill" style="width:${r.pct}%"></div>
          </div>
        </div>
      `).join('');
    }
  }

  // =========================================================
  // お店「今、開いてる？」チェッカー
  // =========================================================
  function getShopStatus(shop, day, minutes) {
    if (shop.alwaysFlexible) {
      return { code: 'flex', label: '🧚 泉で交換OK', detail: '6:00〜12:00はお手伝い中' };
    }
    if (shop.closedDays.includes(day)) {
      return { code: 'closed', label: '🔴 定休日', detail: `定休日：${DAYS_JP[day]}曜` };
    }
    for (const [start, end] of shop.hours) {
      if (minutes >= start && minutes < end) {
        return { code: 'open', label: '🟢 営業中', detail: `${formatMinutes(end)} まで営業` };
      }
    }
    if (shop.hours.length === 2) {
      const [s1, e1] = shop.hours[0];
      const [s2] = shop.hours[1];
      if (minutes >= e1 && minutes < s2) {
        return {
          code: 'lunch',
          label: shop.id === 's-restaurant' ? '🟡 中休み' : '🟡 昼休み',
          detail: `${formatMinutes(s2)} に再開`
        };
      }
      if (minutes < s1) {
        return { code: 'off', label: '⚪ 開店前', detail: `${formatMinutes(s1)} 開店` };
      }
    }
    return { code: 'off', label: '⚪ 本日終了', detail: shop.hoursText };
  }

  function renderShopChecker(containerId) {
    const root = document.getElementById(containerId);
    if (!root) return;

    const shops = DATA.shops || [];
    const statusClassMap = {
      open: 'status-open',
      lunch: 'status-lunch',
      closed: 'status-closed',
      off: 'status-off',
      flex: 'status-flex'
    };

    const presets = [
      { label: '朝 9:00', min: 540 },
      { label: '昼 13:30', min: 810 },
      { label: '夕 16:00', min: 960 },
      { label: '夜 20:00', min: 1200 }
    ];

    root.innerHTML = `
      <div class="shop-controls">
        <div class="day-pills" role="group" aria-label="曜日選択">
          ${DAYS_JP.map((d, i) => `
            <button type="button" class="day-pill ${state.shopDay === i ? 'is-active' : ''}" data-shop-day="${i}">${d}</button>
          `).join('')}
        </div>
        <div class="time-row">
          <span class="time-display" data-time-display>${formatMinutes(state.shopMinutes)}</span>
          <input type="range" class="time-slider" min="360" max="1380" step="30" value="${state.shopMinutes}" aria-label="時間帯スライダー">
          <div class="preset-btns">
            ${presets.map(p => `<button type="button" class="btn btn-xs" data-shop-min="${p.min}">${p.label}</button>`).join('')}
          </div>
        </div>
      </div>
      <div class="shop-grid">
        ${shops.map(shop => {
          const st = getShopStatus(shop, state.shopDay, state.shopMinutes);
          const closedText = shop.closedDays.length ? shop.closedDays.map(d => `${DAYS_JP[d]}曜`).join('・') : '不定休';
          return `
            <article class="shop-card is-${st.code}">
              <div class="shop-top">
                <div class="shop-name"><span>${shop.icon}</span><span>${esc(shop.name)}</span></div>
                <span class="status-badge ${statusClassMap[st.code]}">${st.label}</span>
              </div>
              <div class="shop-meta">
                <strong>${esc(st.detail)}</strong><br>
                ⏰ ${esc(shop.hoursText)}<br>
                🗓️ 定休：${esc(closedText)}（${esc(shop.lunchBreakText)}）<br>
                👤 ${esc(shop.staff.join('、'))}
              </div>
              <div class="shop-sells">取扱：${esc(shop.sells)}</div>
            </article>
          `;
        }).join('')}
      </div>
    `;

    root.querySelectorAll('[data-shop-day]').forEach(btn => {
      btn.addEventListener('click', () => {
        state.shopDay = Number(btn.dataset.shopDay);
        syncShopCheckers();
      });
    });
    root.querySelectorAll('[data-shop-min]').forEach(btn => {
      btn.addEventListener('click', () => {
        state.shopMinutes = Number(btn.dataset.shopMin);
        syncShopCheckers();
      });
    });
    const slider = root.querySelector('.time-slider');
    if (slider) {
      slider.addEventListener('input', () => {
        state.shopMinutes = Number(slider.value);
        syncShopCheckers();
      });
    }
  }

  function syncShopCheckers() {
    renderShopChecker('home-shop-checker');
    renderShopChecker('full-shop-checker');
  }

  // =========================================================
  // ホーム画面
  // =========================================================
  function renderHomeSeasonQuick() {
    const el = document.getElementById('home-season-quick');
    if (!el) return;
    const s = state.season;

    const crops = (DATA.crops || []).filter(c => c.season === s);
    const fish = (DATA.fish || []).filter(f => f.seasons.includes(s) && !f.location.includes('水晶湖'));
    const bugs = (DATA.bugs || []).filter(b => b.seasons.includes(s));
    const fests = (DATA.festivals || []).filter(f => f.season === s);

    el.innerHTML = `
      <div class="sq-card">
        <h3><span>🌱 この季節の作物 (${crops.length})</span><button type="button" class="link-btn" data-jump-season="crops">一覧 →</button></h3>
        <div class="sq-tags">
          ${crops.slice(0, 12).map(c => `
            <button type="button" class="item-pill ${c.year2Only ? 'pill-year2' : 'pill-easy'}" data-open-item="${esc(c.name)}">${esc(c.name)}</button>
          `).join('')}
        </div>
      </div>
      <div class="sq-card">
        <h3><span>🎣 釣れる主な魚 (${fish.length})</span><button type="button" class="link-btn" data-jump-season="fish">一覧 →</button></h3>
        <div class="sq-tags">
          ${fish.slice(0, 10).map(f => `
            <button type="button" class="item-pill ${f.rarity === '超レア' ? 'pill-ultra' : 'pill-like'}" data-open-item="${esc(f.name)}">${esc(f.name)}</button>
          `).join('')}
        </div>
      </div>
      <div class="sq-card">
        <h3><span>🐞 出現する虫 (${bugs.length})</span><button type="button" class="link-btn" data-jump-season="bugs">一覧 →</button></h3>
        <div class="sq-tags">
          ${bugs.slice(0, 10).map(b => `
            <button type="button" class="item-pill pill-easy" data-open-item="${esc(b.name)}">${esc(b.name)}</button>
          `).join('')}
        </div>
      </div>
      <div class="sq-card">
        <h3><span>🎉 お祭り・行事 (${fests.length})</span><button type="button" class="link-btn" data-jump="shops">一覧 →</button></h3>
        <ul class="sq-list">
          ${fests.map(f => `<li><strong>${esc(f.day)}</strong><span>${esc(f.name)}</span></li>`).join('')}
        </ul>
      </div>
    `;

    el.querySelectorAll('[data-jump-season]').forEach(btn => {
      btn.addEventListener('click', () => {
        const target = btn.dataset.jumpSeason;
        if (target === 'crops') document.getElementById('crop-season-filter').value = s;
        if (target === 'fish') document.getElementById('fish-season-filter').value = s;
        if (target === 'bugs') document.getElementById('bug-season-filter').value = s;
        renderCrops(); renderFish(); renderBugs();
        switchTab(target);
      });
    });
  }

  function renderHomeCategoryCards() {
    const el = document.getElementById('home-category-cards');
    if (!el) return;
    const cards = [
      { tab: 'villagers', emoji: '👥', title: '住人・好物', sub: `${(DATA.villagers || []).length}名（仲間・お店・泉）` },
      { tab: 'crops', emoji: '🌱', title: '作物・花・果樹', sub: `${(DATA.crops || []).length}種・金策効率ソート` },
      { tab: 'recipes', emoji: '🍳', title: '料理レシピ', sub: `${(DATA.recipes || []).length}品・調理器具別` },
      { tab: 'fish', emoji: '🎣', title: '釣り（魚）', sub: `${(DATA.fish || []).length}種・水晶湖対応` },
      { tab: 'bugs', emoji: '🐞', title: '虫とり', sub: `${(DATA.bugs || []).length}種・早朝/夜フィルタ` },
      { tab: 'ranch', emoji: '⛏️', title: '採掘・動物・増築', sub: '強化・メーカー6種・素材' },
      { tab: 'gadgets', emoji: '🔔', title: 'ひみつ道具', sub: `${(DATA.gadgets || []).length}種・入手区分別` },
      { tab: 'shops', emoji: '📅', title: 'お店・行事・攻略', sub: '営業時間・お祭り・金策' }
    ];
    el.innerHTML = cards.map(c => `
      <button type="button" class="qnav-card" data-jump="${c.tab}">
        <span class="qnav-emoji" aria-hidden="true">${c.emoji}</span>
        <span class="qnav-info">
          <strong>${esc(c.title)}</strong>
          <small>${esc(c.sub)}</small>
        </span>
      </button>
    `).join('');
  }

  // =========================================================
  // 住人・好物
  // =========================================================
  function renderVillagerFilters() {
    const wrap = document.getElementById('villager-group-filters');
    if (!wrap) return;
    const groups = ['all', ...new Set((DATA.villagers || []).map(v => v.group))];
    wrap.innerHTML = groups.map(g => `
      <button type="button" class="chip-btn ${state.villagerGroup === g ? 'is-active' : ''}" data-vg="${esc(g)}">${g === 'all' ? 'すべて' : esc(g)}</button>
    `).join('');
    wrap.querySelectorAll('[data-vg]').forEach(btn => {
      btn.addEventListener('click', () => {
        state.villagerGroup = btn.dataset.vg;
        renderVillagerFilters();
        renderVillagers();
      });
    });
  }

  function renderVillagers() {
    const grid = document.getElementById('villager-grid');
    const countEl = document.getElementById('villager-count');
    if (!grid) return;
    const q = norm(document.getElementById('villager-search')?.value || '');

    const list = (DATA.villagers || []).filter(v => {
      if (state.villagerGroup !== 'all' && v.group !== state.villagerGroup) return false;
      if (!q) return true;
      const hay = norm([v.name, v.group, v.shopOrRole, v.description, ...v.loves, ...v.likes, ...v.easyGifts, ...v.dislikes, ...(v.friendshipUnlocks || []), v.note].join(' '));
      return hay.includes(q);
    });

    if (countEl) countEl.textContent = `${list.length} 名を表示中`;

    if (!list.length) {
      grid.innerHTML = '<div class="empty-state">条件に合う住人が見つかりませんでした。</div>';
      return;
    }

    grid.innerHTML = list.map(v => `
      <article class="villager-card">
        <div class="v-head">
          <span class="v-avatar" aria-hidden="true">${v.icon || '🙂'}</span>
          <div class="v-title-wrap">
            <button type="button" class="v-name-btn" data-open-villager="${esc(v.id)}">${esc(v.name)}</button>
            <span class="v-role">${esc(v.group)}｜${esc(v.shopOrRole)}</span>
          </div>
        </div>
        <p class="v-desc">${esc(v.description)}</p>
        ${v.loves.length ? `
          <div class="gift-row">
            <span class="gift-label">❤️ 大好物</span>
            <div class="pill-wrap">${v.loves.map(x => `<button type="button" class="item-pill pill-love" data-open-item="${esc(x)}">${esc(x)}</button>`).join('')}</div>
          </div>` : ''}
        ${v.likes.length ? `
          <div class="gift-row">
            <span class="gift-label">💙 好物</span>
            <div class="pill-wrap">${v.likes.map(x => `<button type="button" class="item-pill pill-like" data-open-item="${esc(x)}">${esc(x)}</button>`).join('')}</div>
          </div>` : ''}
        ${v.easyGifts.length ? `
          <div class="gift-row">
            <span class="gift-label">🌱 序盤おすすめ</span>
            <div class="pill-wrap">${v.easyGifts.map(x => `<button type="button" class="item-pill pill-easy" data-open-item="${esc(x)}">${esc(x)}</button>`).join('')}</div>
          </div>` : ''}
        ${v.dislikes.length ? `
          <div class="gift-row">
            <span class="gift-label">💦 苦手</span>
            <div class="pill-wrap">${v.dislikes.map(x => `<span class="item-pill pill-dislike">${esc(x)}</span>`).join('')}</div>
          </div>` : ''}
        ${(v.friendshipUnlocks && v.friendshipUnlocks.length) ? `
          <div class="unlock-box">
            <span class="unlock-title">🌟 好感度アップで解放・できること</span>
            <ul class="unlock-list">${v.friendshipUnlocks.map(u => `<li>${esc(u)}</li>`).join('')}</ul>
          </div>` : ''}
        <p class="ic-note">💡 ${esc(v.note)}</p>
      </article>
    `).join('');
  }

  // =========================================================
  // 作物・花・果樹
  // =========================================================
  function calcCropEfficiency(c) {
    if (c.category === '果樹') return c.sellPrice / c.days;
    const totalDays = c.days + (c.regrowDays ? c.regrowDays * (c.maxHarvest - 1) : 0);
    const totalRevenue = c.sellPrice * (c.maxHarvest || 1);
    return totalDays ? totalRevenue / totalDays : 0;
  }

  function renderCrops() {
    const grid = document.getElementById('crop-grid');
    const countEl = document.getElementById('crop-count');
    if (!grid) return;

    const q = norm(document.getElementById('crop-search')?.value || '');
    const season = document.getElementById('crop-season-filter')?.value || 'all';
    const cat = document.getElementById('crop-cat-filter')?.value || 'all';
    const sort = document.getElementById('crop-sort')?.value || 'default';
    const year1Only = Boolean(document.getElementById('crop-year1-only')?.checked);

    const list = (DATA.crops || []).filter(c => {
      if (season !== 'all' && c.season !== season) return false;
      if (cat !== 'all' && c.category !== cat) return false;
      if (year1Only && c.year2Only) return false;
      if (!q) return true;
      return norm([c.name, c.category, c.note, SEASON_META[c.season]?.label].join(' ')).includes(q);
    });

    if (sort === 'days-asc') list.sort((a, b) => a.days - b.days);
    else if (sort === 'price-desc') list.sort((a, b) => b.sellPrice - a.sellPrice);
    else if (sort === 'eff-desc') list.sort((a, b) => calcCropEfficiency(b) - calcCropEfficiency(a));

    if (countEl) countEl.textContent = `${list.length} 種類を表示中`;

    if (!list.length) {
      grid.innerHTML = '<div class="empty-state">条件に合う作物が見つかりませんでした。</div>';
      return;
    }

    grid.innerHTML = list.map(c => {
      const checked = Boolean(state.checked[c.id]);
      const eff = Math.round(calcCropEfficiency(c));
      const gifts = getGiftRecipients(c.name).filter(g => g.level !== 'dislike');
      const regrowText = c.regrowDays ? `あり（${c.regrowDays}日毎・最大${c.maxHarvest}回）` : 'なし';

      return `
        <article class="item-card ${checked ? 'is-checked' : ''}">
          <div class="ic-head">
            <button type="button" class="ic-title-btn" data-open-item="${esc(c.name)}">${esc(c.name)}</button>
            <button type="button" class="check-toggle ${checked ? 'is-on' : ''}" data-check-id="${esc(c.id)}" aria-label="${esc(c.name)}を収穫済みにする" aria-pressed="${checked}">✓</button>
          </div>
          <div class="pill-wrap">
            ${seasonBadges(c.season)}
            <span class="item-pill pill-tag">${esc(c.category)}</span>
            ${c.year2Only ? '<span class="item-pill pill-year2">2年目解禁</span>' : ''}
          </div>
          <div class="ic-stats">
            <div class="ic-stat"><span>成長日数</span><strong>${c.days}日</strong></div>
            <div class="ic-stat"><span>売値目安</span><strong>${c.sellPrice}G</strong></div>
            <div class="ic-stat"><span>連作</span><strong>${esc(regrowText)}</strong></div>
            <div class="ic-stat"><span>1日あたり目安</span><strong>約${eff}G/日</strong></div>
          </div>
          <p class="ic-note">${esc(c.note)}</p>
          ${gifts.length ? `
            <div class="pill-wrap">
              ${gifts.slice(0, 3).map(g => `<span class="item-pill ${g.level === 'love' ? 'pill-love' : 'pill-like'}">${g.level === 'love' ? '❤️' : '💙'} ${esc(g.villager.name)}</span>`).join('')}
            </div>` : ''}
        </article>
      `;
    }).join('');
  }

  // =========================================================
  // 料理レシピ
  // =========================================================
  function renderUtensils() {
    const strip = document.getElementById('utensil-strip');
    if (!strip) return;
    strip.innerHTML = (DATA.utensils || []).map(u => `
      <div class="utensil-box">
        <strong><span>${esc(u.name)}</span><span class="utensil-price">${u.price ? u.price.toLocaleString() + 'G' : '無料'}</span></strong>
        <div style="color:var(--text-muted);font-size:0.74rem;">${esc(u.note)}</div>
      </div>
    `).join('');
  }

  function renderRecipeFilters() {
    const wrap = document.getElementById('recipe-utensil-filters');
    if (!wrap) return;
    const utensils = ['all', ...(DATA.utensils || []).map(u => u.name)];
    wrap.innerHTML = utensils.map(u => `
      <button type="button" class="chip-btn ${state.recipeUtensil === u ? 'is-active' : ''}" data-ut="${esc(u)}">${u === 'all' ? 'すべての器具' : esc(u)}</button>
    `).join('');
    wrap.querySelectorAll('[data-ut]').forEach(btn => {
      btn.addEventListener('click', () => {
        state.recipeUtensil = btn.dataset.ut;
        renderRecipeFilters();
        renderRecipes();
      });
    });
  }

  function renderRecipes() {
    const grid = document.getElementById('recipe-grid');
    const countEl = document.getElementById('recipe-count');
    if (!grid) return;

    const q = norm(document.getElementById('recipe-search')?.value || '');
    const lovedOnly = Boolean(document.getElementById('recipe-loved-only')?.checked);

    const list = (DATA.recipes || []).filter(r => {
      if (state.recipeUtensil !== 'all' && r.utensil !== state.recipeUtensil) return false;
      const gifts = getGiftRecipients(r.name).filter(g => g.level !== 'dislike');
      if (lovedOnly && !gifts.length) return false;
      if (!q) return true;
      const who = gifts.map(g => g.villager.name).join(' ');
      return norm([r.name, r.utensil, ...r.ingredients, r.bonus, r.tags.join(' '), r.note, who].join(' ')).includes(q);
    });

    if (countEl) countEl.textContent = `${list.length} 品を表示中`;
    if (!list.length) {
      grid.innerHTML = '<div class="empty-state">条件に合う料理が見つかりませんでした。</div>';
      return;
    }

    grid.innerHTML = list.map(r => {
      const checked = Boolean(state.checked[r.id]);
      const gifts = getGiftRecipients(r.name);
      return `
        <article class="item-card ${checked ? 'is-checked' : ''}">
          <div class="ic-head">
            <button type="button" class="ic-title-btn" data-open-item="${esc(r.name)}">${esc(r.name)}</button>
            <button type="button" class="check-toggle ${checked ? 'is-on' : ''}" data-check-id="${esc(r.id)}" aria-label="${esc(r.name)}を作成済みにする" aria-pressed="${checked}">✓</button>
          </div>
          <div class="pill-wrap">
            <span class="item-pill pill-tag">🥄 ${esc(r.utensil)}</span>
            ${r.tags.map(t => `<span class="item-pill ${t.includes('金策') ? 'pill-ultra' : 'pill-tag'}">${esc(t)}</span>`).join('')}
          </div>
          <div class="ic-stats" style="grid-template-columns:1fr;">
            <div class="ic-stat">
              <span>基本材料</span>
              <strong>${esc(r.ingredients.join('・'))}</strong>
            </div>
            ${r.bonus ? `<div class="ic-stat"><span>＋追加食材（品質UP）</span><strong>＋ ${esc(r.bonus)}</strong></div>` : ''}
          </div>
          <p class="ic-note">${esc(r.note)}</p>
          ${gifts.length ? `
            <div class="pill-wrap">
              ${gifts.map(g => {
                if (g.level === 'love') return `<button type="button" class="item-pill pill-love" data-open-villager="${esc(g.villager.id)}">❤️ ${esc(g.villager.name)}の大好物</button>`;
                if (g.level === 'like') return `<button type="button" class="item-pill pill-like" data-open-villager="${esc(g.villager.id)}">💙 ${esc(g.villager.name)}</button>`;
                return `<span class="item-pill pill-dislike">💦 ${esc(g.villager.name)}</span>`;
              }).join('')}
            </div>` : ''}
        </article>
      `;
    }).join('');
  }

  // =========================================================
  // 釣り（魚）
  // =========================================================
  function renderFish() {
    const grid = document.getElementById('fish-grid');
    const countEl = document.getElementById('fish-count');
    if (!grid) return;

    const q = norm(document.getElementById('fish-search')?.value || '');
    const season = document.getElementById('fish-season-filter')?.value || 'all';
    const loc = document.getElementById('fish-location-filter')?.value || 'all';
    const rarity = document.getElementById('fish-rarity-filter')?.value || 'all';

    const list = (DATA.fish || []).filter(f => {
      if (season !== 'all' && !f.seasons.includes(season)) return false;
      if (loc !== 'all' && !f.location.includes(loc)) return false;
      if (rarity !== 'all' && f.rarity !== rarity) return false;
      if (!q) return true;
      return norm([f.name, f.location, f.time, f.weather, f.baitTip, f.rarity, f.note].join(' ')).includes(q);
    });

    if (countEl) countEl.textContent = `${list.length} 匹を表示中`;
    if (!list.length) {
      grid.innerHTML = '<div class="empty-state">条件に合う魚が見つかりませんでした。</div>';
      return;
    }

    grid.innerHTML = list.map(f => {
      const checked = Boolean(state.checked[f.id]);
      const rarityCls = f.rarity === '超レア' ? 'pill-ultra' : f.rarity === 'レア' ? 'pill-rare' : 'pill-tag';
      const gifts = getGiftRecipients(f.name);
      return `
        <article class="item-card ${checked ? 'is-checked' : ''}">
          <div class="ic-head">
            <button type="button" class="ic-title-btn" data-open-item="${esc(f.name)}">${esc(f.name)}</button>
            <button type="button" class="check-toggle ${checked ? 'is-on' : ''}" data-check-id="${esc(f.id)}" aria-label="${esc(f.name)}を釣獲済みにする" aria-pressed="${checked}">✓</button>
          </div>
          <div class="pill-wrap">
            ${seasonBadges(f.seasons)}
            <span class="item-pill ${rarityCls}">${esc(f.rarity)}</span>
          </div>
          <div class="ic-stats">
            <div class="ic-stat"><span>場所</span><strong>${esc(f.location)}</strong></div>
            <div class="ic-stat"><span>時間・天候</span><strong>${esc(f.time)} / ${esc(f.weather)}</strong></div>
            <div class="ic-stat" style="grid-column:1/-1;"><span>まきエサの目安</span><strong>${esc(f.baitTip)}</strong></div>
          </div>
          <p class="ic-note">${esc(f.note)}</p>
          ${gifts.length ? `
            <div class="pill-wrap">
              ${gifts.map(g => g.level === 'dislike'
                ? `<span class="item-pill pill-dislike">💦 ${esc(g.villager.name)}苦手</span>`
                : `<button type="button" class="item-pill ${g.level === 'love' ? 'pill-love' : 'pill-like'}" data-open-villager="${esc(g.villager.id)}">${g.level === 'love' ? '❤️' : '💙'} ${esc(g.villager.name)}</button>`
              ).join('')}
            </div>` : ''}
        </article>
      `;
    }).join('');
  }

  // =========================================================
  // 虫とり
  // =========================================================
  function populateBugCategories() {
    const sel = document.getElementById('bug-cat-filter');
    if (!sel) return;
    const cats = [...new Set((DATA.bugs || []).map(b => b.category))];
    cats.forEach(c => {
      const opt = document.createElement('option');
      opt.value = c;
      opt.textContent = c;
      sel.appendChild(opt);
    });
  }

  function renderBugs() {
    const grid = document.getElementById('bug-grid');
    const countEl = document.getElementById('bug-count');
    if (!grid) return;

    const q = norm(document.getElementById('bug-search')?.value || '');
    const season = document.getElementById('bug-season-filter')?.value || 'all';
    const cat = document.getElementById('bug-cat-filter')?.value || 'all';
    const time = document.getElementById('bug-time-filter')?.value || 'all';

    const list = (DATA.bugs || []).filter(b => {
      if (season !== 'all' && !b.seasons.includes(season)) return false;
      if (cat !== 'all' && b.category !== cat) return false;
      if (time !== 'all' && b.time !== time && b.time !== '終日') return false;
      if (!q) return true;
      return norm([b.name, b.category, ...b.locations, b.time, b.rarity, b.tip].join(' ')).includes(q);
    });

    if (countEl) countEl.textContent = `${list.length} 匹を表示中`;
    if (!list.length) {
      grid.innerHTML = '<div class="empty-state">条件に合う虫が見つかりませんでした。</div>';
      return;
    }

    grid.innerHTML = list.map(b => {
      const checked = Boolean(state.checked[b.id]);
      const rarityCls = b.rarity === '超レア' ? 'pill-ultra' : b.rarity === 'レア' ? 'pill-rare' : 'pill-tag';
      return `
        <article class="item-card ${checked ? 'is-checked' : ''}">
          <div class="ic-head">
            <button type="button" class="ic-title-btn" data-open-item="${esc(b.name)}">${esc(b.name)}</button>
            <button type="button" class="check-toggle ${checked ? 'is-on' : ''}" data-check-id="${esc(b.id)}" aria-label="${esc(b.name)}を捕獲済みにする" aria-pressed="${checked}">✓</button>
          </div>
          <div class="pill-wrap">
            ${seasonBadges(b.seasons)}
            <span class="item-pill pill-tag">${esc(b.category)}</span>
            <span class="item-pill ${rarityCls}">${esc(b.rarity)}</span>
          </div>
          <div class="ic-stats">
            <div class="ic-stat"><span>時間帯</span><strong>${esc(b.time)}</strong></div>
            <div class="ic-stat"><span>場所</span><strong>${esc(b.locations.join('・'))}</strong></div>
          </div>
          <p class="ic-note">💡 ${esc(b.tip)}</p>
        </article>
      `;
    }).join('');
  }

  // =========================================================
  // 採掘・農具強化・動物・メーカー・増築
  // =========================================================
  function renderRanchContent() {
    const root = document.getElementById('ranch-content');
    if (!root) return;
    document.querySelectorAll('[data-ranch-tab]').forEach(btn => {
      btn.classList.toggle('is-active', btn.dataset.ranchTab === state.ranchTab);
    });

    if (state.ranchTab === 'mining') {
      root.innerHTML = `
        <div class="card-grid card-grid-2col">
          ${(DATA.mining || []).map(m => `
            <article class="panel panel-compact" style="margin-bottom:0;">
              <h2 class="sub-heading">⛏️ ${esc(m.floor)}｜${esc(m.category)}</h2>
              <div class="pill-wrap" style="margin-bottom:10px;">
                ${m.items.map(x => `<span class="item-pill pill-tag">${esc(x)}</span>`).join('')}
              </div>
              <p class="ic-note">💡 ${esc(m.note)}</p>
            </article>
          `).join('')}
        </div>
      `;
      return;
    }

    if (state.ranchTab === 'upgrades') {
      root.innerHTML = `
        <div class="card-grid card-grid-items">
          ${(DATA.upgrades || []).map(u => {
            const checked = Boolean(state.checked[u.id]);
            return `
              <article class="item-card ${checked ? 'is-checked' : ''}">
                <div class="ic-head">
                  <span class="ic-title-btn" style="cursor:default;">${esc(u.rank)}</span>
                  <button type="button" class="check-toggle ${checked ? 'is-on' : ''}" data-check-id="${esc(u.id)}" aria-label="${esc(u.rank)}を達成済みにする" aria-pressed="${checked}">✓</button>
                </div>
                <div class="ic-stats" style="grid-template-columns:1fr;">
                  <div class="ic-stat"><span>費用（鍛冶屋ゴゴン）</span><strong>${u.cost.toLocaleString()} コイン</strong></div>
                  <div class="ic-stat"><span>必要素材</span><strong>${esc(u.materials)}</strong></div>
                </div>
                <p class="ic-note">${esc(u.effect)}</p>
              </article>
            `;
          }).join('')}
        </div>
      `;
      return;
    }

    if (state.ranchTab === 'animals') {
      root.innerHTML = `
        <p class="panel-sub" style="margin-bottom:12px;">※毎日エサ＆ふれあいをしていれば小屋飼いだけでも病気になりません（悪天候の放牧・夜間放置・エサ忘れに注意）。最大増築の「呼び鈴」がつくまでは無理に放牧しなくてもOK！</p>
        <div class="card-grid card-grid-items">
          ${(DATA.animals || []).map(a => `
            <article class="item-card">
              <div class="ic-head">
                <span class="ic-title-btn" style="cursor:default;">${a.icon} ${esc(a.name)}</span>
                <span class="item-pill pill-ultra">${a.price.toLocaleString()}G</span>
              </div>
              <div class="ic-stats" style="grid-template-columns:1fr;">
                <div class="ic-stat"><span>購入場所</span><strong>${esc(a.shop)}</strong></div>
                <div class="ic-stat"><span>生産品</span><strong>${esc(a.produce)}</strong></div>
              </div>
              <p class="ic-note">${esc(a.note)}</p>
            </article>
          `).join('')}
        </div>
      `;
      return;
    }

    if (state.ranchTab === 'makers') {
      root.innerHTML = `
        <p class="panel-sub" style="margin-bottom:12px;">※種・製粉機以外は、大工屋ベルオリバーで「動物小屋」「ニワトリ小屋」を増築すると鍛冶屋ゴゴン（火曜定休）のメニューに追加されます。</p>
        <div class="card-grid card-grid-items">
          ${(DATA.makers || []).map(m => {
            const checked = Boolean(state.checked[m.id]);
            return `
              <article class="item-card ${checked ? 'is-checked' : ''}">
                <div class="ic-head">
                  <span class="ic-title-btn" style="cursor:default;">🏭 ${esc(m.name)}</span>
                  <button type="button" class="check-toggle ${checked ? 'is-on' : ''}" data-check-id="${esc(m.id)}" aria-label="${esc(m.name)}を設置済みにする" aria-pressed="${checked}">✓</button>
                </div>
                <div class="ic-stats" style="grid-template-columns:1fr;">
                  ${m.unlock ? `<div class="ic-stat"><span>解放条件</span><strong>${esc(m.unlock)}</strong></div>` : ''}
                  <div class="ic-stat"><span>必要素材</span><strong>${esc(m.materials)}</strong></div>
                </div>
                <p class="ic-note">${esc(m.effect)}</p>
              </article>
            `;
          }).join('')}
        </div>
      `;
      return;
    }

    if (state.ranchTab === 'expansions') {
      root.innerHTML = `
        <p class="panel-sub" style="margin-bottom:12px;">※大工屋「ベルオリバー」（水曜定休）で依頼できます。</p>
        <div class="card-grid card-grid-items">
          ${(DATA.expansions || []).map(e => {
            const checked = Boolean(state.checked[e.id]);
            return `
              <article class="item-card ${checked ? 'is-checked' : ''}">
                <div class="ic-head">
                  <span class="ic-title-btn" style="cursor:default;">${esc(e.name)}</span>
                  <button type="button" class="check-toggle ${checked ? 'is-on' : ''}" data-check-id="${esc(e.id)}" aria-label="${esc(e.name)}を建築済みにする" aria-pressed="${checked}">✓</button>
                </div>
                <div class="pill-wrap"><span class="item-pill pill-tag">${esc(e.category)}</span></div>
                <div class="ic-stats" style="grid-template-columns:1fr;">
                  <div class="ic-stat"><span>必要素材</span><strong>${esc(e.materials)}</strong></div>
                </div>
                <p class="ic-note">${esc(e.effect)}</p>
              </article>
            `;
          }).join('')}
        </div>
      `;
    }
  }

  // =========================================================
  // ひみつ道具
  // =========================================================
  function renderGadgetFilters() {
    const wrap = document.getElementById('gadget-cat-filters');
    if (!wrap) return;
    const cats = ['all', ...new Set((DATA.gadgets || []).map(g => g.category))];
    wrap.innerHTML = cats.map(c => `
      <button type="button" class="chip-btn ${state.gadgetCat === c ? 'is-active' : ''}" data-gc="${esc(c)}">${c === 'all' ? 'すべて' : esc(c)}</button>
    `).join('');
    wrap.querySelectorAll('[data-gc]').forEach(btn => {
      btn.addEventListener('click', () => {
        state.gadgetCat = btn.dataset.gc;
        renderGadgetFilters();
        renderGadgets();
      });
    });
  }

  function renderGadgets() {
    const grid = document.getElementById('gadget-grid');
    const countEl = document.getElementById('gadget-count');
    if (!grid) return;

    const q = norm(document.getElementById('gadget-search')?.value || '');
    const priorityOnly = Boolean(document.getElementById('gadget-priority-only')?.checked);

    const list = (DATA.gadgets || []).filter(g => {
      if (state.gadgetCat !== 'all' && g.category !== state.gadgetCat) return false;
      if (priorityOnly && g.priority === '通常') return false;
      if (!q) return true;
      return norm([g.name, g.category, g.howToGet, g.effect].join(' ')).includes(q);
    });

    if (countEl) countEl.textContent = `${list.length} 個を表示中`;
    if (!list.length) {
      grid.innerHTML = '<div class="empty-state">条件に合うひみつ道具が見つかりませんでした。</div>';
      return;
    }

    grid.innerHTML = list.map(g => {
      const checked = Boolean(state.checked[g.id]);
      const prCls = g.priority === '最優先' ? 'pill-priority' : g.priority === 'おすすめ' ? 'pill-easy' : 'pill-tag';
      return `
        <article class="item-card ${checked ? 'is-checked' : ''}">
          <div class="ic-head">
            <button type="button" class="ic-title-btn" data-open-item="${esc(g.name)}">${esc(g.name)}</button>
            <button type="button" class="check-toggle ${checked ? 'is-on' : ''}" data-check-id="${esc(g.id)}" aria-label="${esc(g.name)}を入手済みにする" aria-pressed="${checked}">✓</button>
          </div>
          <div class="pill-wrap">
            <span class="item-pill pill-like">${esc(g.category)}</span>
            <span class="item-pill ${prCls}">${esc(g.priority)}</span>
          </div>
          <div class="ic-stats" style="grid-template-columns:1fr;">
            <div class="ic-stat"><span>入手条件</span><strong>${esc(g.howToGet)}</strong></div>
          </div>
          <p class="ic-note">${esc(g.effect)}</p>
        </article>
      `;
    }).join('');
  }

  // =========================================================
  // 年間お祭り＆攻略ガイド
  // =========================================================
  function renderFestivalFilters() {
    const wrap = document.getElementById('festival-season-filters');
    if (!wrap) return;
    const items = [
      { key: 'all', label: 'すべて' },
      { key: 'spring', label: '🌸 春' },
      { key: 'summer', label: '☀️ 夏' },
      { key: 'autumn', label: '🍁 秋' },
      { key: 'winter', label: '❄️ 冬' }
    ];
    wrap.innerHTML = items.map(it => `
      <button type="button" class="chip-btn ${state.festivalSeason === it.key ? 'is-active' : ''}" data-fs="${it.key}">${it.label}</button>
    `).join('');
    wrap.querySelectorAll('[data-fs]').forEach(btn => {
      btn.addEventListener('click', () => {
        state.festivalSeason = btn.dataset.fs;
        renderFestivalFilters();
        renderFestivals();
      });
    });
  }

  function renderFestivals() {
    const grid = document.getElementById('festival-grid');
    if (!grid) return;
    const list = (DATA.festivals || []).filter(f => state.festivalSeason === 'all' || f.season === state.festivalSeason);
    grid.innerHTML = list.map(f => `
      <article class="fest-card">
        <div class="fest-top">
          ${seasonBadges(f.season)}
          <span class="fest-day">${esc(f.day)}</span>
        </div>
        <h3 class="fest-name">${esc(f.name)}</h3>
        <div class="fest-meta">📍 ${esc(f.place)}｜⏰ ${esc(f.time)}</div>
        <p class="ic-note">${esc(f.tip)}</p>
      </article>
    `).join('');
  }

  function renderGuides() {
    const guides = DATA.guides || {};
    const beg = document.getElementById('guide-beginner');
    if (beg) {
      beg.innerHTML = (guides.beginnerSteps || []).map(s => `
        <div class="step-card">
          <span class="step-num">${esc(s.step)}</span>
          <div>
            <h3>${esc(s.title)}</h3>
            <p>${esc(s.detail)}</p>
          </div>
        </div>
      `).join('');
    }
    const money = document.getElementById('guide-money');
    if (money) {
      money.innerHTML = (guides.moneyMaking || []).map(m => `
        <article class="info-card">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
            <span class="item-pill pill-easy">${esc(m.phase)}</span>
            <span class="rating-stars">${esc(m.rating)}</span>
          </div>
          <h3>${esc(m.title)}</h3>
          <p>${esc(m.detail)}</p>
        </article>
      `).join('');
    }
    const seasonalMoney = document.getElementById('guide-seasonal-money');
    if (seasonalMoney) {
      seasonalMoney.innerHTML = (guides.seasonalMoneyMaking || []).map(sm => `
        <article class="info-card sm-card sm-${esc(sm.season)}">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-bottom:6px;">
            <span class="season-badge sb-${esc(sm.season)}">${sm.icon} ${esc(sm.label)}</span>
            <span class="sm-highlight">${esc(sm.highlight)}</span>
          </div>
          <div class="sm-list">
            <div class="sm-row"><span class="sm-badge sm-early">序盤</span><p>${esc(sm.early)}</p></div>
            <div class="sm-row"><span class="sm-badge sm-mid">中盤</span><p>${esc(sm.mid)}</p></div>
            <div class="sm-row"><span class="sm-badge sm-late">終盤</span><p>${esc(sm.late)}</p></div>
          </div>
        </article>
      `).join('');
    }
    const fishingSpots = document.getElementById('guide-fishing-spots');
    if (fishingSpots) {
      fishingSpots.innerHTML = (guides.fishingSpots || []).map(fs => `
        <article class="info-card">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:4px;">
            <span class="item-pill pill-like">${esc(fs.bestTime)}</span>
          </div>
          <h3>${esc(fs.spot)}</h3>
          <div class="ic-stats" style="grid-template-columns:1fr;margin:8px 0;">
            <div class="ic-stat"><span>狙い目の魚</span><strong>${esc(fs.targets)}</strong></div>
          </div>
          <p>💡 ${esc(fs.tip)}</p>
        </article>
      `).join('');
    }
    const tips = document.getElementById('guide-tips');
    if (tips) {
      tips.innerHTML = (guides.helperTips || []).map(t => `
        <article class="info-card">
          <h3>💡 ${esc(t.title)}</h3>
          <p>${esc(t.detail)}</p>
        </article>
      `).join('');
    }
  }

  // =========================================================
  // ネイティブ <dialog> 詳細・逆引きモーダル
  // =========================================================
  function openDetailDialog(badge, title, htmlBody) {
    const dlg = document.getElementById('detail-dialog');
    if (!dlg) return;
    document.getElementById('dialog-badge').textContent = badge;
    document.getElementById('dialog-title').textContent = title;
    document.getElementById('dialog-body').innerHTML = htmlBody;
    if (!dlg.open) dlg.showModal();
  }

  function openVillagerModal(villagerId) {
    const v = (DATA.villagers || []).find(x => x.id === villagerId);
    if (!v) return;
    const html = `
      <p style="margin:0;color:var(--text-sub);">${esc(v.description)}</p>
      <div class="dialog-section">
        <dl class="dialog-kv">
          <dt>所属</dt><dd>${esc(v.group)}</dd>
          <dt>役割・お店</dt><dd>${esc(v.shopOrRole)}</dd>
          <dt>攻略メモ</dt><dd>${esc(v.note)}</dd>
        </dl>
      </div>
      ${(v.friendshipUnlocks && v.friendshipUnlocks.length) ? `<div class="dialog-section"><h3>🌟 好感度アップで解放・できること</h3><ul class="unlock-list">${v.friendshipUnlocks.map(u => `<li>${esc(u)}</li>`).join('')}</ul></div>` : ''}
      ${v.loves.length ? `<div class="dialog-section"><h3>❤️ 大好物</h3><div class="pill-wrap">${v.loves.map(x => `<button type="button" class="item-pill pill-love" data-open-item="${esc(x)}">${esc(x)}</button>`).join('')}</div></div>` : ''}
      ${v.likes.length ? `<div class="dialog-section"><h3>💙 好物</h3><div class="pill-wrap">${v.likes.map(x => `<button type="button" class="item-pill pill-like" data-open-item="${esc(x)}">${esc(x)}</button>`).join('')}</div></div>` : ''}
      ${v.easyGifts.length ? `<div class="dialog-section"><h3>🌱 序盤おすすめ</h3><div class="pill-wrap">${v.easyGifts.map(x => `<button type="button" class="item-pill pill-easy" data-open-item="${esc(x)}">${esc(x)}</button>`).join('')}</div></div>` : ''}
      ${v.dislikes.length ? `<div class="dialog-section"><h3>💦 苦手な物</h3><div class="pill-wrap">${v.dislikes.map(x => `<span class="item-pill pill-dislike">${esc(x)}</span>`).join('')}</div></div>` : ''}
    `;
    openDetailDialog(`${v.icon || '🙂'} 住人詳細`, v.name, html);
  }

  function openItemModal(itemName) {
    const found = findItemEntity(itemName);
    const gifts = getGiftRecipients(itemName);
    const usedInRecipes = getRecipesUsing(itemName);

    let badge = 'アイテム逆引き';
    let title = itemName;
    let body = '';

    if (found) {
      const it = found.item;
      if (found.type === 'villager') {
        openVillagerModal(it.id);
        return;
      }
      if (found.type === 'crop') {
        badge = `🌱 作物・${it.category}`;
        body += `
          <div class="dialog-section">
            <dl class="dialog-kv">
              <dt>季節</dt><dd>${seasonBadges(it.season)} ${it.year2Only ? '<span class="item-pill pill-year2">2年目解禁</span>' : ''}</dd>
              <dt>成長日数</dt><dd>${it.days}日${it.regrowDays ? `（連作 ${it.regrowDays}日毎・最大${it.maxHarvest}回）` : ''}</dd>
              <dt>売値目安</dt><dd>${it.sellPrice}G（※品質☆で大きく上昇）</dd>
              <dt>メモ</dt><dd>${esc(it.note)}</dd>
            </dl>
          </div>
        `;
      } else if (found.type === 'recipe') {
        badge = '🍳 料理レシピ';
        body += `
          <div class="dialog-section">
            <dl class="dialog-kv">
              <dt>調理器具</dt><dd>🥄 ${esc(it.utensil)}</dd>
              <dt>基本材料</dt><dd>${it.ingredients.map(i => `<button type="button" class="item-pill pill-tag" style="cursor:pointer;" data-open-item="${esc(i)}">${esc(i)}</button>`).join(' ')}</dd>
              ${it.bonus ? `<dt>＋追加食材</dt><dd><button type="button" class="item-pill pill-easy" data-open-item="${esc(it.bonus)}">＋ ${esc(it.bonus)}</button></dd>` : ''}
              <dt>メモ</dt><dd>${esc(it.note)}</dd>
            </dl>
          </div>
        `;
      } else if (found.type === 'fish') {
        badge = '🎣 魚データ';
        body += `
          <div class="dialog-section">
            <dl class="dialog-kv">
              <dt>季節</dt><dd>${seasonBadges(it.seasons)}</dd>
              <dt>場所</dt><dd>${esc(it.location)}</dd>
              <dt>時間・天候</dt><dd>${esc(it.time)} / ${esc(it.weather)}</dd>
              <dt>まきエサ</dt><dd>${esc(it.baitTip)}（レア度：${esc(it.rarity)}）</dd>
              <dt>メモ</dt><dd>${esc(it.note)}</dd>
            </dl>
          </div>
        `;
      } else if (found.type === 'bug') {
        badge = '🐞 虫データ';
        body += `
          <div class="dialog-section">
            <dl class="dialog-kv">
              <dt>季節</dt><dd>${seasonBadges(it.seasons)}</dd>
              <dt>分類・レア度</dt><dd>${esc(it.category)} / ${esc(it.rarity)}</dd>
              <dt>時間帯</dt><dd>${esc(it.time)}</dd>
              <dt>場所</dt><dd>${esc(it.locations.join('・'))}</dd>
              <dt>捕獲コツ</dt><dd>${esc(it.tip)}</dd>
            </dl>
          </div>
        `;
      } else if (found.type === 'gadget') {
        badge = `🔔 ひみつ道具（${it.category}）`;
        body += `
          <div class="dialog-section">
            <dl class="dialog-kv">
              <dt>重要度</dt><dd>${esc(it.priority)}</dd>
              <dt>入手条件</dt><dd>${esc(it.howToGet)}</dd>
              <dt>効果</dt><dd>${esc(it.effect)}</dd>
            </dl>
          </div>
        `;
      }
    }

    if (gifts.length) {
      body += `
        <div class="dialog-section">
          <h3>🎁 このアイテムへの住人の反応</h3>
          <div class="pill-wrap">
            ${gifts.map(g => {
              if (g.level === 'love') return `<button type="button" class="item-pill pill-love" data-open-villager="${esc(g.villager.id)}">❤️ ${esc(g.villager.name)}（大好物）</button>`;
              if (g.level === 'like') return `<button type="button" class="item-pill pill-like" data-open-villager="${esc(g.villager.id)}">💙 ${esc(g.villager.name)}（好物）</button>`;
              return `<button type="button" class="item-pill pill-dislike" data-open-villager="${esc(g.villager.id)}">💦 ${esc(g.villager.name)}（苦手）</button>`;
            }).join('')}
          </div>
        </div>
      `;
    }

    if (usedInRecipes.length && (!found || found.type !== 'recipe')) {
      body += `
        <div class="dialog-section">
          <h3>🍳 このアイテムを使う料理（${usedInRecipes.length}品）</h3>
          <div class="pill-wrap">
            ${usedInRecipes.map(r => `<button type="button" class="item-pill pill-easy" data-open-item="${esc(r.name)}">${esc(r.name)}</button>`).join('')}
          </div>
        </div>
      `;
    }

    if (!body) {
      body = `
        <p style="margin:0;color:var(--text-sub);">
          「${esc(itemName)}」は個別図鑑ページ未登録の素材・鉱石・料理です。採掘・牧場・お店・採集などで入手できます。
        </p>
      `;
    }

    openDetailDialog(badge, title, body);
  }

  // =========================================================
  // 横断リアルタイム検索
  // =========================================================
  function setupGlobalSearch() {
    const input = document.getElementById('global-search-input');
    const clearBtn = document.getElementById('search-clear-btn');
    const dropdown = document.getElementById('search-results-dropdown');
    const liveStatus = document.getElementById('search-live-status');
    const wrap = document.getElementById('global-search-wrap');
    if (!input || !dropdown) return;

    function closeDropdown() {
      dropdown.hidden = true;
      input.setAttribute('aria-expanded', 'false');
    }

    function runSearch() {
      const raw = input.value.trim();
      clearBtn.hidden = !raw;
      if (!raw) {
        closeDropdown();
        liveStatus.textContent = '';
        return;
      }
      const q = norm(raw);
      const matches = SEARCH_INDEX.filter(entry =>
        norm(entry.title).includes(q) || entry.keywords.includes(q)
      ).sort((a, b) => {
        const aTitle = norm(a.title).includes(q) ? 0 : 1;
        const bTitle = norm(b.title).includes(q) ? 0 : 1;
        return aTitle - bTitle;
      });

      const shown = matches.slice(0, 20);
      liveStatus.textContent = `${matches.length}件ヒット`;
      dropdown.hidden = false;
      input.setAttribute('aria-expanded', 'true');

      if (!shown.length) {
        dropdown.innerHTML = `<div class="search-empty">「${esc(raw)}」に合うデータが見つかりませんでした。</div>`;
        return;
      }

      dropdown.innerHTML = shown.map((m, i) => `
        <button type="button" class="search-item" role="option" data-search-idx="${i}">
          <span class="search-item-cat">${esc(m.catLabel)}</span>
          <span class="search-item-main">
            <span class="search-item-title">${esc(m.title)}</span>
            <span class="search-item-sub">${esc(m.sub)}</span>
          </span>
        </button>
      `).join('');

      if (matches.length > shown.length) {
        dropdown.innerHTML += `<div class="search-empty" style="padding:8px;">他 ${matches.length - shown.length} 件（文字を絞ってください）</div>`;
      }

      dropdown.querySelectorAll('[data-search-idx]').forEach(btn => {
        btn.addEventListener('click', () => {
          const hit = shown[Number(btn.dataset.searchIdx)];
          closeDropdown();
          if (hit.type === 'villager') {
            switchTab('villagers');
            openVillagerModal(hit.item.id);
          } else if (hit.type === 'shop' || hit.type === 'festival') {
            switchTab('shops');
          } else if (hit.type === 'maker' || hit.type === 'expansion') {
            state.ranchTab = hit.type === 'maker' ? 'makers' : 'expansions';
            renderRanchContent();
            switchTab('ranch');
          } else {
            switchTab(hit.tab);
            openItemModal(hit.item.name);
          }
        });
      });
    }

    input.addEventListener('input', runSearch);
    input.addEventListener('focus', () => { if (input.value.trim()) runSearch(); });
    clearBtn.addEventListener('click', () => {
      input.value = '';
      clearBtn.hidden = true;
      closeDropdown();
      input.focus();
    });
    document.addEventListener('click', e => {
      if (wrap && !wrap.contains(e.target)) closeDropdown();
    });
    document.addEventListener('keydown', e => {
      if (e.key === '/' && document.activeElement?.tagName !== 'INPUT' && document.activeElement?.tagName !== 'TEXTAREA') {
        e.preventDefault();
        input.focus();
      } else if (e.key === 'Escape' && !dropdown.hidden) {
        closeDropdown();
      }
    });
  }

  // =========================================================
  // バックアップ入出力・リセット
  // =========================================================
  function setupProgressBackup() {
    const expBtn = document.getElementById('export-progress-btn');
    const impInput = document.getElementById('import-progress-input');
    const resetBtn = document.getElementById('reset-progress-btn');

    if (expBtn) {
      expBtn.addEventListener('click', () => {
        const payload = JSON.stringify({
          app: 'doraemon2-guide',
          exportedAt: new Date().toISOString(),
          checked: state.checked
        }, null, 2);
        const blob = new Blob([payload], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'doraemon2-progress.json';
        a.click();
        URL.revokeObjectURL(url);
        showToast('進捗データを書き出しました！');
      });
    }

    if (impInput) {
      impInput.addEventListener('change', async () => {
        const file = impInput.files?.[0];
        if (!file) return;
        try {
          const text = await file.text();
          const json = JSON.parse(text);
          if (!json || typeof json.checked !== 'object') throw new Error('invalid');
          state.checked = json.checked;
          saveChecked();
          rerenderCheckableViews();
          showToast('進捗データを読み込みました！');
        } catch {
          showToast('JSONファイルの形式が正しくありません');
        } finally {
          impInput.value = '';
        }
      });
    }

    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        if (!confirm('図鑑・進捗チェックをすべてリセットしますか？')) return;
        state.checked = {};
        saveChecked();
        rerenderCheckableViews();
        showToast('進捗チェックをリセットしました');
      });
    }
  }

  function rerenderCheckableViews() {
    updateProgressUI();
    renderCrops();
    renderRecipes();
    renderFish();
    renderBugs();
    renderRanchContent();
    renderGadgets();
  }

  // =========================================================
  // イベント委譲（モーダル・チェック・タブ遷移）
  // =========================================================
  function setupGlobalClicks() {
    document.addEventListener('click', e => {
      const checkBtn = e.target.closest('[data-check-id]');
      if (checkBtn) {
        const id = checkBtn.dataset.checkId;
        const on = toggleCheck(id);
        checkBtn.classList.toggle('is-on', on);
        checkBtn.setAttribute('aria-pressed', on ? 'true' : 'false');
        checkBtn.closest('.item-card')?.classList.toggle('is-checked', on);
        return;
      }

      const openV = e.target.closest('[data-open-villager]');
      if (openV) {
        openVillagerModal(openV.dataset.openVillager);
        return;
      }

      const openI = e.target.closest('[data-open-item]');
      if (openI) {
        openItemModal(openI.dataset.openItem);
        return;
      }

      const jumpBtn = e.target.closest('[data-jump]');
      if (jumpBtn) {
        const target = jumpBtn.dataset.jump;
        if (target === 'guides-anchor') {
          switchTab('shops', { scrollTo: 'guides-anchor' });
        } else {
          switchTab(target);
        }
        return;
      }

      const tabBtn = e.target.closest('[data-tab]');
      if (tabBtn) {
        switchTab(tabBtn.dataset.tab);
        return;
      }

      const ranchBtn = e.target.closest('[data-ranch-tab]');
      if (ranchBtn) {
        state.ranchTab = ranchBtn.dataset.ranchTab;
        renderRanchContent();
        return;
      }

      const seasonBtn = e.target.closest('[data-season-set]');
      if (seasonBtn) {
        applySeason(seasonBtn.dataset.seasonSet);
        showToast(`${SEASON_META[state.season].icon} ${SEASON_META[state.season].label}に切り替えました`);
      }
    });

    // ブランドクリックでホーム
    document.getElementById('brand-home-btn')?.addEventListener('click', () => switchTab('home'));

    // テーマ切替
    document.getElementById('theme-toggle-btn')?.addEventListener('click', () => {
      applyTheme(state.theme === 'dark' ? 'light' : 'dark');
    });

    // モバイル下部検索ボタン
    document.getElementById('mb-search-btn')?.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      setTimeout(() => document.getElementById('global-search-input')?.focus(), 180);
    });

    // モーダル閉じ
    const dlg = document.getElementById('detail-dialog');
    document.getElementById('dialog-close-btn')?.addEventListener('click', () => dlg?.close());
    dlg?.addEventListener('click', e => {
      if (e.target === dlg) dlg.close();
    });
  }

  function setupFilterInputs() {
    document.getElementById('villager-search')?.addEventListener('input', renderVillagers);
    ['crop-search', 'crop-season-filter', 'crop-cat-filter', 'crop-sort', 'crop-year1-only'].forEach(id => {
      document.getElementById(id)?.addEventListener(id.includes('search') ? 'input' : 'change', renderCrops);
    });
    ['recipe-search', 'recipe-loved-only'].forEach(id => {
      document.getElementById(id)?.addEventListener(id.includes('search') ? 'input' : 'change', renderRecipes);
    });
    ['fish-search', 'fish-season-filter', 'fish-location-filter', 'fish-rarity-filter'].forEach(id => {
      document.getElementById(id)?.addEventListener(id.includes('search') ? 'input' : 'change', renderFish);
    });
    ['bug-search', 'bug-season-filter', 'bug-cat-filter', 'bug-time-filter'].forEach(id => {
      document.getElementById(id)?.addEventListener(id.includes('search') ? 'input' : 'change', renderBugs);
    });
    ['gadget-search', 'gadget-priority-only'].forEach(id => {
      document.getElementById(id)?.addEventListener(id.includes('search') ? 'input' : 'change', renderGadgets);
    });
  }

  // =========================================================
  // 初期化
  // =========================================================
  function init() {
    applyTheme(state.theme);
    applySeason(state.season);

    renderHomeCategoryCards();
    syncShopCheckers();
    renderVillagerFilters();
    renderVillagers();
    renderCrops();
    renderUtensils();
    renderRecipeFilters();
    renderRecipes();
    renderFish();
    populateBugCategories();
    renderBugs();
    renderRanchContent();
    renderGadgetFilters();
    renderGadgets();
    renderFestivalFilters();
    renderFestivals();
    renderGuides();
    updateProgressUI();

    setupGlobalSearch();
    setupGlobalClicks();
    setupFilterInputs();
    setupProgressBackup();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
