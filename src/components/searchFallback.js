// ========================================
// Step 4: 搜索兜底
// ========================================

import { searchMovies, imgUrl } from '../api/tmdb.js';
import { addMovie, removeMovie, hasMovie, getMovieCount } from '../store/movieStore.js';

let searchTimeout = null;

const POSTER_PLACEHOLDER = `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 300"><rect fill="#1a1a2e" width="200" height="300"/><text x="100" y="140" fill="#606078" text-anchor="middle" font-size="40">🎬</text><text x="100" y="180" fill="#606078" text-anchor="middle" font-size="14" font-family="sans-serif">无海报</text></svg>`)}`;

export async function renderSearchFallback(container, onCountChange) {
  container.innerHTML = `
    <div class="fade-in">
      <h2 class="wizard-section-title">🔍 搜索补漏</h2>
      <p class="wizard-section-desc">
        还有没有遗漏的电影？直接搜索添加。完成后点击下方"进入电影墙"。
      </p>
      <div class="search-container">
        <div class="search-box">
          <input type="text" class="search-input" id="search-input" 
                 placeholder="输入电影名搜索，如：肖申克的救赎、Inception..." autofocus>
        </div>
        <div class="search-results" id="search-results"></div>
      </div>
      <div style="text-align:center; margin-top:2rem; padding:1.5rem; background:var(--bg-card); border-radius:var(--radius-md); border:1px solid var(--border);">
        <p style="color: var(--text-secondary); margin-bottom:0.75rem;">
          已添加 <strong style="color:var(--accent); font-size:1.2rem;" id="final-count">${getMovieCount()}</strong> 部电影
        </p>
      </div>
    </div>
  `;

  const input = container.querySelector('#search-input');
  const resultsEl = container.querySelector('#search-results');
  const countEl = container.querySelector('#final-count');

  input.addEventListener('input', () => {
    clearTimeout(searchTimeout);
    const query = input.value.trim();
    if (!query) {
      resultsEl.innerHTML = '';
      return;
    }
    searchTimeout = setTimeout(async () => {
      try {
        resultsEl.innerHTML = '<div class="loading-container"><div class="spinner"></div></div>';
        const data = await searchMovies(query);
        const movies = (data.results || []).slice(0, 20);
        if (movies.length === 0) {
          resultsEl.innerHTML = '<p style="text-align:center; color:var(--text-dim); padding:2rem;">没有找到相关电影</p>';
          return;
        }
        resultsEl.innerHTML = movies.map(m => `
          <div class="movie-grid-item ${hasMovie(m.id) ? 'selected' : ''}" data-id="${m.id}">
            <img src="${imgUrl(m.poster_path, 'w185')}" alt="${m.title}"
                 loading="lazy"
                 onerror="this.src='${POSTER_PLACEHOLDER}'">
            <div class="item-info">
              <div class="item-title">${m.title || m.original_title || '未知'}</div>
              <div class="item-year">${(m.release_date || '').slice(0, 4)} · ⭐ ${(m.vote_average || 0).toFixed(1)}</div>
            </div>
          </div>
        `).join('');

        // Store movie data for later adding
        resultsEl._movies = movies;

      } catch (e) {
        resultsEl.innerHTML = `<p style="color:var(--danger); text-align:center; padding:2rem;">搜索失败: ${e.message}</p>`;
      }
    }, 400);
  });

  resultsEl.addEventListener('click', (e) => {
    const item = e.target.closest('.movie-grid-item');
    if (!item) return;
    const id = parseInt(item.dataset.id);
    if (hasMovie(id)) {
      removeMovie(id);
      item.classList.remove('selected');
    } else {
      const movie = (resultsEl._movies || []).find(m => m.id === id);
      if (movie) addMovie(movie);
      item.classList.add('selected');
    }
    countEl.textContent = getMovieCount();
    if (onCountChange) onCountChange();
  });
}
