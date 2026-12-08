import { Component } from '@angular/core';
import { NgIf } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { IonContent, IonInput, IonButton, IonIcon } from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { mailOutline, lockClosedOutline } from 'ionicons/icons';
import { AuthService, mensajeError } from '../services/auth.service';

@Component({
  selector: 'app-login',
  templateUrl: './login.page.html',
  standalone: true,
  imports: [NgIf, FormsModule, RouterLink, IonContent, IonInput, IonButton, IonIcon],
})
export class LoginPage {
  correo = '';
  contrasena = '';
  error = '';
  cargando = false;
  mostrarContrasena = false;

  constructor(private auth: AuthService, private router: Router) {
    addIcons({ mailOutline, lockClosedOutline });
  }

  async entrar() {
    this.error = '';
    if (!this.correo.trim() || !this.contrasena) {
      this.error = 'Escribe tu correo y contraseña para continuar.';
      return;
    }
    this.cargando = true;
    try {
      await this.auth.login(this.correo.trim(), this.contrasena);
      await this.router.navigate(['/tabs/catalogo']);
    } catch (e: any) {
      this.error = mensajeError(e?.code);
    } finally {
      this.cargando = false;
    }
  }
}
