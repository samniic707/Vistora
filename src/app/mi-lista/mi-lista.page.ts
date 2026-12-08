import { Component } from '@angular/core';
import { NgFor, NgIf } from '@angular/common';
import { Router } from '@angular/router';
import { IonHeader, IonToolbar, IonContent, IonIcon } from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { starSharp, bookmarkOutline } from 'ionicons/icons';
import { DataService, ItemLista } from '../services/data.service';
import { AuthService } from '../services/auth.service';
import { TmdbService } from '../services/tmdb.service';

@Component({
  selector: 'app-mi-lista',
  templateUrl: './mi-lista.page.html',
  standalone: true,
  imports: [NgFor, NgIf, IonHeader, IonToolbar, IonContent, IonIcon],
})
export class MiListaPage {
  estado: 'pendiente' | 'visto' = 'pendiente';
  items: ItemLista[] = [];
  error = '';

  constructor(
    private data: DataService,
    private auth: AuthService,
    public tmdb: TmdbService,
    private router: Router,
  ) {
    addIcons({ starSharp, bookmarkOutline });
  }

  // se ejecuta cada vez que se entra a la pestaña
  ionViewWillEnter() {
    this.cargar();
  }

  async cargar() {
    this.error = '';
    try {
      this.items = await this.data.obtenerMiLista(this.auth.usuarioActual!.uid);
    } catch (e) {
      this.items = [];
      this.error = 'No se pudo cargar tu lista. Revisa las reglas de Firestore.';
    }
  }

  get filtrados() {
    return this.items.filter((i) => i.estado === this.estado);
  }

  get totalPendientes() {
    return this.items.filter((i) => i.estado === 'pendiente').length;
  }

  get totalVistas() {
    return this.items.filter((i) => i.estado === 'visto').length;
  }

  cambiarEstado(estado: 'pendiente' | 'visto') {
    this.estado = estado;
  }

  abrir(item: ItemLista) {
    this.router.navigate(['/detalle', item.tipo, item.tmdbId]);
  }

  async marcarVisto(item: ItemLista) {
    await this.data.guardarItem(this.auth.usuarioActual!.uid, { ...item, estado: 'visto' });
    await this.cargar();
  }

  async eliminar(item: ItemLista) {
    await this.data.eliminarItem(this.auth.usuarioActual!.uid, item.tipo, item.tmdbId);
    await this.cargar();
  }
}
