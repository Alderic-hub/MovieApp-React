import { useCallback, useEffect, useState } from 'react';
import { favKey } from '../utils/media';

const KEY = 'watchlist:favorites';
const LEGACY_KEY = 'favorite_movies'; // older versions used sessionStorage

// Saved entries are keys like "movie-603" / "tv-1399". Older versions saved
// bare movie ids (603), which are upgraded to "movie-603" here.
function readIds() {
  try {
    const saved = localStorage.getItem(KEY) ?? sessionStorage.getItem(LEGACY_KEY);
    const parsed = saved ? JSON.parse(saved) : [];
    if (!Array.isArray(parsed)) return [];
    return parsed.map((entry) =>
      typeof entry === 'number' ? favKey('movie', entry) : String(entry)
    );
  } catch {
    return [];
  }
}

export default function useFavorites() {
  const [ids, setIds] = useState(readIds);

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(ids));
    } catch {
      // storage full or blocked: favourites just won't persist
    }
  }, [ids]);

  const toggle = useCallback((type, id) => {
    const key = favKey(type, id);
    setIds((prev) =>
      prev.includes(key) ? prev.filter((entry) => entry !== key) : [...prev, key]
    );
  }, []);

  return { ids, toggle };
}
