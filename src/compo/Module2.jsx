import { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { searchMovies } from "../api";
import { Icon } from "./Shared";
import { MovieCard } from "./Module1";
import { useInfiniteScroll } from "./Module4";

// Module 2: reusable debounce hook. It waits until the user pauses typing
// before allowing the search request to run.
export function useDebounce(value, delay = 350) {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const timer = window.setTimeout(() => setDebouncedValue(value), delay);
    return () => window.clearTimeout(timer);
  }, [value, delay]);

  return debouncedValue;
}

export function SearchResults({ movies, loading }) {
  return (
    <div className="movie-grid">
      {movies.map((movie, index) => (
        <MovieCard key={movie.id} movie={movie} index={index} />
      ))}
      {loading && Array.from({ length: 4 }, (_, index) => (
        <div className="skeleton-card" key={`loading-${index}`} />
      ))}
    </div>
  );
}

// Search results load in pages; the Module 4 observer requests the next page
// as the user approaches the bottom of the grid.
export function SearchPage() {
  const [searchParams] = useSearchParams();
  const query = searchParams.get("q")?.trim() || "";
  const debouncedQuery = useDebounce(query, 350);
  const [movies, setMovies] = useState([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!query) {
      setMovies([]);
      setPage(1);
      setHasMore(false);
      setLoading(false);
      setError("");
      return undefined;
    }

    if (debouncedQuery !== query) {
      setMovies([]);
      setPage(1);
      setHasMore(false);
      setLoading(true);
      setError("");
      return undefined;
    }

    const controller = new AbortController();
    setLoading(true);
    setError("");

    searchMovies(debouncedQuery, page, controller.signal)
      .then((data) => {
        const results = data.results || [];
        setMovies((current) => page === 1 ? results : [...current, ...results]);
        setHasMore(page < (data.total_pages || 1));
      })
      .catch((requestError) => {
        if (requestError.name !== "AbortError") {
          setError(requestError.message || "Unable to search movies. Please try again.");
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, [query, debouncedQuery, page]);

  const loadNextPage = useCallback(() => {
    if (!loading && hasMore) setPage((current) => current + 1);
  }, [loading, hasMore]);
  const sentinelRef = useInfiniteScroll({ hasMore, loading, onLoadMore: loadNextPage });

  if (!query) {
    return (
      <main className="page-shell standard-page">
        <div className="page-intro">
          <span className="eyebrow">THE MOVIE FILES</span>
          <h1>What are you<br /><span>in the mood for?</span></h1>
          <p>Search for a title above and we’ll find a place to start.</p>
        </div>
      </main>
    );
  }

  return (
    <main className="page-shell standard-page">
      <div className="page-heading">
        <div>
          <span className="eyebrow">SEARCH RESULTS</span>
          <h1>“{query}”</h1>
          <p>
            {loading && movies.length === 0
              ? "Looking through the collection…"
              : `${movies.length} ${movies.length === 1 ? "movie" : "movies"} to explore`}
          </p>
        </div>
        <span className="heading-search-icon"><Icon name="search" size={24} /></span>
      </div>

      {error && <div className="page-error"><Icon name="film" /> {error}</div>}
      {!error && movies.length === 0 && !loading ? (
        <div className="empty-state">
          <span className="empty-icon"><Icon name="search" size={24} /></span>
          <h2>No movies found</h2>
          <p>Try another title or a shorter search. The best discoveries can be unexpected.</p>
        </div>
      ) : (
        <SearchResults movies={movies} loading={loading} />
      )}
      <div ref={sentinelRef} className="scroll-sentinel" aria-hidden="true" />
      {hasMore && !loading && <p className="scroll-hint">Keep scrolling for more</p>}
    </main>
  );
}
