using { biblioteca as db } from '../db/schema';

// Servicio para socios: solo lectura y solo sus propios préstamos
service SocioService @(path: 'socio', requires: 'Socio') {

  @readonly entity Catalogo as projection on db.Libros {
    ID, titulo, anio, genero, valoracionMedia
  };

  @readonly
  @restrict: [{ grant: 'READ', where: 'usuario = $user' }]
  entity MisPrestamos as projection on db.Prestamos {
    ID,
    fechaPrestamo,
    fechaDevolucionPrevista,
    fechaDevolucion,
    estado,
    libro.titulo  as libro,
    socio.usuario as usuario
  };
}
