import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import MovieRow from '../components/MovieRow';
import InfiniteScroll from '../components/InfiniteScroll';
import TypeToggle from '../components/TypeToggle';
import NotFound from './NotFound';
import usePagedFeed from '../hooks/usePagedFeed';
import { discoverByProvider, getProviderLogos } from '../services/tmdb';
import { findProvider } from '../constants/providers';
import '../css/Pages.css';

// Everything available on one streaming provider.
export default function ProviderPage() {
  const { id } = useParams();
  const provider = findProvider(id);
  if (!provider) return <NotFound />;
  return <ProviderContent key={provider.id} provider={provider} />;
}

function ProviderContent({ provider }) {
  const [type, setType] = useState('movie');
  const [logo, setLogo] = useState(null);
  const noun = type === 'tv' ? 'Shows' : 'Movies';

  useEffect(() => {
    let ignore = false;
    getProviderLogos()
      .then((map) => {
        if (!ignore) setLogo(map.get(provider.id) || null);
      })
      .catch(() => {});
    return () => {
      ignore = true;
    };
  }, [provider.id]);

  const feed = usePagedFeed(
    (page) => discoverByProvider(type, provider.id, page),
    `${type}:${provider.id}`
  );

  return (
    <>
      <div className="page-toolbar provider-header">
        {logo && (
          <img
            src={`https://image.tmdb.org/t/p/w92${logo}`}
            alt=""
            className="provider-header-logo"
          />
        )}
        <h1 className="provider-header-name">{provider.name}</h1>
        <TypeToggle value={type} onChange={setType} />
      </div>
      <MovieRow
        type={type}
        movies={feed.items}
        heading={`${noun} on ${provider.name}`}
        loading={feed.loading}
        error={feed.error}
        emptyMessage={`No ${noun.toLowerCase()} found for ${provider.name}.`}
        onRetry={feed.retry}
      />
      <InfiniteScroll
        onReach={feed.loadMore}
        hasMore={feed.hasMore}
        loading={feed.loading}
        itemCount={feed.items.length}
      />
    </>
  );
}
