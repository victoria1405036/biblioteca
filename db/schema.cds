namespace biblioteca;

using { cuid, managed } from '@sap/cds/common';

// Tipos propios
type Email      : String(100) @assert.format: '^[^@\s]+@[^@\s]+\.[^@\s]+$';
type ISBN       : String(13)  @assert.format: '^97[89][0-9]{10}$';
type Puntuacion : Integer     @assert.range: [1, 5];

type Genero : String(15) enum {
  Novela;
  Ensayo;
  Ciencia;
  Infantil;
  Poesia;
}

type TipoSocio : String(15) enum {
  Estudiante;
  Profesor;
  Externo;
}

type EstadoPrestamo : String(10) enum {
  Activo;
  Devuelto;
  Retrasado;
}

entity Socios : cuid, managed {
  nombre     : String(50)  @mandatory;
  apellidos  : String(100) @mandatory;
  email      : Email       @mandatory;
  usuario    : String(30)  @mandatory; // usuario con el que hace login
  tipo       : TipoSocio default 'Estudiante';
  prestamos  : Association to many Prestamos on prestamos.socio = $self; // 1:N
}

entity Autores : cuid, managed {
  nombre       : String(100) @mandatory;
  nacionalidad : String(50);
  libros       : Association to many LibroAutor on libros.autor = $self;
}

entity Libros : cuid, managed {
  titulo          : String(150) @mandatory;
  isbn            : ISBN        @mandatory;
  anio            : Integer     @assert.range: [1450, 2100];
  genero          : Genero default 'Novela';
  ejemplares      : Integer     @assert.range: [1, 20] default 1;
  valoracionMedia : Decimal(3, 2);
  autores         : Association to many LibroAutor on autores.libro = $self;
  prestamos       : Association to many Prestamos on prestamos.libro = $self; // 1:N
  resenas         : Composition of many Resenas on resenas.libro = $self;     // composición
}

// Tabla intermedia para la relación N:M Libros <-> Autores
entity LibroAutor : cuid {
  libro  : Association to Libros;
  autor  : Association to Autores;
}

entity Prestamos : cuid, managed {
  socio                   : Association to Socios @mandatory;
  libro                   : Association to Libros @mandatory;
  fechaPrestamo           : Date;
  fechaDevolucionPrevista : Date;
  fechaDevolucion         : Date;
  estado                  : EstadoPrestamo default 'Activo';
}

entity Resenas : cuid, managed {
  libro       : Association to Libros;
  socio       : Association to Socios;
  puntuacion  : Puntuacion @mandatory;
  comentario  : String(500);
}
