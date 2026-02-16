// ========================================
// 电影数据存储（localStorage）
// ========================================

const STORE_KEY = 'movie-wall-data';
const EXCLUDED_GENRES_KEY = 'movie-wall-excluded-genres';

function load() {
    try {
        const raw = localStorage.getItem(STORE_KEY);
        return raw ? JSON.parse(raw) : {};
    } catch {
        return {};
    }
}

function save(data) {
    localStorage.setItem(STORE_KEY, JSON.stringify(data));
}

// 添加单部电影
export function addMovie(movie) {
    const data = load();
    data[movie.id] = {
        id: movie.id,
        title: movie.title,
        original_title: movie.original_title || '',
        poster_path: movie.poster_path || '',
        backdrop_path: movie.backdrop_path || '',
        release_date: movie.release_date || '',
        vote_average: movie.vote_average || 0,
        genre_ids: movie.genre_ids || (movie.genres ? movie.genres.map(g => g.id) : []),
        overview: movie.overview || '',
        added_at: new Date().toISOString(),
    };
    save(data);
}

// 批量添加电影
export function addMovies(movies) {
    const data = load();
    for (const movie of movies) {
        data[movie.id] = {
            id: movie.id,
            title: movie.title,
            original_title: movie.original_title || '',
            poster_path: movie.poster_path || '',
            backdrop_path: movie.backdrop_path || '',
            release_date: movie.release_date || '',
            vote_average: movie.vote_average || 0,
            genre_ids: movie.genre_ids || (movie.genres ? movie.genres.map(g => g.id) : []),
            overview: movie.overview || '',
            added_at: new Date().toISOString(),
        };
    }
    save(data);
}

// 移除电影
export function removeMovie(id) {
    const data = load();
    delete data[id];
    save(data);
}

// 获取所有电影
export function getAllMovies() {
    const data = load();
    return Object.values(data);
}

// 获取电影数量
export function getMovieCount() {
    return Object.keys(load()).length;
}

// 检查电影是否已添加
export function hasMovie(id) {
    return !!load()[id];
}

// 排除的类型
export function setExcludedGenres(genreIds) {
    localStorage.setItem(EXCLUDED_GENRES_KEY, JSON.stringify(genreIds));
}

export function getExcludedGenres() {
    try {
        const raw = localStorage.getItem(EXCLUDED_GENRES_KEY);
        return raw ? JSON.parse(raw) : [];
    } catch {
        return [];
    }
}

// 导出数据
export function exportData() {
    return JSON.stringify({
        movies: load(),
        excludedGenres: getExcludedGenres(),
        exportedAt: new Date().toISOString(),
    }, null, 2);
}

// 导入数据
export function importData(jsonStr) {
    try {
        const parsed = JSON.parse(jsonStr);
        if (parsed.movies) {
            save(parsed.movies);
        }
        if (parsed.excludedGenres) {
            setExcludedGenres(parsed.excludedGenres);
        }
        return true;
    } catch {
        return false;
    }
}

// 清空所有数据
export function clearAll() {
    localStorage.removeItem(STORE_KEY);
    localStorage.removeItem(EXCLUDED_GENRES_KEY);
}
