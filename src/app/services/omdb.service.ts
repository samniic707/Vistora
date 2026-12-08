import { Injectable } from '@angular/core';
import { omdbApiKey } from '../../environments/environment';

// API extra: OMDb (calificaciones de IMDb, Rotten Tomatoes y Metacritic)
export interface CalificacionesOmdb {
  imdb?: string;
  rottenTomatoes?: string;
  metacritic?: string;
}

@Injectable({ providedIn: 'root' })
export class OmdbService {

  async calificaciones(imdbId: string | null | undefined): Promise<CalificacionesOmdb | null> {
    if (!imdbId) return null;
    const resp = await fetch(`https://www.omdbapi.com/?i=${imdbId}&apikey=${omdbApiKey}`);
    if (!resp.ok) throw new Error('Error al consultar OMDb');
    const data = await resp.json();
    if (data.Response === 'False') return null;

    const buscar = (fuente: string) =>
      (data.Ratings as { Source: string; Value: string }[] | undefined)?.find((r) => r.Source === fuente)?.Value;

    return {
      imdb: data.imdbRating && data.imdbRating !== 'N/A' ? `${data.imdbRating}/10` : buscar('Internet Movie Database'),
      rottenTomatoes: buscar('Rotten Tomatoes'),
      metacritic: buscar('Metacritic'),
    };
  }
}
