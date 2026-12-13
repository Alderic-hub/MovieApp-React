import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { PROVIDERS } from '../constants/providers';
import { getProviderLogos } from '../services/tmdb';
import '../css/ProviderBar.css';

// "Browse by Provider": a row of streaming service logos, each linking to
// that provider's page. If logos can't load, the names are shown instead.
export default function ProviderBar() {
  const [logos, setLogos] = useState(null);

  useEffect(() => {
    let ignore = false;
    getProviderLogos()
      .then((map) => {
        if (!ignore) setLogos(map);
      })
      .catch(() => {
        if (!ignore) setLogos(new Map());
      });
    return () => {
      ignore = true;
    };
  }, []);

  return (
    <section className="Movie-row_and_heading provider-bar">
      <h2 className="heading">Browse by Provider</h2>
      <div className="provider-row">
        {PROVIDERS.map((provider) => {
          const logo = logos?.get(provider.id);
          return (
            <Link
              key={provider.id}
              to={`/provider/${provider.id}`}
              className="provider-tile"
              aria-label={`Browse ${provider.name}`}
            >
              <span className="provider-logo">
                {logo ? (
                  <img
                    src={`https://image.tmdb.org/t/p/w154${logo}`}
                    alt=""
                    loading="lazy"
                  />
                ) : logos ? (
                  <span className="provider-initial">{provider.name[0]}</span>
                ) : null}
              </span>
              <span className="provider-name">{provider.name}</span>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
