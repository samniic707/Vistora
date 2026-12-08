import { Injectable } from '@angular/core';
import {
  createUserWithEmailAndPassword, signInWithEmailAndPassword,
  signOut, updateProfile,
} from 'firebase/auth';
import { doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { auth, db, registrarEvento } from './firebase';

@Injectable({ providedIn: 'root' })
export class AuthService {

  async registrar(nombre: string, correo: string, contrasena: string, aceptoAviso: boolean) {
    const cred = await createUserWithEmailAndPassword(auth, correo, contrasena);
    await updateProfile(cred.user, { displayName: nombre });

    // se guarda el usuario y la evidencia del consentimiento
    await setDoc(doc(db, 'usuarios', cred.user.uid), {
      nombre,
      correo,
      creado: serverTimestamp(),
      consentimiento: {
        aceptado: aceptoAviso,
        fecha: serverTimestamp(),
        versionAviso: '1.0',
      },
    });
    registrarEvento('sign_up', { method: 'email' });
    return cred.user;
  }

  async login(correo: string, contrasena: string) {
    const cred = await signInWithEmailAndPassword(auth, correo, contrasena);
    registrarEvento('login', { method: 'email' });
    return cred;
  }

  logout() {
    return signOut(auth);
  }

  get usuarioActual() {
    return auth.currentUser;
  }
}

export function mensajeError(codigo: string): string {
  switch (codigo) {
    case 'auth/email-already-in-use': return 'Ese correo ya está registrado.';
    case 'auth/invalid-email': return 'El correo no es válido.';
    case 'auth/weak-password': return 'La contraseña debe tener al menos 6 caracteres.';
    case 'auth/invalid-credential':
    case 'auth/user-not-found':
    case 'auth/wrong-password': return 'Correo o contraseña incorrectos.';
    case 'auth/too-many-requests': return 'Demasiados intentos, intenta más tarde.';
    default: return 'Ocurrió un error, intenta de nuevo.';
  }
}
