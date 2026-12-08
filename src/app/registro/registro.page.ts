import { Component } from '@angular/core';
import { NgIf } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { IonContent, IonInput, IonButton, IonCheckbox, IonIcon } from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { mailOutline, lockClosedOutline, personOutline, checkmarkCircleOutline } from 'ionicons/icons';
import { AuthService, mensajeError } from '../services/auth.service';

@Component({
  selector: 'app-registro',
  templateUrl: './registro.page.html',
  standalone: true,
  imports: [NgIf, FormsModule, RouterLink, IonContent, IonInput, IonButton, IonCheckbox, IonIcon],
})
export class RegistroPage {
  nombre = '';
  correo = '';
  contrasena = '';
  confirmar = '';
  aceptoAviso = false;
  error = '';
  cargando = false;
  mostrarContrasena = false;

  constructor(private auth: AuthService, private router: Router) {
    addIcons({ mailOutline, lockClosedOutline, personOutline, checkmarkCircleOutline });
  }

  get cumpleLongitud() { return this.contrasena.length >= 8; }
  get cumpleMayuscula() { return /[A-Z]/.test(this.contrasena); }
  get cumpleMinuscula() { return /[a-z]/.test(this.contrasena); }
  get cumpleNumero() { return /\d/.test(this.contrasena); }
  get contrasenaValida() {
    return this.cumpleLongitud && this.cumpleMayuscula && this.cumpleMinuscula && this.cumpleNumero;
  }

  async registrar() {
    this.error = '';

    if (!this.nombre.trim() || !this.correo.trim() || !this.contrasena || !this.confirmar) {
      this.error = 'Completa todos los campos para crear tu cuenta.';
      return;
    }
    if (this.nombre.trim().length > 60) {
      this.error = 'El nombre puede tener máximo 60 caracteres.';
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(this.correo.trim()) || this.correo.trim().length > 254) {
      this.error = 'El correo no es válido.';
      return;
    }
    if (this.contrasena.length > 128) {
      this.error = 'La contraseña es demasiado larga.';
      return;
    }
    if (!this.contrasenaValida) {
      this.error = 'Tu contraseña todavía no cumple todos los requisitos.';
      return;
    }
    if (this.contrasena !== this.confirmar) {
      this.error = 'Las contraseñas no coinciden.';
      return;
    }
    if (!this.aceptoAviso) {
      this.error = 'Debes aceptar el aviso de privacidad para registrarte.';
      return;
    }

    this.cargando = true;
    try {
      await this.auth.registrar(this.nombre.trim(), this.correo.trim(), this.contrasena, this.aceptoAviso);
      // Firebase deja la sesión abierta al registrar; se cierra para que el usuario entre desde el login
      await this.auth.logout();
      await this.router.navigate(['/login']);
    } catch (e: any) {
      this.error = mensajeError(e?.code);
    } finally {
      this.cargando = false;
    }
  }
}
