# Changelog

Formato basado en [Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/) y [SemVer](https://semver.org/lang/es/).

## [1.0.0] - 2026-12-07
### Agregado
- Documentación final, archivo `firestore.rules` y guion del video final.
### Seguridad
- Reglas de Firestore endurecidas: denegar por defecto, validación de esquema (campos, tipos y tamaños), fechas del servidor, perfil inmutable, respuestas solo a comentarios existentes.
- Validación de entradas en el cliente (maxlength, formato de correo, calificación entera, parámetros de ruta).
- Ventanas para compartir con `noopener,noreferrer`.
### Corregido
- Cines: el mapa se dibuja de inmediato (antes podía quedarse en blanco si el GPS no respondía), la ubicación tiene tiempo límite de 10 s, el mapa ocupa toda la pantalla, Overpass usa servidores de respaldo y un tiempo límite, la búsqueda se amplía a 15 km si no hay resultados y el mapa se ajusta para mostrar todos los cines.
### Cambiado
- Versión de la app a 1.0.0.

## [0.5.0] - Sprint 4
### Agregado
- Comentarios y respuestas en tiempo real (Firestore `onSnapshot`).
- Reglas de seguridad para comentarios (solo el autor crea y borra; texto de 1 a 500 caracteres).
- Mapa de cines cercanos con GPS, OpenStreetMap y Overpass.

## [0.4.0] - Sprint 3
### Agregado
- Mi lista (pendiente / visto), calificación 1-10 y reseña.
- Listas personalizadas.
- Google Analytics y compartir en Facebook / X.

## [0.3.0] - Sprint 2
### Agregado
- Catálogo, búsqueda y detalle con TMDB.
- Calificaciones de IMDb / Rotten Tomatoes / Metacritic con OMDb.

## [0.2.0] - Sprint 1
### Agregado
- Registro, inicio de sesión y cierre de sesión con Firebase Authentication.
- Aviso de privacidad y registro del consentimiento.
- `authGuard` para proteger rutas.

## [0.1.0] - Sprint 0
### Agregado
- Proyecto Ionic 8 + Angular 19 y configuración de Firebase.
