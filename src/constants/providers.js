// Streaming providers shown in "Browse by Provider". Ids are TMDB watch
// provider ids; logos are fetched from TMDB at runtime.
export const PROVIDERS = [
  { id: 8, name: 'Netflix' },
  { id: 9, name: 'Amazon Prime Video' },
  { id: 337, name: 'Disney Plus' },
  { id: 350, name: 'Apple TV+' },
  { id: 2, name: 'Apple TV' },
  { id: 15, name: 'Hulu' },
  { id: 1899, name: 'HBO Max' },
  { id: 531, name: 'Paramount Plus' },
  { id: 386, name: 'Peacock Premium' },
  { id: 283, name: 'Crunchyroll' },
];

export function findProvider(id) {
  return PROVIDERS.find((p) => String(p.id) === String(id)) || null;
}
