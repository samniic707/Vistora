import { Component } from '@angular/core';
import { NgFor, NgIf } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonHeader, IonToolbar, IonContent, IonButton, IonIcon } from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { listOutline } from 'ionicons/icons';
import { DataService } from '../services/data.service';
import { AuthService } from '../services/auth.service';

@Component({
  selector: 'app-listas',
  templateUrl: './listas.page.html',
  standalone: true,
  imports: [NgFor, NgIf, FormsModule, IonHeader, IonToolbar, IonContent, IonButton, IonIcon],
})
export class ListasPage {
  nombre = '';
  descripcion = '';
  error = '';
  listas: any[] = [];

  constructor(private data: DataService, private auth: AuthService) {
    addIcons({ listOutline });
  }

  get uid() {
    return this.auth.usuarioActual!.uid;
  }

  ionViewWillEnter() {
    this.cargar();
  }

  async cargar() {
    try {
      this.listas = await this.data.obtenerListas(this.uid);
    } catch (e) {
      this.listas = [];
      this.error = 'No se pudieron cargar tus listas. Revisa las reglas de Firestore.';
    }
  }

  async crear() {
    this.error = '';
    if (!this.nombre.trim()) {
      this.error = 'La lista necesita un nombre.';
      return;
    }
    if (this.nombre.trim().length > 60 || this.descripcion.trim().length > 200) {
      this.error = 'El nombre admite 60 caracteres y la descripción 200.';
      return;
    }
    try {
      await this.data.crearLista(this.uid, this.nombre.trim(), this.descripcion.trim());
      this.nombre = '';
      this.descripcion = '';
      await this.cargar();
    } catch (e) {
      this.error = 'No se pudo crear la lista.';
    }
  }

  async eliminar(id: string) {
    await this.data.eliminarLista(this.uid, id);
    await this.cargar();
  }
}
