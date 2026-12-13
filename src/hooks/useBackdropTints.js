import { useEffect, useState } from 'react';
import { backdropThumbUrl } from '../utils/media';
import { getTint, peekTint } from '../utils/color';

// Dominant colour of every slide's banner, computed as soon as the slides
// load (and cached, so re-mounting a hero is instant). Returns an array with
// one entry per slide: a colour string, null (extraction failed: use the
// default background) or undefined (not known yet).
export default function useBackdropTints(slides) {
  const urls = slides ? slides.map((slide) => backdropThumbUrl(slide.backdrop)) : [];
  const key = urls.join('|');
  const [loaded, setLoaded] = useState({ key: '', colors: [] });

  useEffect(() => {
    if (!key) return;
    let ignore = false;
    key.split('|').forEach((url, index) => {
      getTint(url).then((color) => {
        if (ignore) return;
        setLoaded((prev) => {
          const colors = prev.key === key ? prev.colors.slice() : [];
          colors[index] = color;
          return { key, colors };
        });
      });
    });
    return () => {
      ignore = true;
    };
  }, [key]);

  return urls.map((url, index) => {
    const known = peekTint(url);
    if (known !== undefined) return known;
    return loaded.key === key ? loaded.colors[index] : undefined;
  });
}
