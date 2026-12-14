using { biblioteca as db } from '../db/schema';
using from '../db/views';

// Servicio de gestión: CRUD completo para Admin; el Bibliotecario consulta y gestiona préstamos
service AdminService @(path: 'admin', requires: ['Admin', 'Bibliotecario']) {

  entity Libros @(restrict: [
    { grant: 'READ', to: 'Bibliotecario' },
    { grant: '*',    to: 'Admin' }
  ]) as projection on db.Libros;

  entity Autores @(restrict: [
    { grant: 'READ', to: 'Bibliotecario' },
    { grant: '*',    to: 'Admin' }
  ]) as projection on db.Autores;

  entity LibroAutor @(restrict: [
    { grant: 'READ', to: 'Bibliotecario' },
    { grant: '*',    to: 'Admin' }
  ]) as projection on db.LibroAutor;

  entity Socios @(restrict: [
    { grant: 'READ', to: 'Bibliotecario' },
    { grant: '*',    to: 'Admin' }
  ]) as projection on db.Socios;

  // Los préstamos y las reseñas los gestionan los dos roles
  entity Prestamos as projection on db.Prestamos;
  entity Resenas   as projection on db.Resenas;

  @readonly entity ValoracionesPorLibro as projection on db.ValoracionesPorLibro;
  @readonly entity RankingPopularidad   as projection on db.RankingPopularidad;

  type HistorialLinea {
    libro         : String;
    fechaPrestamo : Date;
    estado        : String;
  }

  type Historial {
    socio            : String;
    totalPrestamos   : Integer;
    prestamosActivos : Integer;
    prestamos        : many HistorialLinea;
  }

  action   devolverPrestamo(prestamoID : UUID) returns Prestamos;
  function getHistorial(socioID : UUID)        returns Historial;
}
