import { useEffect, useState } from 'react';
import { getHeroSlides } from '../services/tmdb';

// Loads the hero carousel slides for 'movie', 'tv' or 'mixed'.
export default function useHeroSlides(kind) {
  const [state, setState] = useState({ kind: null, slides: [], error: false });

  useEffect(() => {
    let ignore = false;
    getHeroSlides(kind)
      .then((slides) => {
        if (!ignore) setState({ kind, slides, error: false });
      })
      .catch((error) => {
        console.error(error);
        if (!ignore) setState({ kind, slides: [], error: true });
      });
    return () => {
      ignore = true;
    };
  }, [kind]);

  const ready = state.kind === kind;
  return {
    slides: ready ? state.slides : [],
    loading: !ready,
    error: ready && state.error,
  };
}
