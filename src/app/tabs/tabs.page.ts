import { Component } from '@angular/core';
import { IonTabs, IonTabBar, IonTabButton, IonIcon, IonLabel } from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { filmOutline, bookmarkOutline, listOutline, locationOutline } from 'ionicons/icons';

@Component({
  selector: 'app-tabs',
  template: `
    <ion-tabs>
      <ion-tab-bar slot="bottom">
        <ion-tab-button tab="catalogo">
          <ion-icon name="film-outline"></ion-icon>
          <ion-label>Catálogo</ion-label>
        </ion-tab-button>
        <ion-tab-button tab="mi-lista">
          <ion-icon name="bookmark-outline"></ion-icon>
          <ion-label>Mi lista</ion-label>
        </ion-tab-button>
        <ion-tab-button tab="listas">
          <ion-icon name="list-outline"></ion-icon>
          <ion-label>Listas</ion-label>
        </ion-tab-button>
        <ion-tab-button tab="cines">
          <ion-icon name="location-outline"></ion-icon>
          <ion-label>Cines</ion-label>
        </ion-tab-button>
      </ion-tab-bar>
    </ion-tabs>
  `,
  standalone: true,
  imports: [IonTabs, IonTabBar, IonTabButton, IonIcon, IonLabel],
})
export class TabsPage {
  constructor() {
    addIcons({ filmOutline, bookmarkOutline, listOutline, locationOutline });
  }
}
