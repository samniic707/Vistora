# Vistora

App móvil híbrida (Ionic + Angular) con Firebase y APIs de terceros.

## Cómo correrla

1. Instala dependencias: `npm install`
2. Arranca: `npm start` (abre http://localhost:4200). Para verla como celular: F12 > ícono de dispositivo móvil.

Las llaves ya están en `src/environments/environment.ts`. No subas ese archivo a un GitHub público.

## Antes de la primera prueba

- **OMDb:** hay que activar la llave con el enlace que llegó a tu correo. Mientras no esté activada, las calificaciones de IMDb/Rotten Tomatoes simplemente no aparecen.
- **Firebase > Authentication:** activar el método Correo electrónico/contraseña.
- **Firebase > Firestore > Reglas:** publicar las reglas de `firestore.rules`. **Importante:** si la base se creó en "modo de prueba", cualquiera puede leer y borrar todo hasta que publiques estas reglas.

Copia **todo** el contenido del archivo `firestore.rules` y pégalo en el editor de reglas, luego da clic en **Publicar**.
(O con Firebase CLI: `firebase deploy --only firestore:rules`.)

Las reglas niegan todo por defecto, validan la estructura y el tamaño de cada documento, solo dejan que cada usuario lea y modifique lo suyo, impiden editar o borrar el perfil (evidencia del consentimiento) y no dejan editar ni borrar comentarios ajenos.

## Seguridad en la consola (hacer una vez)

1. **Firestore > Reglas:** publicar `firestore.rules`, y probarlas en el "Rules Playground" de la misma pantalla.
2. **Authentication > Configuración:** activar la *protección contra la enumeración de correos* y la *política de contraseñas* (8+ caracteres, mayúscula, minúscula y número).
3. **Authentication > Configuración > Dominios autorizados:** dejar solo `localhost` y el dominio donde publiques.
4. **Google Cloud Console > APIs y servicios > Credenciales:** restringir la API key del navegador por referente HTTP (`http://localhost:4200/*` y tu dominio) y solo a las APIs de Firebase que se usan.
5. **Google Cloud Console > Firestore > Bases de datos:** activar la **protección contra eliminación** (*delete protection*). Si el proyecto está en plan Blaze, activar también los respaldos programados o la recuperación de un momento determinado (PITR).
6. **Configuración del proyecto > Usuarios y permisos:** no dar acceso de propietario ni de editor a nadie más, y tener la verificación en dos pasos en la cuenta de Google.
7. (Opcional) **App Check** con reCAPTCHA Enterprise, para que solo tu app pueda usar el backend.

## Qué cubre la entrega (Proyecto final)

| Requisito de la rúbrica | Dónde está |
|---|---|
| Descripción, casos de uso, narrativas, prototipo | Documento Word del proyecto, sección 1 |
| Plan ágil, arquitectura, patrones, frameworks | Documento, sección 2 |
| Versionamiento | Documento 2.6 + `CHANGELOG.md` + `package.json` (1.0.0) |
| Seguridad | Documento 2.7 + `firestore.rules` |
| APIs de terceros y servicios en la nube | Documento, sección 3 |
| Pruebas y permisos móviles | Documento, sección 4 |
| Video en inglés | `VIDEO_SCRIPT.md` |

Servicios en la nube: Firebase Authentication, Cloud Firestore (+ Google Analytics).
APIs de terceros: TMDB, OMDb, Google Analytics, Facebook, X (Twitter), OpenStreetMap + Overpass.

## Versionamiento

- GitFlow: `main`, `develop`, `feature/*`, `release/*`, `hotfix/*`.
- SemVer (`MAYOR.MENOR.PARCHE`) y commits convencionales (`feat:`, `fix:`, `docs:`...).
- Cada versión se etiqueta (`git tag v1.0.0`) y se registra en `CHANGELOG.md`.

## Datos en Firestore

- `usuarios/{uid}`: nombre, correo y consentimiento del aviso de privacidad
- `usuarios/{uid}/lista/{tipo_id}`: títulos con estado (pendiente / visto), calificación y reseña
- `usuarios/{uid}/listas/{id}`: listas personalizadas
- `comentarios/{id}`: comentarios públicos por título (`tituloKey` = `movie_123`), con `uid`, `nombre`, `texto`, `fecha` y `parentId` (vacío si es comentario; trae el id del comentario si es una respuesta)

## Eventos de Analytics

`sign_up`, `login`, `view_item`, `add_to_wishlist`, `mark_watched`, `rate_item`, `screen_view`, `share`, `comment`, `reply`. Para mostrarlos en el video usa Analytics > Tiempo real en la consola de Firebase.

## Notas

- El mapa de cines aparece de inmediato en Aguascalientes y después pide permiso de ubicación (espera máximo 10 s). Si se niega o no responde, se queda en Aguascalientes.
- La ubicación solo funciona en `http://localhost` o en `https://`. Si abres la app desde el celular con la IP de tu compu (`http://192.168...`), el navegador bloquea el GPS y se muestran los cines de Aguascalientes.
- Los cines salen de Overpass (OpenStreetMap). Si un servidor está saturado, la app intenta con otros dos. Si no hay cines en 5 km, busca en 15 km.
- Si el catálogo no carga, revisa la consola del navegador (F12).
