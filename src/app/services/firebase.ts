import { initializeApp } from 'firebase/app';
import { getAuth, onAuthStateChanged, User } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getAnalytics, isSupported, logEvent, Analytics } from 'firebase/analytics';
import { firebaseConfig } from '../../environments/environment';

export const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);

// Google Analytics (Firebase). Solo funciona en navegador/webview que lo soporte
let analytics: Analytics | null = null;
isSupported().then((ok) => {
  if (ok) analytics = getAnalytics(app);
});

export function registrarEvento(nombre: string, datos: Record<string, any> = {}) {
  try {
    if (analytics) logEvent(analytics, nombre, datos);
  } catch (e) {
    console.warn('Analytics no disponible', e);
  }
}

// Espera a que Firebase termine de revisar si hay sesión (sirve al recargar la página)
export function esperarUsuario(): Promise<User | null> {
  return new Promise((resolve) => {
    const quitar = onAuthStateChanged(auth, (user) => {
      quitar();
      resolve(user);
    });
  });
}
