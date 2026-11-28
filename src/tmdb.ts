const BASE_URL = "https://api.themoviedb.org/3";

export type TmdbLanguage = "es-ES" | "en-US";

export interface TmdbMovie {
  id: number;
  title: string;
  overview: string;
  release_date: string; // "1980-05-23"
  runtime: number | null;
  poster_path: string | null;
}

export async function getMovie(id: number, language: TmdbLanguage): Promise<TmdbMovie> {
  const url = new URL(`${BASE_URL}/movie/${id}`);
  url.searchParams.set("language", language);

  const res = await fetch(url, {
    headers: { Authorization: `Bearer ${process.env.TMDB_TOKEN}` },
  });
  if (!res.ok) {
    throw new Error(`TMDB respondió ${res.status} para la película ${id}`);
  }
  return (await res.json()) as TmdbMovie;
}