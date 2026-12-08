import { Component, OnInit } from '@angular/core';
import { NgFor, NgIf, DecimalPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { IonHeader, IonToolbar, IonContent, IonButton, IonIcon } from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { logOutOutline, searchOutline, starSharp, filmOutline } from 'ionicons/icons';
import { TmdbService } from '../services/tmdb.service';
import { AuthService } from '../services/auth.service';

@Component({
  selector: 'app-catalogo',
  templateUrl: './catalogo.page.html',
  standalone: true,
  imports: [NgFor, NgIf, DecimalPipe, FormsModule, IonHeader, IonToolbar, IonContent, IonButton, IonIcon],
})
export class CatalogoPage implements OnInit {
  tipo: 'movie' | 'tv' = 'movie';
  busqueda = '';
  resultados: any[] = [];
  cargando = false;
  error = '';
  esqueleto = [1, 2, 3, 4, 5, 6];

  private temporizador: any;

  constructor(public tmdb: TmdbService, private auth: AuthService, private router: Router) {
    addIcons({ logOutOutline, searchOutline, starSharp, filmOutline });
  }

  ngOnInit() {
    this.cargar();
  }

  async cargar() {
    this.cargando = true;
    this.error = '';
    try {
      const texto = this.busqueda.trim();
      this.resultados = texto
        ? await this.tmdb.buscar(this.tipo, texto)
        : await this.tmdb.populares(this.tipo);
    } catch (e) {
      this.resultados = [];
      this.error = 'No se pudo cargar el catálogo. Revisa tu conexión o tu API key de TMDB.';
    } finally {
      this.cargando = false;
    }
  }

  cambiarTipo(tipo: 'movie' | 'tv') {
    if (this.tipo === tipo) return;
    this.tipo = tipo;
    this.cargar();
  }

  // espera a que termine de escribir para no consultar en cada letra
  alEscribir() {
    clearTimeout(this.temporizador);
    this.temporizador = setTimeout(() => this.cargar(), 450);
  }

  titulo(item: any) {
    return item.title || item.name;
  }

  anio(item: any) {
    const fecha = item.release_date || item.first_air_date;
    return fecha ? fecha.slice(0, 4) : '';
  }

  abrir(item: any) {
    this.router.navigate(['/detalle', this.tipo, item.id]);
  }

  async salir() {
    await this.auth.logout();
    this.router.navigate(['/login']);
  }
}
