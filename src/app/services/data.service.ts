import { Injectable } from '@angular/core';
import {
  collection, doc, getDoc, getDocs, setDoc, updateDoc, deleteDoc, addDoc,
  arrayUnion, serverTimestamp, orderBy, query,
} from 'firebase/firestore';
import { db } from './firebase';

// Servicio en la nube #2: Cloud Firestore
//   usuarios/{uid}/lista/{tipo_id}   -> películas/series pendientes o vistas (con calificación y reseña)
//   usuarios/{uid}/listas/{id}       -> listas personalizadas
export interface ItemLista {
  tmdbId: number;
  tipo: 'movie' | 'tv';
  titulo: string;
  poster: string | null;
  estado: 'pendiente' | 'visto';
  calificacion?: number;
  resena?: string;
}

@Injectable({ providedIn: 'root' })
export class DataService {

  private idItem(tipo: string, tmdbId: number | string) {
    return `${tipo}_${tmdbId}`;
  }

  // ---------- Mi lista (pendientes / vistos) ----------
  async obtenerItem(uid: string, tipo: string, tmdbId: number | string) {
    const ref = doc(db, 'usuarios', uid, 'lista', this.idItem(tipo, tmdbId));
    const snap = await getDoc(ref);
    return snap.exists() ? (snap.data() as ItemLista) : null;
  }

  async guardarItem(uid: string, item: ItemLista) {
    const ref = doc(db, 'usuarios', uid, 'lista', this.idItem(item.tipo, item.tmdbId));
    await setDoc(ref, { ...item, actualizado: serverTimestamp() }, { merge: true });
  }

  async obtenerMiLista(uid: string): Promise<ItemLista[]> {
    const q = query(collection(db, 'usuarios', uid, 'lista'), orderBy('actualizado', 'desc'));
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as ItemLista);
  }

  async eliminarItem(uid: string, tipo: string, tmdbId: number | string) {
    await deleteDoc(doc(db, 'usuarios', uid, 'lista', this.idItem(tipo, tmdbId)));
  }

  // ---------- Listas personalizadas ----------
  async crearLista(uid: string, nombre: string, descripcion: string) {
    await addDoc(collection(db, 'usuarios', uid, 'listas'), {
      nombre,
      descripcion,
      items: [],
      creada: serverTimestamp(),
    });
  }

  async obtenerListas(uid: string) {
    const snap = await getDocs(collection(db, 'usuarios', uid, 'listas'));
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as any) }));
  }

  async agregarALista(uid: string, listaId: string, item: { tmdbId: number; tipo: string; titulo: string }) {
    await updateDoc(doc(db, 'usuarios', uid, 'listas', listaId), { items: arrayUnion(item) });
  }

  async eliminarLista(uid: string, listaId: string) {
    await deleteDoc(doc(db, 'usuarios', uid, 'listas', listaId));
  }
}
