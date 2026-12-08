import { Component, NgZone, OnDestroy, OnInit } from '@angular/core';
import { NgFor, NgIf, DecimalPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import {
  IonHeader, IonToolbar, IonTitle, IonContent, IonButtons, IonBackButton, IonButton, IonIcon,
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { starSharp, bookmarkOutline, checkmarkCircleOutline, logoFacebook, logoTwitter } from 'ionicons/icons';
import { TmdbService } from '../services/tmdb.service';
import { OmdbService, CalificacionesOmdb } from '../services/omdb.service';
import { DataService, ItemLista } from '../services/data.service';
import { AuthService } from '../services/auth.service';
import { registrarEvento } from '../services/firebase';
import { ComentariosService, Comentario } from '../services/comentarios.service';

@Component({
  selector: 'app-detalle',
  templateUrl: './detalle.page.html',
  standalone: true,
  imports: [NgFor, NgIf, DecimalPipe, FormsModule, IonHeader, IonToolbar, IonTitle, IonContent,
    IonButtons, IonBackButton, IonButton, IonIcon],
})
export class DetallePage implements OnInit, OnDestroy {
  tipo: 'movie' | 'tv' = 'movie';
  id = '';
  detalle: any = null;
  guardado: ItemLista | null = null;
  listas: any[] = [];
  externas: CalificacionesOmdb | null = null;

  calificacion = 0;
  resena = '';
  listaElegida = '';
  mensaje = '';
  error = '';
  cargando = true;

  notas = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

  // comentarios
  comentarios: Comentario[] = [];
  nuevoComentario = '';
  respondiendoA: string | null = null;
  textoRespuesta = '';
  errorComentarios = '';
  private dejarDeEscuchar: (() => void) | null = null;

  constructor(
    private ruta: ActivatedRoute,
    public tmdb: TmdbService,
    private omdb: OmdbService,
    private data: DataService,
    private auth: AuthService,
    private comentariosSrv: ComentariosService,
    private zona: NgZone,
  ) {
    addIcons({ starSharp, bookmarkOutline, checkmarkCircleOutline, logoFacebook, logoTwitter });
  }

  get uid() {
    return this.auth.usuarioActual!.uid;
  }

  get titulo() {
    return this.detalle?.title || this.detalle?.name;
  }

  get anio() {
    const fecha = this.detalle?.release_date || this.detalle?.first_air_date;
    return fecha ? fecha.slice(0, 4) : '';
  }

  get duracion() {
    if (this.detalle?.runtime) return `${this.detalle.runtime} min`;
    const minutos = this.detalle?.episode_run_time?.[0];
    if (minutos) return `${minutos} min`;
    if (this.detalle?.number_of_seasons) return `${this.detalle.number_of_seasons} temp.`;
    return '';
  }

  get generos(): string[] {
    return (this.detalle?.genres ?? []).slice(0, 3).map((g: any) => g.name);
  }

  async ngOnInit() {
    this.tipo = this.ruta.snapshot.paramMap.get('tipo') as 'movie' | 'tv';
    this.id = this.ruta.snapshot.paramMap.get('id')!;
    // solo se aceptan rutas válidas (/detalle/movie/123 o /detalle/tv/123)
    if (!['movie', 'tv'].includes(this.tipo) || !/^[0-9]{1,10}$/.test(this.id || '')) {
      this.error = 'No se pudo cargar la información.';
      this.cargando = false;
      return;
    }
    try {
      this.detalle = await this.tmdb.detalle(this.tipo, this.id);
      this.cargando = false;
      registrarEvento('view_item', { item_id: this.id, item_name: this.titulo, item_category: this.tipo });
      this.escucharComentarios();

      // las calificaciones de OMDb son un extra: si fallan, el detalle sigue funcionando
      const imdbId = this.detalle.imdb_id || this.detalle.external_ids?.imdb_id;
      this.omdb.calificaciones(imdbId).then((c) => (this.externas = c)).catch(() => (this.externas = null));

      this.guardado = await this.data.obtenerItem(this.uid, this.tipo, this.id);
      this.listas = await this.data.obtenerListas(this.uid);
      if (this.guardado) {
        this.calificacion = this.guardado.calificacion ?? 0;
        this.resena = this.guardado.resena ?? '';
      }
    } catch (e) {
      if (!this.detalle) this.error = 'No se pudo cargar la información.';
    } finally {
      this.cargando = false;
    }
  }

  private itemBase(estado: 'pendiente' | 'visto'): ItemLista {
    return {
      tmdbId: this.detalle.id,
      tipo: this.tipo,
      titulo: this.titulo,
      poster: this.detalle.poster_path,
      estado,
    };
  }

  async marcar(estado: 'pendiente' | 'visto') {
    this.mensaje = '';
    this.error = '';
    try {
      const item = this.itemBase(estado);
      await this.data.guardarItem(this.uid, item);
      this.guardado = { ...this.guardado, ...item };
      this.mensaje = estado === 'pendiente' ? 'Agregada a tus pendientes.' : 'Marcada como vista.';
      registrarEvento(estado === 'pendiente' ? 'add_to_wishlist' : 'mark_watched', {
        item_id: this.id, item_name: this.titulo,
      });
    } catch (e) {
      this.error = 'No se pudo guardar. Revisa las reglas de Firestore.';
    }
  }

  elegirNota(n: number) {
    this.calificacion = n;
  }

  async guardarResena() {
    this.mensaje = '';
    this.error = '';
    if (!Number.isInteger(this.calificacion) || this.calificacion < 1 || this.calificacion > 10) {
      this.error = 'Elige una calificación del 1 al 10.';
      return;
    }
    if (this.resena.trim().length > 1000) {
      this.error = 'La reseña puede tener máximo 1000 caracteres.';
      return;
    }
    try {
      // al calificar se marca como vista
      const item = { ...this.itemBase('visto'), calificacion: this.calificacion, resena: this.resena.trim() };
      await this.data.guardarItem(this.uid, item);
      this.guardado = item;
      this.mensaje = 'Calificación y reseña guardadas.';
      registrarEvento('rate_item', { item_id: this.id, rating: this.calificacion });
    } catch (e) {
      this.error = 'No se pudo guardar. Revisa las reglas de Firestore.';
    }
  }

  ngOnDestroy() {
    if (this.dejarDeEscuchar) this.dejarDeEscuchar();
  }

  // ---------- Comentarios y respuestas ----------
  private escucharComentarios() {
    this.dejarDeEscuchar = this.comentariosSrv.escuchar(
      this.tipo,
      this.id,
      (lista) => this.zona.run(() => { this.comentarios = lista; this.errorComentarios = ''; }),
      () => this.zona.run(() => {
        this.errorComentarios = 'No se pudieron cargar los comentarios. Revisa las reglas de Firestore.';
      }),
    );
  }

  // comentarios principales: los más nuevos primero
  get principales(): Comentario[] {
    return this.comentarios
      .filter((c) => !c.parentId)
      .sort((a, b) => b.fecha.getTime() - a.fecha.getTime());
  }

  // respuestas de un comentario: las más viejas primero (como una conversación)
  respuestasDe(id: string): Comentario[] {
    return this.comentarios
      .filter((c) => c.parentId === id)
      .sort((a, b) => a.fecha.getTime() - b.fecha.getTime());
  }

  get nombreUsuario() {
    return this.auth.usuarioActual?.displayName || 'Usuario';
  }

  inicial(nombre: string) {
    return (nombre || '?').trim().charAt(0).toUpperCase();
  }

  esMio(c: Comentario) {
    return c.uid === this.uid;
  }

  tiempo(fecha: Date) {
    const seg = Math.max(0, Math.floor((Date.now() - fecha.getTime()) / 1000));
    if (seg < 60) return 'justo ahora';
    if (seg < 3600) return `hace ${Math.floor(seg / 60)} min`;
    if (seg < 86400) return `hace ${Math.floor(seg / 3600)} h`;
    if (seg < 604800) return `hace ${Math.floor(seg / 86400)} d`;
    return fecha.toLocaleDateString('es-MX', { day: 'numeric', month: 'short', year: 'numeric' });
  }

  async comentar() {
    const texto = this.nuevoComentario.trim();
    if (!texto) return;
    if (texto.length > 500) {
      this.errorComentarios = 'El comentario puede tener máximo 500 caracteres.';
      return;
    }
    this.errorComentarios = '';
    try {
      await this.comentariosSrv.publicar(this.tipo, this.id, this.uid, this.nombreUsuario, texto, null);
      this.nuevoComentario = '';
      registrarEvento('comment', { item_id: this.id });
    } catch (e) {
      this.errorComentarios = 'No se pudo publicar el comentario. Revisa las reglas de Firestore.';
    }
  }

  abrirRespuesta(id: string) {
    this.respondiendoA = this.respondiendoA === id ? null : id;
    this.textoRespuesta = '';
  }

  async responder(padre: Comentario) {
    const texto = this.textoRespuesta.trim();
    if (!texto) return;
    if (texto.length > 500) {
      this.errorComentarios = 'La respuesta puede tener máximo 500 caracteres.';
      return;
    }
    this.errorComentarios = '';
    try {
      await this.comentariosSrv.publicar(this.tipo, this.id, this.uid, this.nombreUsuario, texto, padre.id);
      this.textoRespuesta = '';
      this.respondiendoA = null;
      registrarEvento('reply', { item_id: this.id });
    } catch (e) {
      this.errorComentarios = 'No se pudo publicar la respuesta.';
    }
  }

  async borrarComentario(c: Comentario) {
    if (!this.esMio(c)) return;
    try {
      await this.comentariosSrv.eliminar(c.id);
    } catch (e) {
      this.errorComentarios = 'No se pudo eliminar el comentario.';
    }
  }

  // ---------- Compartir (Facebook y X/Twitter) ----------
  private get enlaceTmdb() {
    return `https://www.themoviedb.org/${this.tipo}/${this.id}`;
  }

  private get textoCompartir() {
    return `Acabo de descubrir "${this.titulo}" en Vistora`;
  }

  compartirX() {
    const url = `https://twitter.com/intent/tweet?text=${encodeURIComponent(this.textoCompartir)}&url=${encodeURIComponent(this.enlaceTmdb)}`;
    window.open(url, '_blank', 'noopener,noreferrer');
    registrarEvento('share', { method: 'twitter', item_id: this.id });
  }

  compartirFacebook() {
    const url = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(this.enlaceTmdb)}&quote=${encodeURIComponent(this.textoCompartir)}`;
    window.open(url, '_blank', 'noopener,noreferrer');
    registrarEvento('share', { method: 'facebook', item_id: this.id });
  }

  async agregarALista() {
    this.mensaje = '';
    this.error = '';
    if (!this.listaElegida) {
      this.error = 'Elige una lista.';
      return;
    }
    try {
      await this.data.agregarALista(this.uid, this.listaElegida, {
        tmdbId: this.detalle.id, tipo: this.tipo, titulo: this.titulo,
      });
      this.mensaje = 'Agregada a la lista.';
    } catch (e) {
      this.error = 'No se pudo agregar a la lista.';
    }
  }
}
