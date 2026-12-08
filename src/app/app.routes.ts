import { Routes } from '@angular/router';
import { authGuard } from './services/auth.guard';

export const routes: Routes = [
  { path: '', redirectTo: 'login', pathMatch: 'full' },
  { path: 'login', loadComponent: () => import('./login/login.page').then(m => m.LoginPage) },
  { path: 'registro', loadComponent: () => import('./registro/registro.page').then(m => m.RegistroPage) },
  { path: 'aviso-privacidad', loadComponent: () => import('./aviso-privacidad/aviso-privacidad.page').then(m => m.AvisoPrivacidadPage) },
  {
    path: 'tabs',
    canActivate: [authGuard],
    loadComponent: () => import('./tabs/tabs.page').then(m => m.TabsPage),
    children: [
      { path: 'catalogo', loadComponent: () => import('./catalogo/catalogo.page').then(m => m.CatalogoPage) },
      { path: 'mi-lista', loadComponent: () => import('./mi-lista/mi-lista.page').then(m => m.MiListaPage) },
      { path: 'listas', loadComponent: () => import('./listas/listas.page').then(m => m.ListasPage) },
      { path: 'cines', loadComponent: () => import('./cines/cines.page').then(m => m.CinesPage) },
      { path: '', redirectTo: 'catalogo', pathMatch: 'full' },
    ],
  },
  {
    path: 'detalle/:tipo/:id',
    canActivate: [authGuard],
    loadComponent: () => import('./detalle/detalle.page').then(m => m.DetallePage),
  },
  // cualquier otra dirección (rutas inventadas o mal escritas) regresa al inicio
  { path: '**', redirectTo: 'login' },
];
