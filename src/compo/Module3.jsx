import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { getMovie } from "../api";
import { FavoriteButton, Icon, Image } from "./Shared";

// Module 3: read the movie ID from /movie/:id and fetch its details,
// credits and videos from TMDB.
export function useMovieDetails(movieId) {
  const [movie, setMovie] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    setMovie(null);
    setLoading(true);
    setError("");

    getMovie(movieId, controller.signal)
      .then(setMovie)
      .catch((requestError) => {
        if (requestError.name !== "AbortError") {
          setError(requestError.message || "Unable to load this movie.");
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, [movieId]);

  return { movie, loading, error };
}

// Displays the release year, runtime and TMDB rating.
export function MovieFacts({ movie }) {
  const year = movie.release_date?.slice(0, 4);
  return (
    <div className="detail-facts">
      {year && <span>{year}</span>}
      {movie.runtime > 0 && (
        <span><Icon name="clock" size={14} /> {Math.floor(movie.runtime / 60)}h {movie.runtime % 60}m</span>
      )}
      {movie.vote_average > 0 && (
        <span className="rating"><Icon name="star" size={14} /> {movie.vote_average.toFixed(1)} <small>/ 10</small></span>
      )}
    </div>
  );
}

// Displays the movie genres returned by the details endpoint.
export function GenreList({ genres = [] }) {
  if (!genres.length) return null;
  return (
    <div className="genre-list">
      {genres.map((genre) => <span key={genre.id}>{genre.name}</span>)}
    </div>
  );
}

// Shows up to six cast members from the credits response.
export function CastList({ cast = [] }) {
  const featuredCast = cast.slice(0, 6);
  if (!featuredCast.length) return null;

  return (
    <div className="cast-section">
      <span className="eyebrow">THE PEOPLE</span>
      <h3>Featured cast</h3>
      <div className="cast-list">
        {featuredCast.map((person) => (
          <div className="cast-person" key={person.id}>
            <span className="cast-avatar">{person.name?.charAt(0) || "?"}</span>
            <span><strong>{person.name}</strong><small>{person.character}</small></span>
          </div>
        ))}
      </div>
    </div>
  );
}

// Embeds the official YouTube trailer when TMDB provides one.
export function TrailerSection({ movie, trailer }) {
  return (
    <section className="trailer-section" id="trailer">
      <div className="section-heading">
        <div><span className="eyebrow">TAKE A CLOSER LOOK</span><h2>Official trailer</h2></div>
      </div>
      {trailer ? (
        <div className="trailer-frame">
          <iframe
            src={`https://www.youtube-nocookie.com/embed/${trailer.key}`}
            title={`${movie.title} official trailer`}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            referrerPolicy="strict-origin-when-cross-origin"
            allowFullScreen
          />
        </div>
      ) : (
        <div className="trailer-placeholder">
          <span><Icon name="play" size={22} /></span>
          <strong>Something to look forward to</strong>
          <p>A trailer isn’t available for this title right now.</p>
        </div>
      )}
    </section>
  );
}

// Main content for a successfully loaded movie.
export function MovieDetailContent({ movie }) {
  const trailer = movie.videos?.results?.find(
    (video) => video.site === "YouTube" && video.type === "Trailer",
  );

  return (
    <main className="detail-page">
      <div className="detail-backdrop">
        {movie.backdrop_path && <Image path={movie.backdrop_path} size="original" alt="" />}
      </div>
      <div className="page-shell detail-shell">
        <Link to="/" className="back-link"><Icon name="back" size={16} /> Back to discover</Link>
        <section className="detail-hero">
          <div className="detail-poster"><Image path={movie.poster_path} alt={`${movie.title} poster`} /></div>
          <div className="detail-copy">
            <span className="eyebrow">THE FEATURE PRESENTATION</span>
            <h1>{movie.title}</h1>
            {movie.tagline && <p className="movie-tagline">“{movie.tagline}”</p>}
            <MovieFacts movie={movie} />
            <GenreList genres={movie.genres} />
            <p className="detail-overview">{movie.overview || "No synopsis is available for this title yet."}</p>
            <div className="detail-actions">
              <FavoriteButton movie={movie} />
              {trailer && (
                <a className="button button-glass" href="#trailer"><Icon name="play" size={15} /> Watch trailer</a>
              )}
            </div>
          </div>
        </section>
        <div className="detail-lower">
          <section className="detail-info">
            <div className="section-heading">
              <div><span className="eyebrow">THE STORY</span><h2>About the film</h2></div>
            </div>
            <p>{movie.overview || "No synopsis is available for this title yet."}</p>
            <CastList cast={movie.credits?.cast || []} />
          </section>
          <TrailerSection movie={movie} trailer={trailer} />
        </div>
      </div>
    </main>
  );
}

// Route page: /movie/:id. React Router supplies the ID through useParams.
export function DetailPage() {
  const { id } = useParams();
  const { movie, loading, error } = useMovieDetails(id);

  if (loading) {
    return <main className="page-shell detail-loading"><div className="detail-skeleton" /></main>;
  }

  if (error || !movie) {
    return (
      <main className="page-shell standard-page">
        <Link to="/" className="back-link"><Icon name="back" size={16} /> Back to discover</Link>
        <div className="empty-state">
          <span className="empty-icon"><Icon name="film" size={24} /></span>
          <h2>We couldn’t find that movie.</h2>
          <p>{error || "It may have been removed from the collection."}</p>
          <Link className="button button-primary" to="/">Back to discover</Link>
        </div>
      </main>
    );
  }

  return <MovieDetailContent movie={movie} />;
}
