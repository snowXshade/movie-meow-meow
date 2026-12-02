import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";

const imageBase = "https://image.tmdb.org/t/p/";
const FavoritesContext = createContext(null);

export function Icon({ name, size = 18, className = "" }) {
  const paths = {
    search: <><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></>,
    heart: <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.5 1.1-1.1a5.5 5.5 0 0 0-.1-7.8Z" />,
    play: <><path d="m8 5 11 7-11 7z" fill="currentColor" stroke="none" /></>,
    arrow: <><path d="M5 12h14" /><path d="m13 6 6 6-6 6" /></>,
    back: <><path d="M19 12H5" /><path d="m11 18-6-6 6-6" /></>,
    close: <><path d="m18 6-12 12" /><path d="m6 6 12 12" /></>,
    film: <><rect x="3" y="4" width="18" height="16" rx="2" /><path d="M7 4v16M17 4v16M3 9h4m-4 6h4m10-6h4m-4 6h4" /></>,
    star: <path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2L12 17.3l-5.6 2.9 1.1-6.2L3 9.6l6.2-.9L12 3Z" />,
    clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
    menu: <><path d="M4 7h16M4 12h16M4 17h16" /></>,
    sparkle: <><path d="m12 3 1.9 5.8L20 11l-6.1 2.2L12 19l-2-5.8L4 11l6-2.2L12 3Z" /><path d="m19 14 1.2 2.3L22 17l-1.8.7L19 20l-.8-2.3L16 17l2.2-.7L19 14Z" /></>,
  };
  return (
    <svg
      aria-hidden="true"
      className={className}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {paths[name]}
    </svg>
  );
}

function readFavorites() {
  try {
    const saved = JSON.parse(localStorage.getItem("cinescope-favorites") || "[]");
    return Array.isArray(saved) ? saved : [];
  } catch (error) {
    console.error("Could not read the saved watchlist.", error);
    return [];
  }
}

export function FavoritesProvider({ children }) {
  const [favorites, setFavorites] = useState(readFavorites);
  const [storageError, setStorageError] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem("cinescope-favorites", JSON.stringify(favorites));
      setStorageError(false);
    } catch (error) {
      console.error("Could not save the watchlist to localStorage.", error);
      setStorageError(true);
    }
  }, [favorites]);

  const toggleFavorite = useCallback((movie) => {
    setFavorites((current) =>
      current.some((item) => item.id === movie.id)
        ? current.filter((item) => item.id !== movie.id)
        : [movie, ...current],
    );
  }, []);

  const value = {
    favorites,
    storageError,
    toggleFavorite,
    isFavorite: (id) => favorites.some((item) => String(item.id) === String(id)),
  };

  return (
    <FavoritesContext.Provider value={value}>
      {children}
    </FavoritesContext.Provider>
  );
}

export function useFavorites() {
  const context = useContext(FavoritesContext);
  if (!context) throw new Error("useFavorites must be used inside FavoritesProvider.");
  return context;
}

export function Header() {
  const { favorites } = useFavorites();
  const navigate = useNavigate();
  const location = useLocation();
  const params = new URLSearchParams(location.search);
  const [value, setValue] = useState(params.get("q") || "");

  useEffect(() => {
    setValue(new URLSearchParams(location.search).get("q") || "");
  }, [location.pathname, location.search]);


  return (
    <header className="site-header">
      <div className="header-inner">
        <Link className="brand" to="/" aria-label="CineScope home">
          <span className="brand-mark"><Icon name="film" size={19} /></span>
          <span>Cine<span>Scope</span></span>
        </Link>
        <nav className="main-nav" aria-label="Main navigation">
          <NavLink to="/" end>Discover</NavLink>
          <NavLink to="/watchlist" className="watchlist-link">
            Watchlist <span className="nav-count">{favorites.length}</span>
          </NavLink>
        </nav>
        <label className="search-box">
          <Icon name="search" size={18} />
          <input
            aria-label="Search movies"
            placeholder="Search movies..."
            value={value}
            onChange={(event) => {
              const nextValue = event.target.value;
              setValue(nextValue);
              const query = nextValue.trim();
              if (query) {
                navigate(`/search?q=${encodeURIComponent(query)}`, { replace: true });
              } else if (location.pathname === "/search") {
                navigate("/", { replace: true });
              }
            }}
            onKeyDown={(event) => {
              if (event.key === "Enter" && value.trim()) {
                navigate(`/search?q=${encodeURIComponent(value.trim())}`);
              }
            }}
          />
          {value && (
            <button
              className="search-clear"
              type="button"
              aria-label="Clear search"
              onClick={() => {
                setValue("");
                navigate("/");
              }}
            >
              <Icon name="close" size={15} />
            </button>
          )}
        </label>
      </div>
    </header>
  );
}

export function Image({ path, size = "w500", alt = "", className = "", loading = "lazy" }) {
  const [failed, setFailed] = useState(false);
  if (!path || failed) {
    return (
      <div className={`image-fallback ${className}`} aria-label={alt}>
        <Icon name="film" size={30} />
      </div>
    );
  }
  return (
    <img
      className={className}
      src={`${imageBase}${size}${path}`}
      alt={alt}
      loading={loading}
      onError={() => setFailed(true)}
    />
  );
}

export function FavoriteButton({ movie, label = true }) {
  const { isFavorite, toggleFavorite } = useFavorites();
  const saved = isFavorite(movie.id);
  return (
    <button
      className={`favorite-button ${saved ? "is-saved" : ""}`}
      type="button"
      aria-label={saved ? `Remove ${movie.title} from watchlist` : `Add ${movie.title} to watchlist`}
      aria-pressed={saved}
      onClick={(event) => {
        event.preventDefault();
        event.stopPropagation();
        toggleFavorite(movie);
      }}
    >
      <Icon name="heart" size={17} />
      {label && <span>{saved ? "In watchlist" : "Add to watchlist"}</span>}
    </button>
  );
}

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-inner">
        <Link className="brand footer-brand" to="/">
          <span className="brand-mark"><Icon name="film" size={16} /></span>
          <span>Cine<span>Scope</span></span>
        </Link>
        <p>A little more wonder in your watchlist.</p>
        <span className="footer-credit">MOVIES, MADE PERSONAL <span>✳</span></span>
      </div>
      {useFavorites().storageError && (
        <p className="storage-warning">Your watchlist couldn’t be saved on this device. Check your browser storage settings.</p>
      )}
    </footer>
  );
}

