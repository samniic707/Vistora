import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { IonContent } from '@ionic/angular/standalone';

@Component({
  selector: 'app-aviso-privacidad',
  templateUrl: './aviso-privacidad.page.html',
  standalone: true,
  imports: [RouterLink, IonContent],
})
export class AvisoPrivacidadPage {}
