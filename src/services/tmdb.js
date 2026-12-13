// All TMDB access goes through our own /api/tmdb function (see /api/tmdb.js),
// which adds the secret API key on the server.
//
// `type` is always 'movie' or 'tv'.
import { rankMovies } from '../utils/ranking';
import { favKey, parseFavKey } from '../utils/media';

async function tmdbFetch(path, params = {}) {
  const query = new URLSearchParams({ language: 'en-US', ...params, path });
  const response = await fetch(`/api/tmdb?${query}`);

  if (!response.ok) {
    throw new Error(`TMDB request failed (${response.status})`);
  }
  return response.json();
}

// Normalises a TMDB list response and stamps every item with its media type,
// so cards know whether to link to /movie/:id or /tv/:id.
function toPage(data, page, type) {
  return {
    results: (data.results || []).map((item) => ({
      ...item,
      media_type: item.media_type || type,
    })),
    page: data.page || page,
    total_pages: data.total_pages || 0,
  };
}

/* ---------- Lists ---------- */

export async function getTrending(type, page = 1) {
  const data = await tmdbFetch(`trending/${type}/week`, { page: String(page) });
  return toPage(data, page, type);
}

// list: 'popular' | 'top_rated'
export async function getList(type, list, page = 1) {
  const data = await tmdbFetch(`${type}/${list}`, { page: String(page) });
  return toPage(data, page, type);
}

/* ---------- Discover (filters, genres, providers, curated rows) ---------- */

function todayISO() {
  return new Date().toISOString().slice(0, 10);
}

// The Genre filter lists movie genre ids. TV has its own ids, so map across
// (TV has no Horror/Romance/Thriller genre, so those use the closest match).
const TV_GENRE = {
  28: '10759', // Action -> Action & Adventure
  12: '10759', // Adventure -> Action & Adventure
  14: '10765', // Fantasy -> Sci-Fi & Fantasy
  878: '10765', // Sci-Fi -> Sci-Fi & Fantasy
  27: '9648', // Horror -> Mystery
  53: '9648', // Thriller -> Mystery
  10749: '18', // Romance -> Drama
};

// Raw discover call: `params` go straight to TMDB.
export async function discoverRaw(type, params = {}, page = 1) {
  const data = await tmdbFetch(`discover/${type}`, {
    include_adult: 'false',
    sort_by: 'popularity.desc',
    ...params,
    page: String(page),
  });
  return toPage(data, page, type);
}

// Discover driven by the navbar filters.
export async function discover(
  type,
  {
    genre = '',
    year = '',
    provider = '',
    country = '',
    sort = 'popularity.desc',
    page = 1,
  } = {}
) {
  const isTv = type === 'tv';
  const dateField = isTv ? 'first_air_date' : 'primary_release_date';
  const sortBy = (sort || 'popularity.desc').replace(
    'primary_release_date',
    dateField
  );

  const params = { sort_by: sortBy };

  let dateFrom = '';
  let dateTo = '';

  if (year === '2010s') {
    dateFrom = '2010-01-01';
    dateTo = '2019-12-31';
  } else if (year === '2000s') {
    dateFrom = '2000-01-01';
    dateTo = '2009-12-31';
  } else if (year) {
    params[isTv ? 'first_air_date_year' : 'primary_release_year'] = year;
  }

  if (genre) params.with_genres = isTv ? TV_GENRE[genre] || genre : genre;

  if (provider) {
    params.with_watch_providers = provider;
    params.watch_region = country || 'US';
  }
  if (country) params.with_origin_country = country;

  if (sort === 'vote_average.desc') params['vote_count.gte'] = '250';

  // Newest: never show unreleased titles, and skip ones nobody has voted on.
  if (sort === 'primary_release_date.desc') {
    const today = todayISO();
    dateTo = dateTo && dateTo < today ? dateTo : today;
    params['vote_count.gte'] = '20';
  }
  // Oldest: skip obscure titles with almost no votes.
  if (sort === 'primary_release_date.asc') params['vote_count.gte'] = '100';

  if (dateFrom) params[`${dateField}.gte`] = dateFrom;
  if (dateTo) params[`${dateField}.lte`] = dateTo;

  return discoverRaw(type, params, page);
}

// Everything on one provider (used by the provider page and provider rows).
export function discoverByProvider(type, providerId, page = 1) {
  return discoverRaw(
    type,
    {
      with_watch_providers: String(providerId),
      watch_region: 'US',
      with_watch_monetization_types: 'flatrate',
    },
    page
  );
}

/* ---------- Curated rows ---------- */

// Looks up TMDB keyword ids by exact name. Cached, and a failed lookup is
// treated as "keyword not found" rather than an error.
const keywordCache = new Map();

function findKeywordId(name) {
  if (!keywordCache.has(name)) {
    const request = tmdbFetch('search/keyword', { query: name })
      .then((data) => {
        const exact = (data.results || []).find(
          (k) => k.name.toLowerCase() === name.toLowerCase()
        );
        return exact ? exact.id : null;
      })
      .catch(() => {
        keywordCache.delete(name);
        return null;
      });
    keywordCache.set(name, request);
  }
  return keywordCache.get(name);
}

