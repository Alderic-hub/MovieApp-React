import { useState } from 'react';
import Hero from '../components/Hero';
import ProviderBar from '../components/ProviderBar';
import ProviderPicker from '../components/ProviderPicker';
import ContentRow from '../components/ContentRow';
import useHeroSlides from '../hooks/useHeroSlides';
import { HOME_ROWS } from '../constants/rows';

const NETFLIX = 8;

export default function Home({ favorites }) {
  const hero = useHeroSlides('mixed');
  const [movieProvider, setMovieProvider] = useState(NETFLIX);
  const [tvProvider, setTvProvider] = useState(NETFLIX);

  const trending = HOME_ROWS.slice(0, 2);
  const rest = HOME_ROWS.slice(2);

  return (
    <>
      <Hero
        {...hero}
        favoriteIds={favorites.ids}
        onToggle={favorites.toggle}
      />
      <ProviderBar />

      {trending.map((row) => (
        <ContentRow key={row.id} row={row} title={row.title} to={row.to} />
      ))}

      <ContentRow
        row={{ type: 'movie', provider: movieProvider }}
        heading={
          <>
            Movies on
            <ProviderPicker value={movieProvider} onChange={setMovieProvider} />
          </>
        }
      />
      <ContentRow
        row={{ type: 'tv', provider: tvProvider }}
        heading={
          <>
            TV Series on
            <ProviderPicker value={tvProvider} onChange={setTvProvider} />
          </>
        }
      />

      {rest.map((row) => (
        <ContentRow key={row.id} row={row} title={row.title} to={row.to} />
      ))}
    </>
  );
}
