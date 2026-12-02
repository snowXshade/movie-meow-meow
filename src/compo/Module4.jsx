import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { Icon, useFavorites } from "./Shared";
import { MovieCard } from "./Module1";

// Module 4: observe a small sentinel near the bottom of a list and request
// another page before the user reaches the end.
export function useInfiniteScroll({ hasMore, loading, onLoadMore, rootMargin = "240px" }) {
  const sentinelRef = useRef(null);

  useEffect(() => {
    const node = sentinelRef.current;
    if (!node || !hasMore || loading || typeof IntersectionObserver === "undefined") {
      return undefined;
    }

    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) onLoadMore();
    }, { rootMargin });

    observer.observe(node);
    return () => observer.disconnect();
  }, [hasMore, loading, onLoadMore, rootMargin]);

  return sentinelRef;
}

// Module 4: favourites are read from the shared context, which persists them
// in localStorage so the collection survives a refresh.
export function WatchlistPage() {
  const { favorites } = useFavorites();

  return (
    <main className="page-shell standard-page">
      <div className="page-heading">
        <div>
          <span className="eyebrow">YOUR PERSONAL COLLECTION</span>
          <h1>Watchlist<span className="heading-period">.</span></h1>
          <p>
            {favorites.length
              ? `${favorites.length} ${favorites.length === 1 ? "film" : "films"} saved for a future movie night`
              : "A little corner for the movies you don’t want to forget."}
          </p>
        </div>
        <span className="heading-search-icon"><Icon name="heart" size={24} /></span>
      </div>

      {favorites.length > 0 ? (
        <div className="movie-grid">
          {favorites.map((movie, index) => (
            <MovieCard key={movie.id} movie={movie} index={index} />
          ))}
        </div>
      ) : (
        <div className="empty-state">
          <span className="empty-icon"><Icon name="heart" size={24} /></span>
          <h2>Your list is waiting for a first pick.</h2>
          <p>Save a movie with the heart button and it’ll stay here, even after you close the tab.</p>
          <Link className="button button-primary" to="/">
            Find something to watch <Icon name="arrow" size={16} />
          </Link>
        </div>
      )}
    </main>
  );
}
