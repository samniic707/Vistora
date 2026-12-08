import { Injectable } from '@angular/core';
import {
  collection, query, where, onSnapshot, addDoc, deleteDoc, doc, serverTimestamp, Unsubscribe,
} from 'firebase/firestore';
import { db } from './firebase';

// Comentarios públicos por título (colección compartida "comentarios").
// Una respuesta es un comentario con parentId = id del comentario al que responde.
export interface Comentario {
  id: string;
  tituloKey: string;
  uid: string;
  nombre: string;
  texto: string;
  parentId: string | null;
  fecha: Date;
}

@Injectable({ providedIn: 'root' })
export class ComentariosService {

  clave(tipo: string, id: number | string) {
    return `${tipo}_${id}`;
  }

  // Escucha en tiempo real: si otro usuario comenta, aparece sin recargar
  escuchar(
    tipo: string,
    id: number | string,
    alCambiar: (lista: Comentario[]) => void,
    alFallar: (e: unknown) => void,
  ): Unsubscribe {
    const q = query(collection(db, 'comentarios'), where('tituloKey', '==', this.clave(tipo, id)));
    return onSnapshot(
      q,
      (snap) => {
        const lista = snap.docs.map((d) => {
          const data = d.data({ serverTimestamps: 'estimate' }) as any;
          return {
            id: d.id,
            tituloKey: data.tituloKey,
            uid: data.uid,
            nombre: data.nombre,
            texto: data.texto,
            parentId: data.parentId ?? null,
            fecha: data.fecha?.toDate ? data.fecha.toDate() : new Date(),
          } as Comentario;
        });
        alCambiar(lista);
      },
      alFallar,
    );
  }

  async publicar(tipo: string, id: number | string, uid: string, nombre: string, texto: string, parentId: string | null) {
    const limpio = texto.trim();
    if (!limpio || limpio.length > 500) throw new Error('Comentario inválido');
    await addDoc(collection(db, 'comentarios'), {
      tituloKey: this.clave(tipo, id),
      uid,
      nombre: (nombre || 'Usuario').trim().slice(0, 60) || 'Usuario',
      texto: limpio,
      parentId,
      fecha: serverTimestamp(),
    });
  }

  async eliminar(comentarioId: string) {
    await deleteDoc(doc(db, 'comentarios', comentarioId));
  }
}
