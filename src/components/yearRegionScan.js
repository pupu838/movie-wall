// ========================================
// Step 3: 年份×地区 块扫描
// 展示海报网格，支持三种快速操作
// ========================================

import { discoverMovies, imgUrl } from '../api/tmdb.js';
import { addMovies, removeMovie, hasMovie, getExcludedGenres } from '../store/movieStore.js';

const POSTER_PLACEHOLDER = `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 300"><rect fill="#1a1a2e" width="200" height="300"/><text x="100" y="140" fill="#606078" text-anchor="middle" font-size="40">🎬</text><text x="100" y="180" fill="#606078" text-anchor="middle" font-size="14" font-family="sans-serif">无海报</text></svg>`)}`;

const REGIONS = [
  { code: 'CN', name: '华语', flag: '🇨🇳' },
  { code: 'US', name: '好莱坞', flag: '🇺🇸' },
  { code: 'KR', name: '韩国', flag: '🇰🇷' },
  { code: 'JP', name: '日本', flag: '🇯🇵' },
  { code: '', name: '其他热门', flag: '🌍' },
];

export async function renderYearRegionScan(container, onCountChange) {
  const currentYear = new Date().getFullYear();
  const defaultStartYear = currentYear - 5;

  container.innerHTML = `
    <div class="fade-in">
      <h2 class="wizard-section-title">📅 年份 × 地区 快速扫描</h2>
      <p class="wizard-section-desc">
        设置年份和地区，然后对每个块：<br>
        <strong>"都看了"</strong> = 全加 → <strong>"选几部"</strong> = 展开海报点选 → <strong>"跳过"</strong> = 不看继续
      </p>
      <div class="year-region-config" id="yr-config">
        <div class="config-group">
          <label>开始年份</label>
          <select id="yr-start">
            ${Array.from({ length: 30 }, (_, i) => currentYear - i)
      .map(y => `<option value="${y}" ${y === defaultStartYear ? 'selected' : ''}>${y}</option>`)
      .join('')}
          </select>
        </div>
        <div class="config-group">
          <label>结束年份</label>
          <select id="yr-end">
            ${Array.from({ length: 30 }, (_, i) => currentYear - i)
      .map(y => `<option value="${y}" ${y === currentYear ? 'selected' : ''}>${y}</option>`)
      .join('')}
          </select>
        </div>
        <div class="config-group">
          <label>选择常看地区</label>
          <div class="region-checkboxes" id="region-checks">
            ${REGIONS.map(r => `
              <div class="region-checkbox ${r.code === 'CN' || r.code === 'US' ? 'active' : ''}" data-code="${r.code}">
                ${r.flag} ${r.name}
              </div>
            `).join('')}
          </div>
        </div>
      </div>
      <div style="text-align: center; margin-bottom: 2rem;">
        <button class="btn btn-primary" id="yr-start-scan">🚀 开始扫描</button>
      </div>
      <div id="yr-blocks"></div>
    </div>
  `;

  // Region toggle
  const regionChecks = container.querySelector('#region-checks');
  regionChecks.addEventListener('click', (e) => {
    const cb = e.target.closest('.region-checkbox');
    if (cb) cb.classList.toggle('active');
  });

  // Start scan
  container.querySelector('#yr-start-scan').addEventListener('click', async () => {
    const startYear = parseInt(container.querySelector('#yr-start').value);
    const endYear = parseInt(container.querySelector('#yr-end').value);
    const activeRegions = [...container.querySelectorAll('.region-checkbox.active')]
      .map(el => REGIONS.find(r => r.code === el.dataset.code))
      .filter(Boolean);

    if (startYear > endYear) {
      alert('开始年份不能大于结束年份');
      return;
    }

    const blocksEl = container.querySelector('#yr-blocks');
    blocksEl.innerHTML = '<div class="loading-container"><div class="spinner"></div><span>正在加载电影数据...</span></div>';

    const excludedGenres = getExcludedGenres();

    // 预加载所有数据
    const allBlocks = [];
    for (let year = endYear; year >= startYear; year--) {
      for (const region of activeRegions) {
        allBlocks.push({ year, region });
      }
    }

    // 逐块渲染
    blocksEl.innerHTML = '';
    for (const block of allBlocks) {
      const blockEl = await createYearBlock(block.year, block.region, excludedGenres, onCountChange);
      blocksEl.appendChild(blockEl);
    }
  });
}

async function createYearBlock(year, region, excludedGenres, onCountChange) {
  const wrapper = document.createElement('div');
  wrapper.className = 'year-block';

  let movies = null;
  let selectedIds = new Set();

  wrapper.innerHTML = `
    <div class="year-block-header">
      <h3>${region.flag} ${year} · ${region.name} 热门</h3>
      <div class="year-block-actions">
        <button class="block-action-btn" data-action="select-all">✅ 都看了</button>
        <button class="block-action-btn" data-action="select-some">🎯 选几部</button>
        <button class="block-action-btn" data-action="skip">⏭️ 跳过</button>
      </div>
    </div>
    <div class="year-block-grid-wrap" style="display:none">
      <div class="movie-grid year-movie-grid"></div>
    </div>
  `;

  const btns = wrapper.querySelectorAll('.block-action-btn');
  const gridWrap = wrapper.querySelector('.year-block-grid-wrap');
  const grid = wrapper.querySelector('.year-movie-grid');

  async function ensureLoaded() {
    if (movies) return;
    try {
      const data = await discoverMovies({
        year,
        region: region.code || undefined,
        excludeGenres,
      });
      movies = (data.results || []).filter(m => m.poster_path).slice(0, 15);
    } catch (e) {
      movies = [];
      console.warn(`Failed to load movies for ${year}/${region.code}:`, e);
    }
  }

  btns.forEach(btn => {
    btn.addEventListener('click', async () => {
      const action = btn.dataset.action;
      btns.forEach(b => b.className = 'block-action-btn');

      if (action === 'select-all') {
        btn.classList.add('active-all');
        btn.textContent = '⏳...';
        await ensureLoaded();
        btn.textContent = '✅ 都看了';
        selectedIds = new Set(movies.map(m => m.id));
        addMovies(movies);
        // 展示海报让用户可以取消几部
        renderGrid(grid, movies, selectedIds, onCountChange);
        gridWrap.style.display = 'block';
        if (onCountChange) onCountChange();
      } else if (action === 'select-some') {
        btn.classList.add('active-all');
        btn.textContent = '⏳...';
        await ensureLoaded();
        btn.textContent = '🎯 选几部';
        // ★ 默认不选，用户点哪个选哪个
        selectedIds = new Set();
        renderGrid(grid, movies, selectedIds, onCountChange);
        gridWrap.style.display = 'block';
      } else {
        btn.classList.add('active-skip');
        gridWrap.style.display = 'none';
        // 移除之前在这个块里选的
        if (movies) {
          for (const m of movies) {
            if (hasMovie(m.id)) removeMovie(m.id);
          }
        }
        selectedIds.clear();
        if (onCountChange) onCountChange();
      }
    });
  });

  return wrapper;
}

function renderGrid(gridEl, movies, selectedIds, onCountChange) {
  gridEl.innerHTML = movies.map(m => `
    <div class="movie-grid-item ${selectedIds.has(m.id) ? 'selected' : ''}" data-id="${m.id}">
      <img src="${imgUrl(m.poster_path, 'w185')}" alt="${m.title}"
           loading="lazy"
           onerror="this.src='${POSTER_PLACEHOLDER}'">
      <div class="item-info">
        <div class="item-title">${m.title || m.original_title}</div>
        <div class="item-year">${(m.release_date || '').slice(0, 4)} · ⭐ ${(m.vote_average || 0).toFixed(1)}</div>
      </div>
    </div>
  `).join('');

  gridEl.addEventListener('click', (e) => {
    const item = e.target.closest('.movie-grid-item');
    if (!item) return;
    const id = parseInt(item.dataset.id);
    const movie = movies.find(m => m.id === id);
    if (!movie) return;

    if (selectedIds.has(id)) {
      selectedIds.delete(id);
      item.classList.remove('selected');
      if (hasMovie(id)) removeMovie(id);
    } else {
      selectedIds.add(id);
      item.classList.add('selected');
      addMovies([movie]);
    }
    if (onCountChange) onCountChange();
  });
}
