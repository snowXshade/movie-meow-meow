import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getPopular, getTrending, isDemoMode } from "../api";
import { Icon, Image, useFavorites } from "./Shared";

// Module 1: fetch trending and popular movies from the TMDB API.
export function useMovies() {
  const [trending, setTrending] = useState([]);
  const [popular, setPopular] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    async function loadMovies() {
      try {
        setLoading(true);
        setError("");

        const [trendingData, popularData] = await Promise.all([
          getTrending(1, controller.signal),
          getPopular(1, controller.signal),
        ]);

        setTrending(trendingData.results || []);
        setPopular(popularData.results || []);
      } catch (requestError) {
        if (requestError.name !== "AbortError") {
          setError(requestError.message || "Something went wrong while loading movies.");
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }

    loadMovies();
    return () => controller.abort();
  }, []);

  return { trending, popular, loading, error };
}

// Reusable movie card: poster, title, release year, rating and watchlist button.
export function MovieCard({ movie, index = 0 }) {
  const { isFavorite, toggleFavorite } = useFavorites();
  const saved = isFavorite(movie.id);

  return (
    <article className="movie-card" style={{ "--card-index": index % 8 }}>
      <Link className="poster-link" to={`/movie/${movie.id}`} aria-label={`View ${movie.title}`}>
        <div className="poster-wrap">
          <Image path={movie.poster_path} alt={`${movie.title} poster`} />
          <div className="poster-hover">
            <span className="play-round"><Icon name="play" size={18} /></span>
            <span>View details</span>
          </div>
        </div>
      </Link>

      <button
        className={`card-heart ${saved ? "is-saved" : ""}`}
        type="button"
        aria-label={`Toggle ${movie.title} in watchlist`}
        aria-pressed={saved}
        onClick={() => toggleFavorite(movie)}
      >
        <Icon name="heart" size={17} />
      </button>

      <Link className="movie-meta" to={`/movie/${movie.id}`}>
        <span className="movie-title">{movie.title}</span>
        <span className="movie-subline">
          <span>{(movie.release_date || "").slice(0, 4) || "Coming soon"}</span>
          {movie.vote_average > 0 && (
            <span className="rating">
              <Icon name="star" size={13} /> {movie.vote_average.toFixed(1)}
            </span>
          )}
        </span>
      </Link>
    </article>
  );
}


// Reusable horizontal row of movie cards.
export function MovieRow({ title, eyebrow, movies = [], loading, error }) {
  return (
    <section className="content-section">
      <div className="section-heading">
        <div>
          {eyebrow && <span className="eyebrow">{eyebrow}</span>}
          <h2>{title}</h2>
        </div>
        <div className="row-controls" aria-hidden="true">
          <span>Scroll to explore</span><Icon name="arrow" size={16} />
        </div>
      </div>

      {error ? (
        <div className="inline-error">{error}</div>
      ) : (
        <div className="movie-row">
          {loading
            ? Array.from({ length: 6 }, (_, index) => (
                <div className="skeleton-card" key={index} />
              ))
            : movies.map((movie, index) => (
                <MovieCard key={movie.id} movie={movie} index={index} />
              ))}
        </div>
      )}
    </section>
  );
}

// Module 1 home page: featured movie, Trending row and Popular row.
export function HomePage() {
  const { trending, popular, loading, error } = useMovies();
  const featured = trending[0];

  return (
    <main className="page-shell">
      <section className={`hero ${featured?.backdrop_path ? "hero-has-image" : ""}`}>
        {featured?.backdrop_path && (
          <Image
            path={featured.backdrop_path}
            size="original"
            alt=""
            className="hero-image"
            loading="eager"
          />
        )}

        <div className="hero-content">
          <div className="hero-kicker">
            <span className="live-dot" /> YOUR NEXT MOVIE NIGHT STARTS HERE
          </div>
          <h1>Find your next<br /><span>favorite film.</span></h1>
          <p>
            Good stories are waiting. Explore what’s trending, find hidden gems,
            and keep your must-watch list close.
          </p>
          <div className="hero-actions">
            <a className="button button-primary" href="#trending">
              Explore trending <Icon name="arrow" size={17} />
            </a>
            {featured && (
              <Link className="button button-glass" to={`/movie/${featured.id}`}>
                <Icon name="play" size={15} /> Featured pick
              </Link>
            )}
          </div>
          {featured && (
            <div className="featured-note">
              <span className="featured-cover">
                <Image path={featured.poster_path} alt="" />
              </span>
              <span>
                <small>FEATURED THIS WEEK</small>
                <strong>{featured.title}</strong>
              </span>
              <span className="featured-rating">
                <Icon name="star" size={14} /> {featured.vote_average?.toFixed(1)}
              </span>
            </div>
          )}
        </div>
        <div className="hero-side-note"><span>01</span> CURATED FOR YOUR NEXT WATCH</div>
      </section>

      {isDemoMode && (
        <div className="demo-note">
          <Icon name="sparkle" size={16} />
          <span>
            <strong>Demo mode</strong> · Add a TMDB API key in <code>.env</code> to
            explore the live catalog.
          </span>
        </div>
      )}

      {error && <div className="page-error"><Icon name="film" /> {error}</div>}

      <div id="trending">
        <MovieRow
          title="Trending now"
          eyebrow="THE CULTURE RIGHT NOW"
          movies={trending}
          loading={loading}
          error={error}
        />
      </div>

      <MovieRow
        title="Popular picks"
        eyebrow="A GOOD PLACE TO START"
        movies={popular}
        loading={loading}
        error={error}
      />

      <section className="watchlist-promo">
        <div className="promo-icon"><Icon name="heart" size={21} /></div>
        <div>
          <span className="eyebrow">MAKE IT YOURS</span>
          <h2>Save the good ones for later.</h2>
          <p>Tap the heart on any movie and your watchlist will be right here when you come back.</p>
        </div>
        <Link className="button button-outline" to="/watchlist">
          Your watchlist <Icon name="arrow" size={16} />
        </Link>
        <span className="promo-decoration">✳</span>
      </section>
    </main>
  );
}
