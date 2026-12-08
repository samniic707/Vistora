import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { esperarUsuario } from './firebase';

// Si no hay sesión, manda al login
export const authGuard: CanActivateFn = async () => {
  const router = inject(Router);
  const usuario = await esperarUsuario();
  if (usuario) return true;
  return router.createUrlTree(['/login']);
};
