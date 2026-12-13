// Row definitions. A row is { id, title, type, ... } plus ONE source:
//   list:    'trending' | 'popular' | 'top_rated'
//   genre:   a TMDB genre id (discover, most popular first)
//   curated: { keywords, params, fallback }
//
// Curated rows look up TMDB keyword ids by name at runtime (so no ids are
// hard-coded). If none of the keywords exist, `fallback` params are used so
// the row is never empty. These rows are approximations of the real lists
// (Oscars, Cannes, ...): TMDB has no official "award" endpoint.

export const HOME_ROWS = [
  { id: 'trending-movie', title: 'Trending Movies', type: 'movie', list: 'trending', to: '/movies' },
  { id: 'trending-tv', title: 'Trending Series', type: 'tv', list: 'trending', to: '/shows' },
  // "Movies on [Provider]" and "TV Series on [Provider]" rows are inserted here
  // by the Home page, because they have a provider picker.
  {
    id: 'award-movie',
    title: 'Award Winning Movies',
    type: 'movie',
    curated: {
      keywords: ['oscar winner', 'award winner'],
      params: { sort_by: 'vote_count.desc', 'vote_count.gte': '1000' },
      fallback: { sort_by: 'vote_average.desc', 'vote_count.gte': '8000' },
    },
  },
  {
    id: 'award-tv',
    title: 'Award Winning Shows',
    type: 'tv',
    curated: {
      keywords: ['emmy award winner', 'award winner'],
      params: { sort_by: 'vote_count.desc', 'vote_count.gte': '300' },
      fallback: { sort_by: 'vote_average.desc', 'vote_count.gte': '2500' },
    },
  },
  { id: 'top-movie', title: 'Top Rated Movies', type: 'movie', list: 'top_rated', to: '/movies' },
  { id: 'top-tv', title: 'Top Rated Series', type: 'tv', list: 'top_rated', to: '/shows' },
  {
    id: 'oscar',
    title: 'Oscar Nominees for Best Picture',
    type: 'movie',
    curated: {
      keywords: ['oscar nominee', 'best picture oscar'],
      params: { sort_by: 'vote_average.desc', 'vote_count.gte': '1500' },
      fallback: { sort_by: 'vote_average.desc', 'vote_count.gte': '6000', with_genres: '18' },
    },
  },
  {
    id: 'psych',
    title: 'Psychological Thrillers',
    type: 'movie',
    curated: {
      keywords: ['psychological thriller'],
      params: { sort_by: 'vote_count.desc', 'vote_count.gte': '500' },
      fallback: { sort_by: 'vote_count.desc', with_genres: '53,9648', 'vote_count.gte': '2000' },
    },
  },
  {
    id: 'cannes',
    title: 'Cannes Film Festival',
    type: 'movie',
    curated: {
      keywords: ['cannes film festival', "palme d'or"],
      params: { sort_by: 'vote_average.desc', 'vote_count.gte': '300' },
      fallback: { sort_by: 'vote_average.desc', with_genres: '18', 'vote_count.gte': '3000', without_genres: '28,12,878' },
    },
  },
  {
    id: 'halloween',
    title: 'Top 100 Halloween Movies',
    type: 'movie',
    curated: {
      keywords: [],
      params: { with_genres: '27', sort_by: 'vote_count.desc' },
      fallback: {},
    },
  },
  {
    id: 'rt',
    title: 'Rotten Tomatoes: Best Movies of All Time',
    type: 'movie',
    curated: {
      keywords: [],
      params: { sort_by: 'vote_average.desc', 'vote_count.gte': '10000' },
      fallback: {},
    },
  },
  {
    id: 'mindf',
    title: 'Mindf*ck Movies',
    type: 'movie',
    curated: {
      keywords: ['mindfuck', 'mind-bending', 'plot twist', 'twist ending'],
      params: { sort_by: 'vote_count.desc', 'vote_count.gte': '500' },
      fallback: { sort_by: 'vote_count.desc', with_genres: '878,9648', 'vote_count.gte': '3000' },
    },
  },
  {
    id: 'true-story',
    title: 'Based on a True Story',
    type: 'movie',
    curated: {
      keywords: ['based on true story'],
      params: { sort_by: 'vote_count.desc', 'vote_count.gte': '500' },
      fallback: { sort_by: 'vote_count.desc', with_genres: '18,36', 'vote_count.gte': '2000' },
    },
  },
];
