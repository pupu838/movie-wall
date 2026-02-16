// ========================================
// 电影墙展示页
// ========================================

import { imgUrl, backdropUrl, getGenres } from '../api/tmdb.js';
import { getAllMovies, removeMovie, getMovieCount, exportData, importData } from '../store/movieStore.js';

let genreMap = {};

export async function renderWall(appEl, onAddMore) {
  // Load genre names
  try {
    const genres = await getGenres();
    genres.forEach(g => { genreMap[g.id] = g.name; });
  } catch (e) {
    console.warn('Failed to load genres:', e);
  }

  function render() {
    const movies = getAllMovies();

    // Genre stats
    const genreCounts = {};
    const yearCounts = {};
    movies.forEach(m => {
      const year = (m.release_date || '').slice(0, 4);
      if (year) yearCounts[year] = (yearCounts[year] || 0) + 1;
      (m.genre_ids || []).forEach(gid => {
        const name = genreMap[gid] || '其他';
        genreCounts[name] = (genreCounts[name] || 0) + 1;
      });
    });
    const topGenres = Object.entries(genreCounts).sort((a, b) => b[1] - a[1]).slice(0, 5);
    const avgRating = movies.length > 0
      ? (movies.reduce((s, m) => s + (m.vote_average || 0), 0) / movies.length).toFixed(1)
      : '0';

    // Build unique genres for filter
    const allGenreIds = new Set();
    movies.forEach(m => (m.genre_ids || []).forEach(id => allGenreIds.add(id)));
    const filterGenres = [...allGenreIds].map(id => ({ id, name: genreMap[id] || `ID:${id}` })).sort((a, b) => a.name.localeCompare(b.name));

    appEl.innerHTML = `
      <div class="wall">
        <div class="wall-header">
          <div class="wall-header-inner">
            <div class="wall-logo">🎬 我的电影墙</div>
            <div class="wall-toolbar">
              <input type="text" class="wall-search" id="wall-search" placeholder="🔍 搜索电影...">
              <select class="filter-select" id="filter-genre">
                <option value="">全部类型</option>
                ${filterGenres.map(g => `<option value="${g.id}">${g.name}</option>`).join('')}
              </select>
              <select class="filter-select" id="filter-sort">
                <option value="added">添加时间</option>
                <option value="rating">评分</option>
                <option value="year">上映年份</option>
                <option value="title">名称</option>
              </select>
              <button class="btn btn-sm btn-primary" id="wall-add-more">+ 添加更多</button>
              <button class="btn btn-sm btn-secondary" id="wall-export" title="导出数据">📤</button>
              <button class="btn btn-sm btn-secondary" id="wall-import" title="导入数据">📥</button>
            </div>
          </div>
        </div>

        <div class="wall-body">
          <div class="stats-bar">
            <div class="stat-item">
              <div class="stat-value">${movies.length}</div>
              <div class="stat-label">已看电影</div>
            </div>
            <div class="stat-item">
              <div class="stat-value">⭐ ${avgRating}</div>
              <div class="stat-label">平均评分</div>
            </div>
            ${topGenres.map(([name, count]) => `
              <div class="stat-item">
                <div class="stat-value">${count}</div>
                <div class="stat-label">${name}</div>
              </div>
            `).join('')}
          </div>

          ${movies.length === 0 ? `
            <div class="empty-state">
              <div class="empty-icon">🎬</div>
              <h3>还没有电影</h3>
              <p>点击上方"添加更多"开始导入你看过的电影</p>
              <button class="btn btn-primary" id="empty-add">🚀 开始导入</button>
            </div>
          ` : `
            <div class="wall-grid" id="wall-grid"></div>
          `}
        </div>
      </div>

      <!-- Movie detail modal -->
      <div class="modal-backdrop" id="modal" style="display:none">
        <div class="modal" id="modal-content"></div>
      </div>

      <!-- Hidden file input for import -->
      <input type="file" id="import-file" accept=".json" style="display:none">
    `;

    // Render movies grid
    renderMovieGrid(movies);

    // Search
    const searchInput = appEl.querySelector('#wall-search');
    searchInput.addEventListener('input', () => applyFilters());

    // Genre filter
    appEl.querySelector('#filter-genre').addEventListener('change', () => applyFilters());

    // Sort
    appEl.querySelector('#filter-sort').addEventListener('change', () => applyFilters());

    // Add more
    const addMoreBtn = appEl.querySelector('#wall-add-more') || appEl.querySelector('#empty-add');
    if (addMoreBtn) addMoreBtn.addEventListener('click', () => onAddMore && onAddMore());
    const emptyAdd = appEl.querySelector('#empty-add');
    if (emptyAdd) emptyAdd.addEventListener('click', () => onAddMore && onAddMore());

    // Export
    appEl.querySelector('#wall-export').addEventListener('click', () => {
      const json = exportData();
      const blob = new Blob([json], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `movie-wall-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
    });

    // Import
    appEl.querySelector('#wall-import').addEventListener('click', () => {
      appEl.querySelector('#import-file').click();
    });
    appEl.querySelector('#import-file').addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        if (importData(reader.result)) {
          render(); // Re-render
        } else {
          alert('导入失败：文件格式不正确');
        }
      };
      reader.readAsText(file);
    });

    // Modal close
    appEl.querySelector('#modal').addEventListener('click', (e) => {
      if (e.target.id === 'modal') closeModal();
    });

    function applyFilters() {
      let filtered = getAllMovies();
      const searchQ = searchInput.value.trim().toLowerCase();
      const genreFilter = appEl.querySelector('#filter-genre').value;
      const sortBy = appEl.querySelector('#filter-sort').value;

      if (searchQ) {
        filtered = filtered.filter(m =>
          (m.title || '').toLowerCase().includes(searchQ) ||
          (m.original_title || '').toLowerCase().includes(searchQ)
        );
      }

      if (genreFilter) {
        const gid = parseInt(genreFilter);
        filtered = filtered.filter(m => (m.genre_ids || []).includes(gid));
      }

      switch (sortBy) {
        case 'rating':
          filtered.sort((a, b) => (b.vote_average || 0) - (a.vote_average || 0));
          break;
        case 'year':
          filtered.sort((a, b) => (b.release_date || '').localeCompare(a.release_date || ''));
          break;
        case 'title':
          filtered.sort((a, b) => (a.title || '').localeCompare(b.title || ''));
          break;
        default: // added
          filtered.sort((a, b) => (b.added_at || '').localeCompare(a.added_at || ''));
      }

      renderMovieGrid(filtered);
    }
  }

  function renderMovieGrid(movies) {
    const grid = appEl.querySelector('#wall-grid');
    if (!grid) return;

    grid.innerHTML = movies.map(m => `
      <div class="wall-movie" data-id="${m.id}">
        <img src="${imgUrl(m.poster_path, 'w342')}" alt="${m.title}" loading="lazy"
             onerror="this.onerror=null;this.src='data:image/svg+xml,'+encodeURIComponent('<svg xmlns=\\'http://www.w3.org/2000/svg\\' viewBox=\\'0 0 200 300\\'><rect fill=\\'%231a1a2e\\' width=\\'200\\' height=\\'300\\'/><text x=\\'100\\' y=\\'150\\' fill=\\'%23606078\\' text-anchor=\\'middle\\' font-size=\\'40\\'>🎬</text></svg>')">
        <div class="movie-hover-info">
          <button class="mh-delete" data-id="${m.id}" title="移除">✕</button>
          <div class="mh-title">${m.title}</div>
          <div class="mh-meta">
            <span class="mh-rating">⭐ ${(m.vote_average || 0).toFixed(1)}</span>
            <span>${(m.release_date || '').slice(0, 4)}</span>
            <span>${(m.genre_ids || []).slice(0, 2).map(id => genreMap[id] || '').filter(Boolean).join(' · ')}</span>
          </div>
        </div>
      </div>
    `).join('');

    // Click to show detail
    grid.addEventListener('click', (e) => {
      // Delete button
      const delBtn = e.target.closest('.mh-delete');
      if (delBtn) {
        e.stopPropagation();
        const id = parseInt(delBtn.dataset.id);
        removeMovie(id);
        render(); // Full re-render to update stats
        return;
      }

      const card = e.target.closest('.wall-movie');
      if (card) {
        const id = parseInt(card.dataset.id);
        const movie = getAllMovies().find(m => m.id === id);
        if (movie) showModal(movie);
      }
    });
  }

  function showModal(movie) {
    const modal = appEl.querySelector('#modal');
    const content = appEl.querySelector('#modal-content');
    const backdrop = movie.backdrop_path ? backdropUrl(movie.backdrop_path) : imgUrl(movie.poster_path, 'w780');

    content.innerHTML = `
      ${backdrop ? `<img class="modal-poster" src="${backdrop}" alt="${movie.title}" onerror="this.style.display='none'">` : ''}
      <div class="modal-content">
        <h2>${movie.title}</h2>
        ${movie.original_title && movie.original_title !== movie.title ? `<p style="color:var(--text-dim); font-size:0.85rem; margin-bottom:0.5rem;">${movie.original_title}</p>` : ''}
        <div class="modal-meta">
          <span>⭐ ${(movie.vote_average || 0).toFixed(1)}</span>
          <span>📅 ${movie.release_date || '未知'}</span>
          <span>${(movie.genre_ids || []).map(id => genreMap[id] || '').filter(Boolean).join(' · ')}</span>
        </div>
        ${movie.overview ? `<p class="modal-overview">${movie.overview}</p>` : ''}
        <button class="btn btn-secondary btn-sm" id="modal-close-btn">关闭</button>
      </div>
    `;

    modal.style.display = 'flex';
    requestAnimationFrame(() => modal.classList.add('visible'));

    content.querySelector('#modal-close-btn').addEventListener('click', closeModal);
  }

  function closeModal() {
    const modal = appEl.querySelector('#modal');
    modal.classList.remove('visible');
    setTimeout(() => { modal.style.display = 'none'; }, 300);
  }

  render();
}
