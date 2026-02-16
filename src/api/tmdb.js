// ========================================
// TMDB API 封装
// ========================================

const BASE_URL = 'https://api.themoviedb.org/3';
const IMG_BASE = 'https://image.tmdb.org/t/p';

const API_KEY = '7829e055c7b813e0b4532e233fa71d76';

export function imgUrl(path, size = 'w342') {
  if (!path) return '';
  return `${IMG_BASE}/${size}${path}`;
}

export function backdropUrl(path, size = 'w780') {
  if (!path) return '';
  return `${IMG_BASE}/${size}${path}`;
}

async function fetchTMDB(endpoint, params = {}) {
  const url = new URL(`${BASE_URL}${endpoint}`);
  url.searchParams.set('api_key', API_KEY);
  url.searchParams.set('language', 'zh-CN');
  for (const [k, v] of Object.entries(params)) {
    url.searchParams.set(k, v);
  }
  const res = await fetch(url.toString());
  if (!res.ok) {
    throw new Error(`TMDB API error: ${res.status}`);
  }
  return res.json();
}

// 获取所有电影类型
export async function getGenres() {
  const data = await fetchTMDB('/genre/movie/list');
  return data.genres; // [{id, name}]
}

// 按年份+地区获取热门电影
export async function discoverMovies({ year, region, page = 1, excludeGenres = [] }) {
  const params = {
    sort_by: 'popularity.desc',
    page: String(page),
    'vote_count.gte': '50',
    include_adult: 'false',
    primary_release_year: String(year),
  };
  if (region) {
    params.with_origin_country = region;
  }
  if (excludeGenres.length > 0) {
    params.without_genres = excludeGenres.join(',');
  }
  const data = await fetchTMDB('/discover/movie', params);
  return data;
}

// 获取系列（Collection）详情
export async function getCollection(collectionId) {
  const data = await fetchTMDB(`/collection/${collectionId}`);
  return data;
}

// 搜索电影
export async function searchMovies(query, page = 1) {
  if (!query.trim()) return { results: [], total_results: 0 };
  const data = await fetchTMDB('/search/movie', {
    query: query,
    page: String(page),
  });
  return data;
}

// 获取电影详情
export async function getMovieDetails(movieId) {
  const data = await fetchTMDB(`/movie/${movieId}`);
  return data;
}

// 按关键词获取电影列表
export async function getMoviesByKeyword(keywordId, page = 1) {
  const data = await fetchTMDB('/discover/movie', {
    with_keywords: String(keywordId),
    sort_by: 'primary_release_date.asc',
    page: String(page),
  });
  return data;
}
