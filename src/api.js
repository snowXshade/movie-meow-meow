
import demoMovies from "./data";

const API_KEY = import.meta.env.VITE_TMDB_API_KEY;
const API_BASE = "https://api.themoviedb.org/3";

async function request(path, params = {}, signal) {
  const url = new URL(`${API_BASE}${path}`);

  url.searchParams.set("api_key", API_KEY);

  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null) {
      url.searchParams.set(key, String(value));
    }
  });

  const response = await fetch(url, { signal });

  if (!response.ok) {
    throw new Error("Unable to fetch movies from TMDB.");
  }

  return response.json();
}

export const isDemoMode = !API_KEY;

export function getTrending(page = 1, signal) {
  if (isDemoMode) {
    return Promise.resolve({
      results: demoMovies.slice(0, 8)
    });
  }

  return request("/trending/movie/week", { page }, signal);
}

export function getPopular(page = 1, signal) {
  if (isDemoMode) {
    return Promise.resolve({
      results: [...demoMovies]
        .sort((a, b) => b.vote_average - a.vote_average)
        .slice(0, 8)
    });
  }

  return request("/movie/popular", { page }, signal);
}

export function searchMovies(query, page = 1, signal) {
  if (isDemoMode) {
    const lower = query.toLowerCase();
    const filtered = demoMovies.filter((m) =>
      m.title.toLowerCase().includes(lower)
    );
    return Promise.resolve({
      results: filtered,
      total_pages: 1,
    });
  }

  return request("/search/movie", { query, page }, signal);
}

export function getMovie(id, signal) {
  if (isDemoMode) {
    const found = demoMovies.find((m) => String(m.id) === String(id));
    if (!found) return Promise.reject(new Error("Movie not found in demo data."));
    return Promise.resolve({
      ...found,
      runtime: 120,
      genres: [],
      credits: { cast: [] },
      videos: { results: [] },
    });
  }

  return request(
    `/movie/${id}`,
    { append_to_response: "credits,videos" },
    signal
  );
}