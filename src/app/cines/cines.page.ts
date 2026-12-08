import { Component, ElementRef, NgZone, OnDestroy, ViewChild } from '@angular/core';
import { NgIf } from '@angular/common';
import { IonHeader, IonToolbar, IonContent } from '@ionic/angular/standalone';
import * as L from 'leaflet';
import { registrarEvento } from '../services/firebase';

// Mapa con OpenStreetMap + Leaflet (gratis, sin API key).
// Los cines salen de la API Overpass de OpenStreetMap.
//
// Flujo:
//  1. Al entrar se dibuja el mapa de inmediato en Aguascalientes (así nunca queda en blanco).
//  2. Se pide la ubicación con tiempo límite; si el usuario acepta, el mapa se mueve a su posición.
//  3. Se buscan los cines con Overpass (con servidores de respaldo y tiempo límite).
@Component({
  selector: 'app-cines',
  templateUrl: './cines.page.html',
  standalone: true,
  imports: [NgIf, IonHeader, IonToolbar, IonContent],
})
export class CinesPage implements OnDestroy {
  @ViewChild('mapaRef', { static: false }) mapaRef?: ElementRef<HTMLDivElement>;

  mensaje = '';
  private mapa: L.Map | null = null;
  private capaCines: L.LayerGroup | null = null;
  private marcadorUsuario: L.CircleMarker | null = null;
  private busqueda = 0; // evita que una búsqueda vieja pinte encima de una nueva

  // si no se da permiso de ubicación, se usa esta ciudad (Aguascalientes)
  private porDefecto = { lat: 21.8853, lon: -102.2916 };

  // servidores públicos de Overpass: si uno falla o está saturado, se intenta el siguiente
  private servidoresOverpass = [
    'https://overpass-api.de/api/interpreter',
    'https://overpass.kumi.systems/api/interpreter',
    'https://overpass.private.coffee/api/interpreter',
  ];

  constructor(private zona: NgZone) {}

  // se ejecuta cuando la pestaña ya es visible (Leaflet necesita el contenedor con tamaño)
  ionViewDidEnter() {
    registrarEvento('screen_view', { screen_name: 'cines' });

    if (this.mapa) {
      this.mapa.invalidateSize();
      return;
    }

    this.crearMapa();
    this.mensaje = 'Buscando tu ubicación...';
    this.pedirUbicacion();
  }

  ngOnDestroy() {
    this.mapa?.remove();
    this.mapa = null;
  }

  private crearMapa() {
    const contenedor = this.mapaRef?.nativeElement;
    if (!contenedor) return;

    this.mapa = L.map(contenedor, { zoomControl: true }).setView([this.porDefecto.lat, this.porDefecto.lon], 13);

    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; OpenStreetMap contributors',
    }).addTo(this.mapa);

    this.capaCines = L.layerGroup().addTo(this.mapa);

    // Ionic termina de acomodar la pantalla un instante después
    setTimeout(() => this.mapa?.invalidateSize(), 250);
  }

  private pedirUbicacion() {
    if (!('geolocation' in navigator)) {
      this.mostrarCines(this.porDefecto.lat, this.porDefecto.lon,
        'Tu dispositivo no permite ubicación, se muestran cines de Aguascalientes.', false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (pos) => this.zona.run(() =>
        this.mostrarCines(pos.coords.latitude, pos.coords.longitude, 'Cines cerca de tu ubicación.', true)),
      (err) => this.zona.run(() => {
        const motivo = err.code === err.PERMISSION_DENIED
          ? 'Sin permiso de ubicación'
          : 'No se pudo obtener tu ubicación';
        this.mostrarCines(this.porDefecto.lat, this.porDefecto.lon,
          `${motivo}, se muestran cines de Aguascalientes.`, false);
      }),
      // sin tiempo límite el navegador puede quedarse esperando para siempre
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 300000 },
    );
  }

  private async mostrarCines(lat: number, lon: number, mensaje: string, esUsuario: boolean) {
    if (!this.mapa) return;
    const id = ++this.busqueda;

    this.mapa.setView([lat, lon], 13);
    this.mensaje = mensaje + ' Buscando cines...';

    this.marcadorUsuario?.remove();
    this.marcadorUsuario = null;
    if (esUsuario) {
      this.marcadorUsuario = L.circleMarker([lat, lon], { radius: 8, color: '#111111', fillColor: '#111111', fillOpacity: 0.9 })
        .addTo(this.mapa)
        .bindPopup('Tú estás aquí');
    }

    try {
      // primero 5 km; si no hay nada, se amplía a 15 km
      let radio = 5000;
      let cines = await this.buscarCines(lat, lon, radio);
      if (cines.length === 0) {
        radio = 15000;
        cines = await this.buscarCines(lat, lon, radio);
      }
      if (id !== this.busqueda || !this.mapa) return;

      this.capaCines?.clearLayers();
      cines.forEach((c) => {
        L.circleMarker([c.lat, c.lon], { radius: 9, color: '#d51f32', fillColor: '#d51f32', fillOpacity: 0.9 })
          .addTo(this.capaCines!)
          .bindPopup(this.popup(c));
      });

      if (cines.length > 0) {
        const puntos = cines.map((c) => L.latLng(c.lat, c.lon));
        puntos.push(L.latLng(lat, lon));
        this.mapa.fitBounds(L.latLngBounds(puntos), { padding: [30, 30], maxZoom: 15 });
        this.mensaje = `${mensaje} Se encontraron ${cines.length} cines en ${radio / 1000} km.`;
      } else {
        this.mensaje = `${mensaje} No se encontraron cines en ${radio / 1000} km.`;
      }
    } catch (e) {
      if (id !== this.busqueda) return;
      this.mensaje = `${mensaje} No se pudieron cargar los cines, intenta más tarde.`;
    }
  }

  // texto del globo de cada cine (se escapa para que nunca se inserte HTML de la API)
  private popup(c: { nombre: string; direccion: string }) {
    const div = document.createElement('div');
    const titulo = document.createElement('strong');
    titulo.textContent = c.nombre;
    div.appendChild(titulo);
    if (c.direccion) {
      div.appendChild(document.createElement('br'));
      div.appendChild(document.createTextNode(c.direccion));
    }
    return div;
  }

  private async buscarCines(lat: number, lon: number, radio: number) {
    const consulta = `[out:json][timeout:20];nwr["amenity"="cinema"](around:${radio},${lat.toFixed(5)},${lon.toFixed(5)});out center;`;
    let ultimoError: unknown = null;

    for (const servidor of this.servidoresOverpass) {
      const control = new AbortController();
      const reloj = setTimeout(() => control.abort(), 15000);
      try {
        const resp = await fetch(servidor, {
          method: 'POST',
          body: new URLSearchParams({ data: consulta }),
          signal: control.signal,
        });
        if (!resp.ok) throw new Error(`Overpass respondió ${resp.status}`);
        const data = await resp.json();
        return ((data.elements ?? []) as any[])
          .map((e) => ({
            nombre: String(e.tags?.name || 'Cine'),
            direccion: [e.tags?.['addr:street'], e.tags?.['addr:housenumber']].filter(Boolean).join(' '),
            lat: e.lat ?? e.center?.lat,
            lon: e.lon ?? e.center?.lon,
          }))
          .filter((c) => typeof c.lat === 'number' && typeof c.lon === 'number');
      } catch (e) {
        ultimoError = e;
      } finally {
        clearTimeout(reloj);
      }
    }
    throw ultimoError ?? new Error('Overpass no disponible');
  }
}
