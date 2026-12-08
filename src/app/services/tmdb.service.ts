import { Injectable } from '@angular/core';
import { tmdbApiKey } from '../../environments/environment';

// API de terceros #1: The Movie Database (TMDB)
const BASE = 'https://api.themoviedb.org/3';
const IMG = 'https://image.tmdb.org/t/p/w342';
const IMG_GRANDE = 'https://image.tmdb.org/t/p/w500';
const IMG_FONDO = 'https://image.tmdb.org/t/p/w780';

@Injectable({ providedIn: 'root' })
export class TmdbService {

  private async pedir(ruta: string, extra: Record<string, string> = {}) {
    const params = new URLSearchParams({ api_key: tmdbApiKey, language: 'es-MX', ...extra });
    const resp = await fetch(`${BASE}${ruta}?${params.toString()}`);
    if (!resp.ok) throw new Error('Error al consultar TMDB');
    return resp.json();
  }

  async populares(tipo: 'movie' | 'tv') {
    const data = await this.pedir(`/${tipo}/popular`);
    return data.results as any[];
  }

  async buscar(tipo: 'movie' | 'tv', texto: string) {
    const data = await this.pedir(`/search/${tipo}`, { query: texto });
    return data.results as any[];
  }

  detalle(tipo: 'movie' | 'tv', id: number | string) {
    // external_ids trae el id de IMDb, que se usa para consultar OMDb
    return this.pedir(`/${tipo}/${id}`, { append_to_response: 'external_ids' });
  }

  posterGrande(ruta: string | null) {
    return ruta ? IMG_GRANDE + ruta : 'assets/sin-poster.svg';
  }

  fondo(ruta: string | null) {
    return ruta ? IMG_FONDO + ruta : '';
  }

  poster(ruta: string | null) {
    return ruta ? IMG + ruta : 'assets/sin-poster.svg';
  }
}
