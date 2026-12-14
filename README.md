# Biblioteca de préstamos – SAP CAP + SAPUI5

Proyecto final del curso SAP BTP Fullstack. Aplicación para gestionar el catálogo de una biblioteca: libros, autores, socios, préstamos y reseñas.

- **Backend:** SAP CAP (Node.js) con modelo CDS, vistas, handlers, una action y una function.
- **Frontend:** app SAPUI5 freestyle (MVC) que consume OData V4.
- **Seguridad:** roles Admin, Bibliotecario y Socio.

## Modelo de datos

```mermaid
erDiagram
  Socios ||--o{ Prestamos : "pide"
  Libros ||--o{ Prestamos : "se presta en"
  Libros ||--o{ Resenas : "compuesto de"
  Socios ||--o{ Resenas : "escribe"
  Libros ||--o{ LibroAutor : ""
  Autores ||--o{ LibroAutor : ""
```

- **1:N** → Socio → Préstamos, Libro → Préstamos
- **Composición** → Libro → Reseñas
- **N:M** → Libros ↔ Autores (a través de `LibroAutor`; por ejemplo, *Brevísima historia del tiempo* tiene dos autores)
- Todas las entidades usan `cuid` y `managed`. Tipos propios: `Email`, `ISBN`, `Puntuacion` y los enums `Genero`, `TipoSocio` y `EstadoPrestamo`.
- Validaciones con `@mandatory`, `@assert.range` y `@assert.format` (email e ISBN), más valores por defecto.

**Vistas CDS** (`db/views.cds`):
- `ValoracionesPorLibro`: join de Reseñas y Libros, con la puntuación media, el número de reseñas y el % de socios que lo recomiendan.
- `RankingPopularidad`: libros ordenados por número de préstamos y un campo calculado `popularidad`.

## Servicios y endpoints

| Servicio | Ruta | Quién entra |
|---|---|---|
| AdminService | `/odata/v4/admin` | Admin (todo), Bibliotecario (consulta + préstamos y reseñas) |
| SocioService | `/odata/v4/socio` | Socio (solo lectura y solo sus préstamos) |

**AdminService:** `Libros`, `Autores`, `LibroAutor`, `Socios`, `Prestamos`, `Resenas`, `ValoracionesPorLibro`, `RankingPopularidad`

- Action `POST /odata/v4/admin/devolverPrestamo` con body `{ "prestamoID": "..." }`
- Function `GET /odata/v4/admin/getHistorial(socioID=...)`

**SocioService:** `Catalogo` y `MisPrestamos` (filtrados con `@restrict` por el usuario que ha iniciado sesión).

**Lógica (handlers en `srv/handlers/`):**
- `before CREATE Prestamos` → no deja prestar dos veces el mismo libro al mismo socio ni prestar si no quedan ejemplares libres. Además, rellena las fechas (15 días de préstamo).
- `after CREATE/UPDATE Resenas` → recalcula la valoración media del libro.
- `on devolverPrestamo` y `on getHistorial`.

## Ejecutar en local

```bash
npm install
npm run watch
```

- App SAPUI5: http://localhost:4004/biblioteca/webapp/index.html
- Servicios: http://localhost:4004

En local se usa SQLite en memoria y estos usuarios de prueba:

| Usuario | Contraseña | Rol |
|---|---|---|
| admin | admin | Admin |
| biblio | biblio | Bibliotecario |
| lucia | lucia | Socio |
| carlos | carlos | Socio |

## Tests y calidad

```bash
npm test       # 9 tests con cds.test + jest
npm run lint   # ESLint
```

## Despliegue en SAP BTP (Cloud Foundry)

El proyecto ya incluye `mta.yaml`, `xs-security.json` y el App Router (`app/router`). En producción usa HANA Cloud y XSUAA; en desarrollo, SQLite y usuarios simulados (ver `cds.requires` en `package.json`).

```bash
npm install -g mbt
mbt build
cf login
cf deploy mta_archives/biblioteca_1.0.0.mtar
```

Después, en el BTP Cockpit, se asignan los role collections *Admin*, *Bibliotecario* y *Socio* a los usuarios de prueba.