async function loadCurated(type, { keywords = [], params = {}, fallback = {} }) {
  const ids = (await Promise.all(keywords.map(findKeywordId))).filter(Boolean);
  const query = ids.length
    ? { ...params, with_keywords: ids.join('|') }
    : { ...params, ...fallback };
  return discoverRaw(type, query);
}

/**
 * Loads page 1 of a row definition from constants/rows.js and returns its
 * items. A row may also be { type, provider } for the provider rows.
 */
export async function loadRow(row) {
  const { type } = row;
  let page;

  if (row.provider) page = await discoverByProvider(type, row.provider);
  else if (row.list === 'trending') page = await getTrending(type);
  else if (row.list) page = await getList(type, row.list);
  else if (row.genre) {
    page = await discoverRaw(type, {
      with_genres: row.genre,
      'vote_count.gte': '100',
    });
  } else if (row.curated) page = await loadCurated(type, row.curated);
  else page = { results: [] };

  return page.results.filter((item) => item.poster_path);
}

/* ---------- Search ---------- */

// Searches movies and shows together (people are dropped).
export async function searchAll({ query = '', page = 1 }) {
  const trimmed = query.trim();
  if (!trimmed) return { results: [], page: 1, total_pages: 0 };

  const data = await tmdbFetch('search/multi', {
    query: trimmed,
    page: String(page),
    include_adult: 'false',
  });
  const result = toPage(data, page, 'movie');
  const results = result.results.filter(
    (item) => item.media_type === 'movie' || item.media_type === 'tv'
  );
  return { ...result, results: rankMovies(results, trimmed) };
}

/* ---------- Details ---------- */

export function getDetails(type, id) {
  const append =
    type === 'tv'
      ? 'credits,videos,images,content_ratings'
      : 'credits,videos,images,release_dates';
  return tmdbFetch(`${type}/${id}`, {
    append_to_response: append,
    include_image_language: 'en,null',
  });
}

// Hero slides need a title logo and genres, so each slide loads its details.
// Cached per title so switching between Home/Movies/Shows doesn't refetch.
const heroCache = new Map();

function getHeroDetails(type, id) {
  const key = favKey(type, id);
  if (!heroCache.has(key)) {
    const request = tmdbFetch(`${type}/${id}`, {
      append_to_response: 'images',
      include_image_language: 'en,null',
    }).catch((error) => {
      heroCache.delete(key);
      throw error;
    });
    heroCache.set(key, request);
  }
  return heroCache.get(key);
}

/**
 * The top 6 trending titles that have a banner image, as hero slides.
 * kind: 'movie' | 'tv' | 'mixed' (alternates movies and shows).
 */
export async function getHeroSlides(kind) {
  let candidates;
  if (kind === 'mixed') {
    const [movies, shows] = await Promise.all([
      getTrending('movie'),
      getTrending('tv'),
    ]);
    const m = movies.results.filter((i) => i.backdrop_path);
    const t = shows.results.filter((i) => i.backdrop_path);
    candidates = [];
    for (let i = 0; i < Math.max(m.length, t.length); i += 1) {
      if (m[i]) candidates.push(m[i]);
      if (t[i]) candidates.push(t[i]);
    }
  } else {
    const page = await getTrending(kind);
    candidates = page.results.filter((i) => i.backdrop_path);
  }

  const top = candidates.slice(0, 6);
  const details = await Promise.allSettled(
    top.map((item) => getHeroDetails(item.media_type, item.id))
  );

  return top.map((item, index) => {
    const full = details[index].status === 'fulfilled' ? details[index].value : null;
    const logos = full?.images?.logos || [];
    const logo = logos.find((l) => l.iso_639_1 === 'en') || logos[0];
    return {
      id: item.id,
      type: item.media_type,
      title: item.title || item.name,
      overview: item.overview,
      backdrop: item.backdrop_path,
      logo: logo ? logo.file_path : null,
      rating: item.vote_average,
      date: item.release_date || item.first_air_date,
      genre: full?.genres?.[0]?.name || null,
    };
  });
}

/* ---------- Providers ---------- */

let providerLogos;

// Map of provider id -> logo path, loaded once.
export function getProviderLogos() {
  if (!providerLogos) {
    providerLogos = tmdbFetch('watch/providers/movie', { watch_region: 'US' })
      .then(
        (data) =>
          new Map(
            (data.results || []).map((p) => [p.provider_id, p.logo_path])
          )
      )
      .catch((error) => {
        providerLogos = undefined;
        throw error;
      });
  }
  return providerLogos;
}

/* ---------- My List ---------- */

// My List only stores keys, so each title is fetched once and cached.
const summaryCache = new Map();

function getSummary(key) {
  if (!summaryCache.has(key)) {
    const { type, id } = parseFavKey(key);
    const request = tmdbFetch(`${type}/${id}`)
      .then((data) => ({ ...data, media_type: type }))
      .catch((error) => {
        summaryCache.delete(key); // allow a retry later
        throw error;
      });
    summaryCache.set(key, request);
  }
  return summaryCache.get(key);
}

// Returns only the titles that loaded; failed lookups are dropped.
export async function getFavoriteItems(keys) {
  const settled = await Promise.allSettled(keys.map(getSummary));
  return settled
    .filter((entry) => entry.status === 'fulfilled' && entry.value?.id)
    .map((entry) => entry.value);
}
