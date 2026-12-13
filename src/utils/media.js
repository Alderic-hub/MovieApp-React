// Helpers shared by movies and TV shows. TMDB uses different field names for
// each (title / name, release_date / first_air_date), so read them here.

export function getTitle(item) {
  return item?.title || item?.name || '';
}

export function getDate(item) {
  return item?.release_date || item?.first_air_date || '';
}

export function getType(item, fallback = 'movie') {
  return item?.media_type === 'tv' || item?.media_type === 'movie'
    ? item.media_type
    : fallback;
}

// My List stores keys like "movie-603" or "tv-1399".
export function favKey(type, id) {
  return `${type}-${id}`;
}

export function parseFavKey(key) {
  const [type, id] = String(key).split('-');
  return { type: type === 'tv' ? 'tv' : 'movie', id: Number(id) };
}

/* ---------- Hero banners ---------- */

const TMDB_IMAGES = 'https://image.tmdb.org/t/p';

let bannerSize;

// Banner size for this screen: w1280 up to ~1280 physical pixels wide, the
// original beyond that. Decided once, so the hero, the preloader and any
// re-mounted hero always ask for the same URL (and the browser downloads
// each banner only once).
export function backdropUrl(path) {
  if (!bannerSize) {
    const physical = window.innerWidth * (window.devicePixelRatio || 1);
    bannerSize = physical <= 1280 ? 'w1280' : 'original';
  }
  return `${TMDB_IMAGES}/${bannerSize}${path}`;
}

// Small banner used only to pick the page tint colour (a few KB).
export function backdropThumbUrl(path) {
  return `${TMDB_IMAGES}/w300${path}`;
}
