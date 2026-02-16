// ========================================
// Step 2: 系列批量导入（Series Batch Import）
// 1 click = 添加 3-33 部电影
// ========================================

import { getCollection, imgUrl } from '../api/tmdb.js';
import { SERIES_DATA, getDirectorMovies } from '../data/series.js';
import { addMovies, removeMovie, hasMovie } from '../store/movieStore.js';

const API_KEY = '7829e055c7b813e0b4532e233fa71d76';

// 缓存已加载的系列电影
const seriesCache = {};

async function loadSeriesMovies(series) {
    if (seriesCache[series.id]) return seriesCache[series.id];

    let movies = [];
    if (series.type === 'collection' && series.collectionIds) {
        for (const cid of series.collectionIds) {
            try {
                const col = await getCollection(cid);
                if (col.parts) {
                    movies.push(...col.parts);
                }
            } catch (e) {
                console.warn(`Failed to load collection ${cid}:`, e);
            }
        }
    } else if (series.type === 'keyword' && series.keywordId) {
        const BASE_URL = 'https://api.themoviedb.org/3';
        for (let page = 1; page <= 2; page++) {
            try {
                const url = `${BASE_URL}/discover/movie?api_key=${API_KEY}&language=zh-CN&with_keywords=${series.keywordId}&sort_by=popularity.desc&page=${page}`;
                const res = await fetch(url);
                const data = await res.json();
                movies.push(...(data.results || []));
            } catch (e) {
                console.warn(`Failed to load keyword movies:`, e);
            }
        }
    } else if (series.type === 'person' && series.personId) {
        try {
            movies = await getDirectorMovies(series.personId);
        } catch (e) {
            console.warn(`Failed to load person movies:`, e);
        }
    }

    // 去重，按热度降序（最热门的排前面）
    const seen = new Set();
    movies = movies.filter(m => {
        if (seen.has(m.id)) return false;
        if (!m.poster_path) return false; // 过滤掉没有海报的
        seen.add(m.id);
        return true;
    }).sort((a, b) => (b.popularity || 0) - (a.popularity || 0));

    seriesCache[series.id] = movies;
    return movies;
}

// 通用海报占位符
const POSTER_PLACEHOLDER = `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 300"><rect fill="#1a1a2e" width="200" height="300"/><text x="100" y="140" fill="#606078" text-anchor="middle" font-size="40">🎬</text><text x="100" y="180" fill="#606078" text-anchor="middle" font-size="14" font-family="sans-serif">无海报</text></svg>`)}`;

export async function renderSeriesBatch(container, onCountChange) {
    container.innerHTML = `
    <div class="fade-in">
      <h2 class="wizard-section-title">📦 系列电影批量导入</h2>
      <p class="wizard-section-desc">
        "全看了" = 一键添加整个系列。<br>
        "选几部" = 展开海报，<strong>点击你看过的</strong>（默认都不选 — 只点看过的就行）。
      </p>
      <div class="series-list" id="series-list"></div>
    </div>
  `;

    const listEl = container.querySelector('#series-list');

    for (const series of SERIES_DATA) {
        const card = document.createElement('div');
        card.className = 'series-card';
        card.innerHTML = `
      <div class="series-card-header">
        <img class="series-card-poster" src="${imgUrl(series.poster, 'w92')}" alt="${series.name}" 
             onerror="this.src='${POSTER_PLACEHOLDER}'">
        <div class="series-card-info">
          <h3>${series.name}</h3>
          <span>${series.count} 部 · ${series.nameEn}</span>
        </div>
      </div>
      <div class="series-actions">
        <button class="series-action-btn" data-action="all">✅ 全看了</button>
        <button class="series-action-btn" data-action="some">🎯 选几部</button>
        <button class="series-action-btn" data-action="none">⏭️ 跳过</button>
      </div>
      <div class="series-expand-wrap" style="display:none">
        <div class="series-movies-grid"></div>
      </div>
    `;

        const btns = card.querySelectorAll('.series-action-btn');
        const expandWrap = card.querySelector('.series-expand-wrap');
        const moviesGrid = card.querySelector('.series-movies-grid');
        let loadedMovies = null;
        // 关键改动：selectedMovieIds 默认为空集合
        let selectedMovieIds = new Set();

        btns.forEach(btn => {
            btn.addEventListener('click', async () => {
                const action = btn.dataset.action;
                btns.forEach(b => b.className = 'series-action-btn');

                if (action === 'all') {
                    btn.classList.add('selected-all');
                    expandWrap.style.display = 'none';
                    if (!loadedMovies) {
                        btn.textContent = '⏳ 加载中...';
                        loadedMovies = await loadSeriesMovies(series);
                        btn.textContent = '✅ 全看了';
                    }
                    addMovies(loadedMovies);
                    selectedMovieIds = new Set(loadedMovies.map(m => m.id));
                    if (onCountChange) onCountChange();
                } else if (action === 'some') {
                    btn.classList.add('selected-some');
                    if (!loadedMovies) {
                        btn.textContent = '⏳ 加载中...';
                        loadedMovies = await loadSeriesMovies(series);
                        btn.textContent = '🎯 选几部';
                    }
                    // ★ 关键：默认不选任何电影，用户点哪个选哪个
                    selectedMovieIds = new Set();
                    renderMovieGrid(moviesGrid, loadedMovies, selectedMovieIds, () => {
                        syncToStore(loadedMovies, selectedMovieIds);
                        if (onCountChange) onCountChange();
                    });
                    expandWrap.style.display = 'block';
                } else {
                    btn.classList.add('selected-none');
                    expandWrap.style.display = 'none';
                    // 清空选择并从 store 中移除
                    if (loadedMovies) {
                        for (const m of loadedMovies) {
                            if (hasMovie(m.id)) removeMovie(m.id);
                        }
                    }
                    selectedMovieIds.clear();
                    if (onCountChange) onCountChange();
                }
            });
        });

        listEl.appendChild(card);
    }
}

function syncToStore(movies, selectedIds) {
    // 添加选中的
    const toAdd = movies.filter(m => selectedIds.has(m.id));
    if (toAdd.length > 0) addMovies(toAdd);
    // 移除取消选中的
    for (const m of movies) {
        if (!selectedIds.has(m.id) && hasMovie(m.id)) {
            removeMovie(m.id);
        }
    }
}

function renderMovieGrid(gridEl, movies, selectedIds, onChange) {
    gridEl.innerHTML = movies.map(m => `
    <div class="series-movie-item ${selectedIds.has(m.id) ? 'selected' : ''}" data-id="${m.id}" title="${m.title || ''}">
      <img src="${imgUrl(m.poster_path, 'w154')}" alt="${m.title}"
           onerror="this.src='${POSTER_PLACEHOLDER}'">
      <div class="movie-title">${m.title || m.original_title || '未知'}</div>
    </div>
  `).join('');

    gridEl.addEventListener('click', (e) => {
        const item = e.target.closest('.series-movie-item');
        if (!item) return;
        const id = parseInt(item.dataset.id);
        if (selectedIds.has(id)) {
            selectedIds.delete(id);
            item.classList.remove('selected');
        } else {
            selectedIds.add(id);
            item.classList.add('selected');
        }
        onChange();
    });
}
