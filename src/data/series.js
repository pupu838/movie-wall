// ========================================
// 预定义电影系列数据
// TMDB Collection IDs + Keyword-based series
// ========================================

// type: 'collection' → TMDB /collection/{id}
// type: 'keyword' → TMDB discover with keyword
// type: 'search' → 搜索关键词后从结果中过滤

export const SERIES_DATA = [
    {
        id: 'mcu',
        name: '漫威电影宇宙 (MCU)',
        nameEn: 'Marvel Cinematic Universe',
        count: '33+',
        collectionIds: [131292, 86311, 284433, 529892, 623911, 531241, 912503],
        // Also supplement with keyword search
        keywordId: 180547, // MCU keyword
        type: 'keyword',
        poster: '/cvsXj3I9Q2iyyIo95AecSd3FhiI.jpg',
    },
    {
        id: 'harry-potter',
        name: '哈利·波特系列',
        nameEn: 'Harry Potter',
        count: '8',
        collectionIds: [1241],
        type: 'collection',
        poster: '/eVPs2Y0LyvTLZn6AP5HqDGzmii7.jpg',
    },
    {
        id: 'fantastic-beasts',
        name: '神奇动物系列',
        nameEn: 'Fantastic Beasts',
        count: '3',
        collectionIds: [435259],
        type: 'collection',
        poster: '/8Qsr8pvDL3s1jNZQ4HK1d1Hpsfh.jpg',
    },
    {
        id: 'lotr',
        name: '指环王三部曲',
        nameEn: 'The Lord of the Rings',
        count: '3',
        collectionIds: [119],
        type: 'collection',
        poster: '/oKIBhzZzDX07SoE2bOLhq2EE5BQ.jpg',
    },
    {
        id: 'hobbit',
        name: '霍比特人三部曲',
        nameEn: 'The Hobbit',
        count: '3',
        collectionIds: [121938],
        type: 'collection',
        poster: '/z0Ry9yAj18ZnBOALJxs6qx8YXGI.jpg',
    },
    {
        id: 'star-wars',
        name: '星球大战系列',
        nameEn: 'Star Wars',
        count: '9',
        collectionIds: [10],
        type: 'collection',
        poster: '/zAMoMKjSGNjHHjR9IHCFohZWB8r.jpg',
    },
    {
        id: 'fast-furious',
        name: '速度与激情系列',
        nameEn: 'The Fast and the Furious',
        count: '11',
        collectionIds: [9485],
        type: 'collection',
        poster: '/z4ROnCrL77sNz3Ke0Y152LGaQIT.jpg',
    },
    {
        id: 'mission-impossible',
        name: '碟中谍系列',
        nameEn: 'Mission: Impossible',
        count: '8',
        collectionIds: [87359],
        type: 'collection',
        poster: '/iJBkvJN6c5sZSilfJMOj0uQCJOZ.jpg',
    },
    {
        id: 'john-wick',
        name: '疾速追杀系列',
        nameEn: 'John Wick',
        count: '4',
        collectionIds: [404609],
        type: 'collection',
        poster: '/wKOOebmNqmqFOFnp7C4gBIrGMKX.jpg',
    },
    {
        id: 'jurassic',
        name: '侏罗纪公园/世界系列',
        nameEn: 'Jurassic Park / World',
        count: '6',
        collectionIds: [328, 468552],
        type: 'collection',
        poster: '/oU7Oq2kFAAlGqbU4VoAE36g4hoI.jpg',
    },
    {
        id: 'pirates',
        name: '加勒比海盗系列',
        nameEn: 'Pirates of the Caribbean',
        count: '5',
        collectionIds: [295],
        type: 'collection',
        poster: '/xfv3ULGEA6FhEBaGCOuhkjNYald.jpg',
    },
    {
        id: 'dark-knight',
        name: '蝙蝠侠：黑暗骑士三部曲',
        nameEn: 'The Dark Knight Trilogy',
        count: '3',
        collectionIds: [263],
        type: 'collection',
        poster: '/kf7ps8bMRxTnE40SUcUhdbsmHYW.jpg',
    },
    {
        id: 'transformer',
        name: '变形金刚系列',
        nameEn: 'Transformers',
        count: '7',
        collectionIds: [8650],
        type: 'collection',
        poster: '/jPc1wh9JOoa9gMFnXj4rBexBpS3.jpg',
    },
    {
        id: 'ghibli',
        name: '吉卜力工作室',
        nameEn: 'Studio Ghibli',
        count: '20+',
        keywordId: 210024,
        type: 'keyword',
        poster: '/3tn9UKFnnieTTkAbMCAVq1Xb0Hq.jpg',
    },
    {
        id: 'shinkai',
        name: '新海诚动画电影',
        nameEn: 'Makoto Shinkai',
        count: '6+',
        searchQuery: '新海诚',
        personId: 87492,
        type: 'person',
        poster: '/hmmbRA0xHh36TjklKJO5RFgIHOj.jpg',
    },
    {
        id: 'nolan',
        name: '克里斯托弗·诺兰',
        nameEn: 'Christopher Nolan',
        count: '12',
        personId: 525,
        type: 'person',
        poster: '/bOGkgRGdhrBYJSLpXaxhXVstddV.jpg',
    },
    {
        id: 'bond',
        name: '007 系列',
        nameEn: 'James Bond',
        count: '25',
        collectionIds: [645],
        type: 'collection',
        poster: '/fR3pFkWHxjbHVEINh6YXBlSjjMi.jpg',
    },
    {
        id: 'matrix',
        name: '黑客帝国系列',
        nameEn: 'The Matrix',
        count: '4',
        collectionIds: [2344],
        type: 'collection',
        poster: '/f89U3ADr1oiB1s9GkdPOEpXUk5H.jpg',
    },
    {
        id: 'toy-story',
        name: '玩具总动员系列',
        nameEn: 'Toy Story',
        count: '4',
        collectionIds: [10194],
        type: 'collection',
        poster: '/7G9915LfUQ2lVfwMEEhRhR1geSp.jpg',
    },
    {
        id: 'frozen',
        name: '冰雪奇缘系列',
        nameEn: 'Frozen',
        count: '2',
        collectionIds: [386382],
        type: 'collection',
        poster: '/kgwjIb2JDHRhNk13lmSNiCxUHO4.jpg',
    },
    {
        id: 'kung-fu-panda',
        name: '功夫熊猫系列',
        nameEn: 'Kung Fu Panda',
        count: '4',
        collectionIds: [77816],
        type: 'collection',
        poster: '/qsxhnirlp7y4Ae9bd11oYJSX59j.jpg',
    },
    {
        id: 'dc-eu',
        name: 'DC 扩展宇宙',
        nameEn: 'DC Extended Universe',
        count: '15+',
        keywordId: 229266,
        type: 'keyword',
        poster: '/sR7iH4yY43vVIMVqxnmSP2u21EI.jpg',
    },
    {
        id: 'xmen',
        name: 'X战警系列',
        nameEn: 'X-Men',
        count: '13',
        collectionIds: [748],
        type: 'collection',
        poster: '/bRDAn32nTnjhAIi5884e4bQklFp.jpg',
    },
    {
        id: 'spider-verse',
        name: '蜘蛛侠：平行宇宙',
        nameEn: 'Spider-Verse',
        count: '2',
        collectionIds: [573436],
        type: 'collection',
        poster: '/5LGenjN1bOaEdLIuZILwSuJAjmf.jpg',
    },
];

// 按导演获取电影
export async function getDirectorMovies(personId) {
    const BASE_URL = 'https://api.themoviedb.org/3';
    const apiKey = '7829e055c7b813e0b4532e233fa71d76';
    const url = `${BASE_URL}/person/${personId}/movie_credits?api_key=${apiKey}&language=zh-CN`;
    const res = await fetch(url);
    const data = await res.json();
    // 只取导演作品，按上映日期排序
    const directed = (data.crew || [])
        .filter(c => c.job === 'Director')
        .sort((a, b) => (a.release_date || '').localeCompare(b.release_date || ''));
    return directed;
}
