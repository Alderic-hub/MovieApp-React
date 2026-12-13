const THIS_YEAR = new Date().getFullYear();

export const DEFAULT_FILTERS = {
  genre: '',
  year: '',
  provider: '',
  country: '',
  sort: 'popularity.desc',
};

export const FILTER_OPTIONS = {
  genre: [
    { label: 'All', value: '' },
    { label: 'Action', value: '28' },
    { label: 'Adventure', value: '12' },
    { label: 'Animation', value: '16' },
    { label: 'Comedy', value: '35' },
    { label: 'Crime', value: '80' },
    { label: 'Documentary', value: '99' },
    { label: 'Drama', value: '18' },
    { label: 'Fantasy', value: '14' },
    { label: 'Horror', value: '27' },
    { label: 'Mystery', value: '9648' },
    { label: 'Romance', value: '10749' },
    { label: 'Sci-Fi', value: '878' },
    { label: 'Thriller', value: '53' },
  ],
  year: [
    { label: 'Any', value: '' },
    ...Array.from({ length: 7 }, (_, i) => {
      const year = String(THIS_YEAR - i);
      return { label: year, value: year };
    }),
    { label: '2010s', value: '2010s' },
    { label: '2000s', value: '2000s' },
  ],
  provider: [
    { label: 'All', value: '' },
    { label: 'Netflix', value: '8' },
    { label: 'Prime Video', value: '9' },
    { label: 'Disney+', value: '337' },
    { label: 'Apple TV+', value: '350' },
    { label: 'Max', value: '1899' },
    { label: 'Hulu', value: '15' },
  ],
  country: [
    { label: 'Any', value: '' },
    { label: 'United States', value: 'US' },
    { label: 'United Kingdom', value: 'GB' },
    { label: 'South Korea', value: 'KR' },
    { label: 'Japan', value: 'JP' },
    { label: 'France', value: 'FR' },
    { label: 'India', value: 'IN' },
    { label: 'Spain', value: 'ES' },
  ],
  sort: [
    { label: 'Popular', value: 'popularity.desc' },
    { label: 'Top Rated', value: 'vote_average.desc' },
    { label: 'Newest', value: 'primary_release_date.desc' },
    { label: 'Oldest', value: 'primary_release_date.asc' },
    { label: 'Most Voted', value: 'vote_count.desc' },
  ],
};

export function hasActiveFilters(filters) {
  return Object.keys(DEFAULT_FILTERS).some(
    (key) => filters[key] !== DEFAULT_FILTERS[key]
  );
}
