// ========================================
// Step 1: 类型排除（Genre Exclusion）
// 1 click = 排除 100+ 部电影
// ========================================

import { getGenres } from '../api/tmdb.js';
import { setExcludedGenres, getExcludedGenres } from '../store/movieStore.js';

export async function renderGenreExclusion(container, onComplete) {
  container.innerHTML = `
    <div class="fade-in">
      <h2 class="wizard-section-title">🚫 排除你不看的类型</h2>
      <p class="wizard-section-desc">
        点击你<strong>完全不看</strong>的电影类型，后续步骤中这些类型的电影将被自动过滤。<br>
        每排除一个类型 = 节省上百次操作。不确定的就别排除。
      </p>
      <div class="loading-container" id="genre-loading">
        <div class="spinner"></div>
        <span>加载类型列表...</span>
      </div>
      <div class="genre-tags" id="genre-tags" style="display:none"></div>
    </div>
  `;

  try {
    const genres = await getGenres();
    const excluded = new Set(getExcludedGenres());
    const tagsEl = container.querySelector('#genre-tags');
    const loadingEl = container.querySelector('#genre-loading');

    tagsEl.innerHTML = genres.map(g => `
      <div class="genre-tag ${excluded.has(g.id) ? 'excluded' : ''}" data-id="${g.id}">
        ${g.name}
      </div>
    `).join('');

    loadingEl.style.display = 'none';
    tagsEl.style.display = 'flex';

    // Click handler
    tagsEl.addEventListener('click', (e) => {
      const tag = e.target.closest('.genre-tag');
      if (!tag) return;
      const id = parseInt(tag.dataset.id);
      if (excluded.has(id)) {
        excluded.delete(id);
        tag.classList.remove('excluded');
      } else {
        excluded.add(id);
        tag.classList.add('excluded');
      }
      setExcludedGenres([...excluded]);
    });

  } catch (err) {
    container.querySelector('#genre-loading').innerHTML = `
      <p style="color: var(--danger)">加载失败: ${err.message}</p>
      <p style="color: var(--text-dim); font-size: 0.85rem;">请检查 TMDB API Key 是否正确</p>
    `;
  }
}
